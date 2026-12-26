import asyncio
import threading
from dataclasses import replace

import numpy as np
import pytest

from custom_components.kompromiss.models import (
    Delivery,
    ElectricityPriceData,
    ForecastPoint,
    Plan,
    PlanInputs,
)
from custom_components.kompromiss.regulator import mpc, planner, problem, weights
from custom_components.kompromiss.regulator.efficiency import Electricity
from custom_components.kompromiss.regulator.house import (
    EMITTER,
    ROOM,
    HouseModel,
    HouseParameters,
    prior,
)
from custom_components.kompromiss.regulator.mpc import MPCRegulator
from custom_components.kompromiss.regulator.problem import Bounds
from custom_components.kompromiss.regulator.weights import cost_weight, price_weight
from tests.simulated_house import HeatPump, SimulatedHouse

TARGET = 21.0
OUTDOOR = -2.0


def _regulator(clock=None, **options) -> MPCRegulator:
    regulator = MPCRegulator() if clock is None else MPCRegulator(clock=clock)
    regulator.apply_options(
        {
            "prediction_horizon": 32,
            "target_temperature": TARGET,
            "learning_gate": False,
        }
        | options
    )
    return regulator


_INPUTS: dict[MPCRegulator, dict] = {}
_PLANS: dict[MPCRegulator, Plan] = {}


def _inputs(regulator: MPCRegulator) -> dict:
    return _INPUTS.setdefault(regulator, {})


def _last(regulator: MPCRegulator) -> Plan:
    return _PLANS[regulator]


def _bounds(regulator: MPCRegulator) -> Bounds:
    cold_room = _inputs(regulator).get("cold_room", False)
    return Bounds.of(regulator.settings, regulator.curve, regulator.trust, cold_room)


def _set_told(regulator: MPCRegulator, told) -> None:
    _inputs(regulator)["told"] = told


async def _plan(regulator: MPCRegulator, indoor: float, outdoor: float = OUTDOOR):
    plan = await regulator.async_plan(
        PlanInputs(outdoor=outdoor, indoor=indoor, **_inputs(regulator))
    )
    _PLANS[regulator] = plan
    return np.array(plan.sent), np.array(plan.indoor), np.array(plan.heat)


async def test_at_target_sends_the_real_outdoor_temperature():
    simulated, indoor, _ = await _plan(_regulator(), TARGET)

    np.testing.assert_allclose(simulated, OUTDOOR, atol=0.05)
    np.testing.assert_allclose(indoor, TARGET, atol=0.01)


async def test_too_warm_holds_back_until_back_at_target():
    simulated, indoor, _ = await _plan(_regulator(), TARGET + 1.5)

    assert simulated[0] > OUTDOOR
    assert indoor[12] < 22.0
    assert indoor.min() > TARGET - 0.3
    assert indoor[-1] == pytest.approx(TARGET, abs=0.3)


async def test_small_overshoot_inside_the_band_is_left_alone():
    simulated, indoor, _ = await _plan(_regulator(), TARGET + 0.8)

    assert simulated[0] < OUTDOOR + 2
    assert np.all(np.diff(indoor) <= 1e-6)
    assert indoor[-1] > TARGET


async def test_above_the_band_holds_back_hard():
    _, indoor, heat = await _plan(_regulator(), TARGET + 1.8)

    assert heat.min() < 5.0
    assert indoor[16] < 22.0


async def test_too_cold_heats_harder():
    simulated, indoor, _ = await _plan(_regulator(), TARGET - 3)

    assert simulated[0] < OUTDOOR
    assert np.all(np.diff(indoor[:12]) > 0)
    assert indoor.max() < TARGET + 0.3


@pytest.mark.parametrize("indoor", [TARGET - 4, TARGET, TARGET + 4])
async def test_plan_stays_within_limits(indoor):
    regulator = _regulator(
        lowest_simulated_temperature=-20.0,
        highest_simulated_temperature=15.0,
        outdoor_ramp_limit=2.0,
    )
    simulated, _, heat = await _plan(regulator, indoor)

    assert np.all(simulated >= -20.0 - 1e-6)
    assert np.all(simulated <= 15.0 + 1e-6)
    assert np.all(heat >= 0)
    moves = np.diff(np.concatenate([[OUTDOOR], simulated]))
    assert np.all(np.abs(moves) <= 2.0 + 1e-6)


@pytest.mark.parametrize("elapsed", [0.0, 60.0, 450.0])
async def test_the_first_step_moves_from_what_was_told_by_the_time_since(elapsed):
    now = 10_000.0
    regulator = _regulator(clock=lambda: now)
    told = OUTDOOR + 3
    _set_told(regulator, (now - elapsed, told))

    simulated, _, _ = await _plan(regulator, TARGET - 4)

    reach = 4.0 * elapsed / 900.0
    assert simulated[0] == pytest.approx(told - reach, abs=1e-4)
    assert np.all(np.abs(np.diff(simulated)) <= 4.0 + 1e-6)
    assert simulated[1] < simulated[0] - 1


async def test_a_long_wait_moves_the_first_step_no_more_than_one_step():
    now = 10_000.0
    regulator = _regulator(clock=lambda: now)
    _set_told(regulator, (now - 3 * 900.0, OUTDOOR))

    simulated, _, _ = await _plan(regulator, TARGET - 4)

    assert simulated[0] == pytest.approx(OUTDOOR - 4.0, abs=1e-4)


async def test_a_told_temperature_above_the_range_starts_from_the_top_of_it():
    now = 10_000.0
    regulator = _regulator(clock=lambda: now, highest_simulated_temperature=15.0)
    _set_told(regulator, (now - 60.0, 24.0))

    simulated, _, _ = await _plan(regulator, TARGET - 2, 10.0)

    assert simulated[0] == pytest.approx(15.0 - 4.0 * 60 / 900, abs=1e-4)
    assert np.all(simulated <= 15.0 + 1e-6)


async def test_plan_does_not_zigzag():
    _, indoor, power = await _plan(_regulator(), TARGET - 2)

    def sign_changes(values):
        signs = np.sign(np.round(np.diff(values), 6))
        signs = signs[signs != 0]
        return int(np.sum(signs[1:] != signs[:-1]))

    assert sign_changes(indoor) <= 1
    assert sign_changes(power) <= 2


async def test_a_short_plan_warms_the_house_like_a_long_one():
    _, short, _ = await _plan(_regulator(prediction_horizon=16), TARGET - 1)
    _, long, _ = await _plan(_regulator(prediction_horizon=96), TARGET - 1)

    np.testing.assert_allclose(short, long[:16], atol=0.06)


async def test_closed_loop_settles_at_target():
    parameters = prior("radiators")
    model = HouseModel(parameters)
    pump = HeatPump(slope=-0.7, intercept=35.0, response=60.0, capacity=1e3)
    settled = model.steady_state(pump.setpoint(OUTDOOR), OUTDOOR, 0.0)
    extra = parameters.room_outdoor * (TARGET - settled[0]) * 1.1
    house = SimulatedHouse(parameters, pump=pump, outdoor_mean=OUTDOOR, extra=extra)
    house.outdoor_swing = 0.0
    house.settle(OUTDOOR, 96)
    house.room -= 2.0
    clock = [0.0]
    regulator = _regulator(clock=lambda: clock[0])
    rooms = []
    for _ in range(96):
        simulated, _, _ = await _plan(regulator, house.room)
        _set_told(regulator, (clock[0], float(simulated[0])))
        for _minute in range(15):
            house.step(float(simulated[0]))
        clock[0] += 900.0
        rooms.append(house.room)

    assert rooms[-1] == pytest.approx(TARGET, abs=0.3)
    assert max(rooms) < TARGET + 0.7


async def test_a_floor_fitted_too_fast_does_not_let_the_sun_ratchet_the_room_down():
    floor = prior("floor")
    fitted = HouseParameters(
        water=0.9, emitter_room=0.105, room_emitter=0.17, room_outdoor=0.052
    )
    pump = HeatPump(slope=-0.355, intercept=28.4)
    settled = HouseModel(floor).steady_state(pump.setpoint(0.0), 0.0, 0.0)
    extra = (TARGET - 0.2 - settled[0]) / HouseModel(floor).disturbance_gain()
    house = SimulatedHouse(floor, pump=pump, outdoor_swing=0.0, extra=extra, sun=0.3)
    house.settle(0.0, 240)
    clock = [0.0]
    regulator = _regulator(
        clock=lambda: clock[0],
        prediction_horizon=64,
        heat_curve_slope=pump.slope,
        heat_curve_intercept=pump.intercept,
    )
    regulator.house.restore(
        {"version": 3, "heating": "floor", "parameters": fitted.as_dict()}
    )
    rooms = []
    for _ in range(192):
        _inputs(regulator)["delivery"] = Delivery(
            supply=house.measured_supply(), trusted=True
        )
        simulated, _, _ = await _plan(regulator, house.reading(), house.outdoor())
        _set_told(regulator, (clock[0], float(simulated[0])))
        for _minute in range(15):
            house.step(float(simulated[0]))
        clock[0] += 900.0
        rooms.append(house.room)

    assert min(rooms) > 20.4


async def test_hot_water_of_late_is_made_up_for():
    plain = _regulator()
    simulated_plain, _, _ = await _plan(plain, TARGET)
    hot = _regulator()
    hot.house.restore({"version": 2, "hot_water": {"share": 0.5 / 8, "run_hours": 0.5}})

    simulated_hot, indoor_hot, _ = await _plan(hot, TARGET)

    assert simulated_hot.mean() < simulated_plain.mean() - 0.3
    assert indoor_hot[-8:].mean() == pytest.approx(TARGET, abs=0.1)


async def test_hot_water_between_plans_is_learned_and_kept():
    clock = [0.0]
    regulator = _regulator(clock=lambda: clock[0])
    for share in (0.0, 1.0, 1.0, 1.0, 1.0, 0.0):
        _inputs(regulator)["delivery"] = Delivery(hot_water=share)
        await _plan(regulator, TARGET)
        clock[0] += 900.0

    learned = regulator.learning()["hot_water"]
    assert learned["share"] > 0.03
    assert learned["run_hours"] == pytest.approx(0.625)

    restored = _regulator()
    restored.house.restore(regulator.house.saved())
    assert restored.learning()["hot_water"] == pytest.approx(learned)
    restored.house.clear()
    assert restored.learning()["hot_water"]["share"] == 0.0


async def test_without_a_supply_sensor_no_hot_water_is_expected():
    clock = [0.0]
    regulator = _regulator(clock=lambda: clock[0])
    for _ in range(3):
        await _plan(regulator, TARGET)
        clock[0] += 900.0

    assert regulator.learning()["hot_water"]["share"] == 0.0


async def test_cheap_hours_get_more_heat():
    def prices(cheap_first: bool) -> list[ElectricityPriceData]:
        return [
            ElectricityPriceData("", "", 0.1 if (step < 16) == cheap_first else 3.0)
            for step in range(32)
        ]

    def regulator(cheap_first: bool) -> MPCRegulator:
        regulator = _regulator(
            electricity_price_enabled=True,
        )
        _inputs(regulator)["prices"] = prices(cheap_first)
        return regulator

    _, _, cheap_first = await _plan(regulator(cheap_first=True), TARGET)
    _, _, cheap_last = await _plan(regulator(cheap_first=False), TARGET)

    assert cheap_first[:16].sum() > cheap_last[:16].sum()
    assert cheap_first[16:].sum() < cheap_last[16:].sum()


def _priced(prices: list[float], **options) -> MPCRegulator:
    regulator = _regulator(
        electricity_price_enabled=True,
        **options,
    )
    _inputs(regulator)["prices"] = [
        ElectricityPriceData("", "", price) for price in prices
    ]
    return regulator


async def test_flat_prices_stay_near_the_target():
    _, indoor, _ = await _plan(_priced([2.0] * 32), TARGET)

    np.testing.assert_allclose(indoor, TARGET, atol=0.25)


@pytest.mark.parametrize("indoor", [TARGET - 3, TARGET - 1, TARGET, TARGET + 1.5])
async def test_at_full_comfort_prices_change_nothing(indoor):
    simulated, planned_indoor, _ = await _plan(
        _priced([0.5] * 16 + [2.5] * 16, savings=0.0), indoor
    )
    plain, plain_indoor, _ = await _plan(_regulator(), indoor)

    np.testing.assert_allclose(simulated, plain, atol=1e-3)
    np.testing.assert_allclose(planned_indoor, plain_indoor, atol=1e-4)


@pytest.mark.parametrize(
    ("lower", "savings"), [(0.0, 25.0), (25.0, 50.0), (50.0, 100.0)]
)
async def test_more_savings_saves_more(lower, savings):
    day = [1.0] * 24 + [2.5] * 12 + [1.5] * 24 + [3.0] * 16 + [1.2] * 20
    less = _priced(day, prediction_horizon=96, savings=lower)
    more = _priced(day, prediction_horizon=96, savings=savings)

    await _plan(less, TARGET)
    _, indoor, _ = await _plan(more, TARGET)

    assert _last(more).savings > (_last(less).savings or 0.0)
    assert indoor.min() >= 19.5 - 0.02
    assert indoor.max() <= 22.0 + 0.02


def _total_supply(regulator: MPCRegulator) -> float:
    return sum(_last(regulator).supply)


@pytest.mark.parametrize("savings", [50.0, 100.0])
async def test_a_day_of_prices_moves_the_heat_and_asks_for_as_much_supply(savings):
    day = [1.0] * 24 + [2.5] * 12 + [1.5] * 24 + [3.0] * 16 + [1.2] * 20
    regulator = _priced(day, prediction_horizon=96, savings=savings)
    comfort = _regulator(prediction_horizon=96)

    _, indoor, heat = await _plan(regulator, TARGET)
    await _plan(comfort, TARGET)

    assert _total_supply(regulator) == pytest.approx(_total_supply(comfort), abs=1e-4)
    assert indoor.max() - indoor.min() > 0.3
    assert _last(regulator).savings > 0.03
    prices = np.array(day)
    assert np.corrcoef(heat, prices)[0, 1] < -0.5


@pytest.mark.parametrize("savings", [50.0, 100.0])
@pytest.mark.parametrize("indoor", [TARGET - 1, TARGET + 1])
async def test_away_from_the_target_prices_ask_for_the_comfort_plans_supply(
    savings, indoor
):
    regulator, comfort = _priced(PEAK, savings=savings), _regulator()

    _, _, priced_heat = await _plan(regulator, indoor)
    _, _, comfort_heat = await _plan(comfort, indoor)

    assert _total_supply(regulator) == pytest.approx(_total_supply(comfort), abs=1e-4)
    assert priced_heat[8:16].mean() < comfort_heat[8:16].mean()


async def test_negative_prices_count_as_free():
    free, _, _ = await _plan(_priced([0.0] * 16 + [2.0] * 16), TARGET)
    paid, _, _ = await _plan(_priced([-0.5] * 16 + [2.0] * 16), TARGET)

    np.testing.assert_allclose(paid, free, atol=1e-3)


def test_the_savings_slider_weighs_prices_in_even_ratios():
    assert cost_weight(0.0) == 0.0
    assert cost_weight(-5.0) == 0.0
    assert cost_weight(25.0) == pytest.approx(30.0 / 4.5**1.5)
    assert cost_weight(50.0) == pytest.approx(30.0 / 4.5)
    assert cost_weight(100.0) == pytest.approx(30.0)
    assert cost_weight(150.0) == pytest.approx(30.0)
    for savings in (25.0, 50.0, 75.0):
        step = cost_weight(savings + 25.0) / cost_weight(savings)
        assert step == pytest.approx(4.5**0.5)


def test_prices_weigh_as_far_as_the_plan_is_confident():
    assert price_weight(50.0, 0.0) == 0.0
    assert price_weight(50.0, 0.5) == pytest.approx(0.5 * cost_weight(50.0))
    assert price_weight(50.0, 1.0) == pytest.approx(cost_weight(50.0))
    assert price_weight(100.0, 1.0) == pytest.approx(cost_weight(100.0))


async def test_an_unconfident_plan_plans_for_comfort():
    day = [0.5] * 16 + [2.5] * 16
    unconfident = _priced(day, learning_gate=True, savings=100.0)
    unconfident.set_confidence(0.0, False)
    plain = _regulator(learning_gate=True)
    plain.set_confidence(0.0, False)

    simulated, indoor, _ = await _plan(unconfident, TARGET)
    plain_simulated, plain_indoor, _ = await _plan(plain, TARGET)

    np.testing.assert_allclose(simulated, plain_simulated, atol=1e-6)
    np.testing.assert_allclose(indoor, plain_indoor, atol=1e-6)
    assert _last(unconfident).priced is True
    assert _last(unconfident).savings is None
    assert unconfident.learning()["price_share"] == 0.0


async def test_full_confidence_and_no_gate_weigh_prices_in_full():
    day = [0.5] * 16 + [2.5] * 16
    confident = _priced(day, learning_gate=True)
    confident.set_confidence(1.0, False)
    ungated = _priced(day, learning_gate=False)
    ungated.set_confidence(0.0, False)

    confident_simulated, _, _ = await _plan(confident, TARGET)
    ungated_simulated, _, _ = await _plan(ungated, TARGET)

    assert confident.trust.price_share == 1.0
    assert ungated.trust.price_share == 1.0
    assert ungated.learning()["price_share"] == 1.0
    assert _last(confident).savings > 0
    np.testing.assert_allclose(confident_simulated, ungated_simulated, atol=1e-6)


async def test_a_priced_plan_solves_quickly():
    regulator = _priced([0.5] * 32 + [2.5] * 32, prediction_horizon=64)
    await _plan(regulator, TARGET - 1)

    await _plan(regulator, TARGET - 0.5)

    assert _last(regulator).computation_ms < 2000


async def test_a_price_peak_never_pushes_the_house_out_of_the_band():
    peak = [0.5] * 8 + [3000.0] * 16 + [0.5] * 8
    _, indoor, power = await _plan(_priced(peak), TARGET)

    assert indoor.min() >= 19.5 - 0.02
    assert indoor.max() <= 22.0 + 0.02
    assert power[8:24].mean() < power[:8].mean()


DEAR_FIRST = [3.0] * 16 + [0.5] * 16


async def test_prices_push_the_forecast_no_lower_than_the_margin_above_the_minimum():
    lowest = 20.4
    without = _priced(DEAR_FIRST, savings=100.0, minimum_indoor_temperature=lowest)
    without.set_margin(0.0)
    _, bare, _ = await _plan(without, TARGET)

    regulator = _priced(DEAR_FIRST, savings=100.0, minimum_indoor_temperature=lowest)
    regulator.set_margin(0.3)
    _, indoor, _ = await _plan(regulator, TARGET)

    assert bare.min() == pytest.approx(lowest, abs=0.02)
    assert indoor.min() >= lowest + 0.3 - 0.02
    assert indoor.min() < lowest + 0.3 + 0.05


async def test_prices_push_the_forecast_no_higher_than_the_margin_below_the_maximum():
    prices = [0.5] * 8 + [3.0] * 24
    highest = 21.3
    without = _priced(prices, savings=100.0, maximum_indoor_temperature=highest)
    without.set_margin(0.0)
    _, bare, _ = await _plan(without, TARGET)

    regulator = _priced(prices, savings=100.0, maximum_indoor_temperature=highest)
    regulator.set_margin(0.1)
    _, indoor, _ = await _plan(regulator, TARGET)

    assert bare.max() == pytest.approx(highest, abs=0.02)
    assert indoor.max() <= highest - 0.1 + 0.02
    assert indoor.max() > highest - 0.1 - 0.05


def test_the_upper_margin_is_capped_by_the_band_above_the_target():
    regulator = _regulator(maximum_indoor_temperature=22.0)
    assert regulator.trust.upper_margin == weights.DEFAULT_MARGIN

    regulator.set_margin(5.0)
    assert regulator.trust.upper_margin == weights.HIGHEST_MARGIN
    regulator.apply_options({"maximum_indoor_temperature": 21.2})
    assert regulator.trust.upper_margin == pytest.approx(
        0.2 * weights.MARGIN_BAND_SHARE
    )
    regulator.apply_options({"maximum_indoor_temperature": 20.5})
    assert regulator.trust.upper_margin == 0.0


def test_the_margin_starts_small_and_is_capped():
    regulator = _regulator(minimum_indoor_temperature=19.5)
    assert regulator.trust.margin == weights.DEFAULT_MARGIN
    assert regulator.learning()["margin"] == weights.DEFAULT_MARGIN

    regulator.set_margin(0.3)
    assert regulator.trust.margin == pytest.approx(0.3)

    regulator.set_margin(5.0)
    assert regulator.trust.margin == weights.HIGHEST_MARGIN
    regulator.apply_options({"minimum_indoor_temperature": 20.8})
    assert regulator.trust.margin == pytest.approx(0.2 * weights.MARGIN_BAND_SHARE)
    regulator.apply_options({"minimum_indoor_temperature": 21.5})
    assert regulator.trust.margin == 0.0

    regulator.set_margin(-1.0)
    regulator.apply_options({"minimum_indoor_temperature": 19.5})
    assert regulator.trust.margin == 0.0


async def test_a_new_margin_lifts_the_floor_of_the_plan():
    regulator = _priced(DEAR_FIRST, savings=100.0)
    regulator.set_margin(0.0)
    await _plan(regulator, 20.0)
    regulator.set_margin(0.3)
    _, indoor, _ = await _plan(regulator, 20.0)

    assert indoor.min() >= 19.5 + 0.3 - 0.02


PEAK = [0.5] * 8 + [5.0] * 8 + [0.5] * 16


async def test_prices_that_are_there_are_followed():
    regulator = _priced(PEAK)

    _, _, power = await _plan(regulator, TARGET)
    _, _, comfort = await _plan(_regulator(), TARGET)

    assert _last(regulator).priced is True
    assert power[8:16].mean() < comfort[8:16].mean()


async def test_without_prices_the_plan_aims_for_comfort_alone():
    regulator = _priced([])

    simulated, indoor, _ = await _plan(regulator, 20.0)
    plain, plain_indoor, _ = await _plan(_regulator(), 20.0)

    assert _last(regulator).priced is False
    assert len(simulated) == 32
    np.testing.assert_allclose(simulated, plain, atol=0.01)
    np.testing.assert_allclose(indoor, plain_indoor, atol=0.01)


async def test_prices_for_too_few_hours_plan_for_comfort_over_the_whole_horizon():
    regulator = _priced(PEAK[:16])

    simulated, _, _ = await _plan(regulator, 20.0)
    plain, _, _ = await _plan(_regulator(), 20.0)

    assert _last(regulator).priced is False
    assert len(simulated) == 32
    np.testing.assert_allclose(simulated, plain, atol=0.01)


async def test_prices_for_part_of_the_horizon_shorten_it():
    regulator = _priced(PEAK, prediction_horizon=48)

    simulated, _, _ = await _plan(regulator, TARGET)

    assert _last(regulator).priced is True
    assert len(simulated) == 32


async def test_prices_are_followed_again_once_they_return():
    regulator = _priced([])
    _, _, comfort = await _plan(regulator, TARGET)
    assert _last(regulator).priced is False

    _inputs(regulator)["prices"] = [
        ElectricityPriceData("", "", price) for price in PEAK
    ]
    _, _, power = await _plan(regulator, TARGET)

    assert _last(regulator).priced is True
    assert power[8:16].mean() < comfort[8:16].mean()


async def test_options_from_older_versions_are_ignored():
    regulator = _regulator(medium_thermal_capacity=2.5e5)

    simulated, _, _ = await _plan(regulator, TARGET)

    assert simulated[0] == pytest.approx(OUTDOOR, abs=0.05)


async def test_impossible_range_is_reported():
    regulator = _regulator(lowest_simulated_temperature=10.0, target_temperature=5.0)

    with pytest.raises(RuntimeError, match="simulated outdoor temperature"):
        await _plan(regulator, 5.0)


@pytest.mark.parametrize(
    ("options", "coldest"),
    [
        ({}, (55.0 - 35.0) / -0.7),
        ({"maximum_supply_temperature": 70.0}, -30.0),
        (
            {
                "heat_curve_slope": -1.0,
                "heat_curve_intercept": 40.0,
                "maximum_supply_temperature": 52.0,
            },
            -12.0,
        ),
        (
            {
                "heat_curve_slope": -1.0,
                "heat_curve_intercept": 40.0,
                "maximum_supply_temperature": 52.0,
                "lowest_simulated_temperature": -10.0,
            },
            -10.0,
        ),
        ({"heat_curve_slope": 0.0, "maximum_supply_temperature": 25.0}, -30.0),
    ],
)
def test_in_mild_weather_the_supply_limit_sets_the_coldest_step(options, coldest):
    regulator = _regulator(**options)

    lowest, _ = _bounds(regulator).per_step(np.full(4, 3.0), (3.0, 100.0))

    np.testing.assert_allclose(lowest, coldest)


def test_the_supply_limit_never_holds_back_heat_in_deep_cold():
    regulator = _regulator(
        maximum_supply_temperature=50.0,
        outdoor_ramp_limit=50.0,
    )
    limit = (50.0 - 35.0) / -0.7

    lowest, _ = _bounds(regulator).per_step(
        np.array([-30.0, -25.0, -10.0, 3.0]), (-30.0, 100.0)
    )

    np.testing.assert_allclose(lowest, [-30.0, -25.0, limit, limit])


def test_the_supply_limit_rises_no_faster_than_the_ramp():
    regulator = _regulator(
        maximum_supply_temperature=50.0,
        outdoor_ramp_limit=2.0,
    )
    limit = (50.0 - 35.0) / -0.7

    lowest, _ = _bounds(regulator).per_step(
        np.array([-30.0, 0.0, 0.0, 0.0, 0.0, 0.0]), (-30.0, 1.0)
    )

    np.testing.assert_allclose(lowest, [-30.0, -28.0, -26.0, -24.0, -22.0, limit])


async def test_deep_cold_may_send_the_real_temperature():
    regulator = _regulator(
        outdoor_ramp_limit=50.0,
        maximum_supply_temperature=50.0,
    )

    simulated, _, _ = await _plan(regulator, TARGET, outdoor=-30.0)

    np.testing.assert_allclose(simulated, -30.0, atol=0.05)


async def test_mild_weather_is_not_boosted_past_the_supply_limit():
    regulator = _regulator(
        outdoor_ramp_limit=50.0,
        maximum_supply_temperature=50.0,
    )
    limit = (50.0 - 35.0) / -0.7

    simulated, _, _ = await _plan(regulator, TARGET - 4, outdoor=3.0)

    assert simulated.min() >= limit - 1e-6
    assert simulated[0] == pytest.approx(limit, abs=0.01)


async def test_a_plan_leaving_deep_cold_keeps_to_the_ramp():
    regulator = _regulator(
        outdoor_ramp_limit=2.0,
        maximum_supply_temperature=50.0,
    )
    _forecast(regulator, [-30.0] + [0.0] * 11)

    simulated, _, _ = await _plan(regulator, TARGET - 3, outdoor=-30.0)

    moves = np.diff(simulated)
    assert np.all(np.abs(moves) <= 2.0 + 1e-6)


def _forecast(regulator: MPCRegulator, temperatures) -> None:
    now = regulator._clock()  # pylint: disable=protected-access
    _inputs(regulator)["forecast"] = [
        ForecastPoint(now + hour * 3600, temperature)
        for hour, temperature in enumerate(temperatures)
    ]


async def test_a_steady_forecast_plans_as_without_one():
    with_forecast = _regulator()
    _forecast(with_forecast, [OUTDOOR] * 12)

    simulated, indoor, _ = await _plan(with_forecast, TARGET)
    plain, _, _ = await _plan(_regulator(), TARGET)

    np.testing.assert_allclose(simulated, plain, atol=0.01)
    np.testing.assert_allclose(indoor, TARGET, atol=0.01)


async def test_a_cold_night_ahead_is_heated_for_in_advance():
    cold = [OUTDOOR] * 3 + [-20.0] * 9
    with_forecast = _regulator()
    _forecast(with_forecast, cold)

    _, indoor, heat = await _plan(with_forecast, TARGET)
    _, _, unaware = await _plan(_regulator(), TARGET)
    plan = _last(with_forecast)
    expected = list(plan.outdoor)

    assert heat[12:].mean() > unaware[12:].mean() + 20
    assert heat[:12].sum() > unaware[:12].sum()
    assert indoor.min() >= 19.5 - 0.05
    assert expected[0] == pytest.approx(OUTDOOR, abs=0.1)
    assert expected[-1] == pytest.approx(-20.0)
    for offset, sent, outdoor in zip(plan.offset, plan.sent, expected, strict=True):
        assert offset == pytest.approx(sent - outdoor)


async def test_without_a_forecast_no_outdoor_projection_is_reported():
    regulator = _regulator()
    await _plan(regulator, TARGET)

    assert _last(regulator).outdoor is None


@pytest.mark.parametrize("outdoor", [19.5, 25.0])
async def test_above_the_highest_simulated_temperature_sends_the_real_one(outdoor):
    regulator = _regulator(highest_simulated_temperature=19.0)
    simulated, _, _ = await _plan(regulator, TARGET, outdoor)

    np.testing.assert_array_equal(simulated, outdoor)
    assert all(offset == 0.0 for offset in _last(regulator).offset)


@pytest.mark.parametrize("indoor", [TARGET - 2, TARGET, TARGET + 2])
async def test_below_the_highest_simulated_temperature_the_plan_is_unchanged(indoor):
    regulator = _regulator(highest_simulated_temperature=19.0)
    simulated, _, _ = await _plan(regulator, indoor, 18.5)

    assert np.all(simulated <= 19.0 + 1e-6)
    if indoor < TARGET:
        assert simulated[0] < 18.5
    if indoor > TARGET:
        emitter = regulator.learning()["filter"]["emitter"]
        idle = regulator.curve.told_for(emitter - problem.IDLE_TOLERANCE)
        assert simulated[0] == pytest.approx(min(idle, 19.0))


async def test_a_warm_afternoon_sends_the_real_temperature_only_while_warm():
    regulator = _regulator(highest_simulated_temperature=19.0)
    _forecast(regulator, [24.0] * 4 + [10.0] * 8)

    simulated, _, _ = await _plan(regulator, TARGET, 24.0)
    expected = np.array([temperature for temperature in _last(regulator).outdoor])

    warm = expected > 19.0
    assert warm[0] and not warm[-1]
    np.testing.assert_allclose(simulated[warm], expected[warm], atol=0.05)
    assert np.all(simulated[~warm] <= 19.0 + 1e-6)


async def test_prices_through_a_warm_afternoon_ask_for_the_supply_of_comfort():
    options = {"clock": lambda: 0.0, "highest_simulated_temperature": 19.0}
    regulator = _priced(PEAK, savings=100.0, **options)
    comfort = _regulator(**options)
    for each in (regulator, comfort):
        _forecast(each, [24.0] * 2 + [-5.0] * 10)

    simulated, _, heat = await _plan(regulator, TARGET - 1, 24.0)
    _, _, comfort_heat = await _plan(comfort, TARGET - 1, 24.0)

    assert simulated[0] == 24.0
    assert heat[8:16].mean() < comfort_heat[8:16].mean()
    assert _total_supply(regulator) == pytest.approx(_total_supply(comfort), abs=1e-4)


async def test_a_cold_room_stops_the_plan_holding_back_heat():
    regulator = _regulator(outdoor_ramp_limit=50.0)
    held_back, _, _ = await _plan(regulator, TARGET + 1.5)
    assert held_back[0] > OUTDOOR + 1

    regulator = _regulator(outdoor_ramp_limit=50.0)
    _inputs(regulator)["cold_room"] = True
    simulated, _, _ = await _plan(regulator, TARGET + 1.5)

    assert simulated.max() <= OUTDOOR + 1e-6


async def test_a_cold_room_still_lets_the_plan_boost():
    regulator = _regulator(outdoor_ramp_limit=50.0, heater_thermal_power=1e5)
    _inputs(regulator)["cold_room"] = True

    simulated, _, _ = await _plan(regulator, TARGET - 2)

    assert simulated[0] < OUTDOOR - 1


def test_the_cold_room_limit_falls_no_faster_than_the_ramp():
    regulator = _regulator(outdoor_ramp_limit=4.0)
    _inputs(regulator)["cold_room"] = True
    real = np.full(6, 2.0)

    _, highest = _bounds(regulator).per_step(real, (20.0, 4.0))

    np.testing.assert_allclose(highest, [16.0, 12.0, 8.0, 4.0, 2.0, 2.0])


def test_without_a_cold_room_the_plan_may_send_up_to_the_top_of_the_range():
    regulator = _regulator()
    real = np.full(4, 2.0)

    _, highest = _bounds(regulator).per_step(real, (2.0, 4.0))

    _, top = regulator.settings.bounds()
    np.testing.assert_allclose(highest, top)


async def test_low_confidence_does_not_plan_the_house_down_to_what_it_allows():
    regulator = _regulator(
        learning_gate=True,
        prediction_horizon=48,
        minimum_indoor_temperature=19.5,
        target_temperature=21.5,
    )
    slow = HouseParameters(
        water=0.025, emitter_room=0.16, room_emitter=0.7, room_outdoor=0.07
    )
    regulator.house.fitted = slow
    regulator.set_confidence(0.4, False)
    await _plan(regulator, 21.7, outdoor=0.0)
    regulator.house.filter.mean[1] += 1.0
    regulator.house.filter.mean[2] = -0.75

    simulated, indoor, _ = await _plan(regulator, 21.7, outdoor=0.0)

    below = indoor < 21.5
    assert below.any()
    assert np.all(simulated[below] <= 0.0 + 1e-6)


def _fit_result(parameters, confidence="medium"):
    return {
        "status": "ok",
        "confidence": confidence,
        "parameters": parameters.as_dict(),
        "skill": [{"lead": 6, "count": 96, "mean_abs": 0.2, "skill": 0.3}],
        "prior_skill": [{"lead": 6, "count": 96, "mean_abs": 0.5, "skill": -0.5}],
        "heating": "floor",
        "emitter": 23.5,
        "disturbance": 0.05,
    }


def test_a_fit_in_use_hands_the_live_filter_its_estimate():
    regulator = _regulator()
    house_filter = regulator.house.filter
    house_filter.start(regulator.house.model(), 21.0, 30.0, -2.0)
    result = _fit_result(prior("floor"))

    assert regulator.house.apply_fit(result)
    assert house_filter.room == 21.0
    assert house_filter.emitter == 23.5
    assert house_filter.disturbance == 0.05

    house_filter.mean[2] = -0.8
    assert not regulator.house.apply_fit(result)
    assert house_filter.disturbance == 0.05


def test_a_fit_that_loses_to_the_prior_puts_the_prior_back():
    regulator = _regulator()
    slow = HouseParameters(
        water=0.05, emitter_room=0.15, room_emitter=0.5, room_outdoor=0.06
    )
    assert regulator.house.apply_fit(_fit_result(slow))
    assert regulator.house.fitted is not None

    losing = _fit_result(slow) | {
        "skill": [{"lead": 6, "count": 96, "mean_abs": 0.6, "skill": -0.8}]
    }

    assert regulator.house.apply_fit(losing)
    assert regulator.house.fitted is None
    assert regulator.house.parameters == prior("floor")
    assert not regulator.house.apply_fit(losing)


def test_a_fit_that_chose_the_prior_puts_the_prior_back():
    regulator = _regulator()
    slow = HouseParameters(
        water=0.05, emitter_room=0.15, room_emitter=0.5, room_outdoor=0.06
    )
    regulator.house.apply_fit(_fit_result(slow))

    assert regulator.house.apply_fit(_fit_result(prior("floor")) | {"chosen": "prior"})
    assert regulator.house.fitted is None


def test_a_fit_the_plan_does_not_use_leaves_the_live_filter_alone():
    regulator = _regulator()
    house_filter = regulator.house.filter
    house_filter.start(regulator.house.model(), 21.0, 30.0, -2.0)
    before = house_filter.mean.copy()

    regulator.house.apply_fit(_fit_result(prior("floor"), confidence="low"))
    np.testing.assert_array_equal(house_filter.mean, before)


def test_a_fit_the_plan_does_not_use_still_tells_floor_from_radiators():
    regulator = _regulator()
    assert regulator.house.heating is None
    assert regulator.house.parameters == prior("radiators")

    assert regulator.house.apply_fit(_fit_result(prior("floor"), confidence="low"))

    assert regulator.house.heating == "floor"
    assert regulator.house.fitted is None
    assert regulator.house.parameters == prior("floor")
    assert regulator.learning()["heating"] == "floor"
    assert regulator.house.saved()["heating"] == "floor"

    regulator.house.clear()
    assert regulator.house.heating is None
    assert regulator.house.parameters == prior("radiators")


@pytest.mark.parametrize(
    ("floor_heating", "fitted_for", "fitted"),
    [(True, True, True), (True, False, False), (False, False, True)],
)
def test_learned_state_from_the_floor_heating_switch_keeps_the_choice(
    floor_heating, fitted_for, fitted
):
    parameters = HouseParameters(
        water=0.1, emitter_room=0.2, room_emitter=0.5, room_outdoor=0.06
    )
    regulator = _regulator()

    regulator.house.restore(
        {
            "version": 2,
            "floor_heating": floor_heating,
            "fitted_for": fitted_for,
            "parameters": parameters.as_dict(),
        }
    )

    assert regulator.house.heating == ("floor" if floor_heating else "radiators")
    assert (regulator.house.fitted is not None) is fitted
    assert regulator.house.parameters == (
        parameters if fitted else prior(regulator.house.heating)
    )


async def test_a_plan_being_made_keeps_the_trust_and_house_it_started_with(
    monkeypatch,
):
    release = threading.Event()
    solved = []
    solve = mpc.solve

    def held(problem):
        release.wait(timeout=30)
        solved.append(problem)
        return solve(problem)

    monkeypatch.setattr(mpc, "solve", held)
    regulator = _regulator(learning_gate=True)
    regulator.set_confidence(0.2, False)
    before = regulator.house.parameters
    planning = asyncio.ensure_future(_plan(regulator, TARGET))
    await asyncio.sleep(0)

    regulator.set_confidence(0.9, True)
    regulator.house.apply_fit(_fit_result(prior("floor")))
    assert regulator.trust.confidence == 0.9
    assert regulator.house.fit is not None

    release.set()
    await planning
    assert solved[0].trust.confidence == 0.2
    assert not solved[0].trust.probing
    assert solved[0].house == before


async def test_a_plan_that_does_not_converge_is_an_error(monkeypatch):
    monkeypatch.setattr(planner, "MAX_ITERATIONS", 1)

    with pytest.raises(RuntimeError, match="did not converge"):
        await _plan(_regulator(), TARGET - 1.0)


@pytest.mark.parametrize("indoor", [TARGET - 2.0, TARGET, TARGET + 1.0])
async def test_priced_plans_at_full_savings_settle_well_within_the_budget(
    monkeypatch, indoor
):
    solvers = []
    make = planner.piqp.SparseSolver

    def counting():
        solvers.append(make())
        return solvers[-1]

    monkeypatch.setattr(planner.piqp, "SparseSolver", counting)
    prices = [0.3, 4.0, 0.1, 6.0] * 8
    regulator = _priced(prices, savings=100.0, prediction_horizon=64)

    await _plan(regulator, indoor)

    assert len(solvers) > 1
    for solver in solvers:
        assert solver.result.info.iter < planner.MAX_ITERATIONS / 2


async def test_the_learning_square_wave_stays_small_with_more_authority():
    regulator = _regulator(learning_gate=True)
    regulator.set_confidence(0.0, True)
    assert regulator.trust.authority == pytest.approx(6.0)

    targets = regulator.problem(PlanInputs(OUTDOOR, TARGET), 0.0).probe_targets()
    np.testing.assert_allclose(np.abs(targets - OUTDOOR), 3.0)
    assert targets.min() < OUTDOOR < targets.max()

    simulated, _, _ = await _plan(regulator, TARGET)
    assert np.abs(simulated - OUTDOOR).max() <= 3.0 + 0.05
    assert np.ptp(simulated) > 1.0


MEASURED = Electricity(
    supply=0.02, outdoor=-0.02, constant=0.3, watts=150.0, base=40.0, source="measured"
)


async def test_without_a_meter_the_plan_has_no_power():
    regulator = _priced(PEAK, savings=100.0)

    await _plan(regulator, TARGET)

    plan = _last(regulator)
    assert plan.savings > 0
    assert plan.power is None
    assert plan.energy is None


async def test_a_meter_turns_the_plan_into_power():
    regulator = _priced(PEAK, savings=100.0)
    regulator.house.electricity = replace(
        MEASURED, supply=1 / 35, outdoor=0.0, constant=0.0
    )

    _, _, heat = await _plan(regulator, TARGET)

    plan = _last(regulator)
    power = np.array(plan.power)
    assert len(power) == len(heat)
    assert power.min() >= 40.0
    assert plan.energy == pytest.approx(power.sum() * 0.25 / 1000)
    assert plan.savings > 0


async def test_measured_efficiency_moves_heat_to_mild_hours_at_flat_prices():
    forecast = [
        ForecastPoint(1_800_000_000.0 + hour * 3600, -12.0 if hour < 4 else 4.0)
        for hour in range(10)
    ]

    async def heat_early(electricity):
        regulator = _priced([1.0] * 32, savings=100.0, prediction_horizon=32)
        regulator.house.electricity = electricity
        _inputs(regulator)["forecast"] = forecast
        regulator._clock = lambda: 1_800_000_000.0
        _, _, heat = await _plan(regulator, TARGET, outdoor=-12.0)
        return heat[:16].sum(), _last(regulator).savings

    assumed_early, assumed_savings = await heat_early(Electricity())
    measured_early, measured_savings = await heat_early(MEASURED)

    assert assumed_savings == pytest.approx(0.0, abs=1e-3)
    assert measured_early < assumed_early
    assert measured_savings > 0.0


SCALED = replace(MEASURED, supply=1 / 35, outdoor=0.0, constant=0.0, source="scaled")


@pytest.mark.parametrize("cheap_first", [True, False])
async def test_a_fitted_meter_moves_heat_to_the_cheap_hours(cheap_first):
    cheap, dear = [2.0] * 32, [4.0] * 32
    regulator = _priced(
        cheap + dear if cheap_first else dear + cheap,
        savings=100.0,
        prediction_horizon=64,
    )
    regulator.house.electricity = SCALED

    _, _, heat = await _plan(regulator, TARGET)
    _, _, comfort = await _plan(_regulator(prediction_horizon=64), TARGET)

    hours = slice(0, 32) if cheap_first else slice(32, 64)
    assert heat[hours].sum() > comfort[hours].sum()
    assert _last(regulator).savings > 0.0


async def test_a_fitted_meter_at_flat_prices_asks_for_the_supply_of_comfort():
    regulator = _priced([3.0] * 64, savings=100.0, prediction_horizon=64)
    regulator.house.electricity = SCALED
    comfort = _regulator(prediction_horizon=64)

    await _plan(regulator, TARGET)
    await _plan(comfort, TARGET)

    assert _total_supply(regulator) == pytest.approx(_total_supply(comfort), abs=1e-4)
    assert _last(regulator).supply[0] <= _last(comfort).supply[0] + 0.01
    assert _last(regulator).savings == pytest.approx(0.0, abs=1e-3)


async def _closed_loop_with_a_meter(
    regulator: MPCRegulator, prices: list[float], rounds: int
):
    regulator.house.electricity = SCALED
    await _plan(regulator, TARGET)
    start = regulator.problem(
        PlanInputs(outdoor=OUTDOOR, indoor=TARGET, **_inputs(regulator)), 0.0
    )
    ad, bd = start.model.discretize(start.settings.hours)
    state, told = start.initial_state, OUTDOOR
    rooms, cost = [], 0.0
    for step in range(rounds):
        ahead = np.array([prices[(step + k) % len(prices)] for k in range(start.steps)])
        planned = problem.solve(
            replace(
                start,
                initial_state=state,
                ramp_start=(told, start.settings.outdoor_ramp_limit),
                prices=ahead,
            )
        )
        told = planned.sent[0]
        supply = max(float(start.curve(told)), state[EMITTER])
        after = ad @ state + bd @ np.array([supply, OUTDOOR, start.disturbance])
        heat = start.flow(np.array([supply]), np.stack([state, after], axis=1))[0]
        cost += ahead[0] * float(SCALED.per_heat(supply, OUTDOOR)) * heat
        state = after
        rooms.append(state[ROOM])
    return np.array(rooms), cost


async def test_flat_prices_with_a_fitted_meter_hold_the_target_in_closed_loop():
    flat = [3.0] * 32

    rooms, _ = await _closed_loop_with_a_meter(_priced(flat, savings=100.0), flat, 32)

    np.testing.assert_allclose(rooms, TARGET, atol=0.02)


async def test_price_swings_in_closed_loop_save_and_stay_near_the_target():
    swings = [1.0] * 12 + [3.0] * 12

    def regulator(savings: float) -> MPCRegulator:
        return _priced(swings, savings=savings, prediction_horizon=24)

    rooms, cost = await _closed_loop_with_a_meter(regulator(100.0), swings, 72)
    _, comfort = await _closed_loop_with_a_meter(regulator(0.0), swings, 72)

    assert cost < 0.8 * comfort
    assert rooms[-24:].mean() == pytest.approx(TARGET, abs=0.1)
    assert rooms[-24:].max() - rooms[-24:].min() > 0.3


async def _asked_above(knee: float | None, savings: float = 100.0):
    regulator = _priced(PEAK, savings=savings)
    regulator.house.electricity = replace(
        SCALED, addon_knee=knee, addon_rate=0.0 if knee is None else 200.0
    )
    await _plan(regulator, TARGET - 1.0, outdoor=-10.0)
    plan = _last(regulator)
    asked = np.array([float(regulator.curve(told)) for told in plan.sent])
    return asked, plan


async def test_a_learned_add_on_keeps_the_priced_plan_from_asking_for_hot_water():
    without, _ = await _asked_above(None)
    knee = float(np.percentile(without, 50))

    with_addon, plan = await _asked_above(knee)

    assert np.maximum(with_addon - knee, 0).sum() < np.maximum(without - knee, 0).sum()
    assert plan.savings is not None


async def test_the_planned_power_counts_the_add_on_above_its_knee():
    _, plain = await _asked_above(None)
    _, with_addon = await _asked_above(0.0)

    assert np.all(np.array(with_addon.power) > 0)
    assert sum(with_addon.power) > sum(plain.power)


async def test_a_learned_add_on_leaves_the_comfort_plan_alone():
    without, _ = await _asked_above(None, savings=0.0)
    with_addon, _ = await _asked_above(30.0, savings=0.0)

    np.testing.assert_allclose(with_addon, without, atol=1e-6)


async def test_a_learned_add_on_asks_for_the_supply_of_the_comfort_plan():
    _, comfort = await _asked_above(30.0, savings=0.0)
    _, plan = await _asked_above(30.0)

    assert plan.savings > 0
    assert sum(plan.supply) == pytest.approx(sum(comfort.supply), abs=1e-4)


SLOW = HouseParameters(
    water=0.01, emitter_room=0.2, room_emitter=1.0, room_outdoor=0.04
)
METERED = Electricity(watts=9000.0, base=200.0, source="scaled")
CHEAP_NIGHT = [1.0] * 24 + [3.0] * 40


def _metered(house, savings: float, prices=None) -> MPCRegulator:
    regulator = _priced(
        CHEAP_NIGHT if prices is None else prices,
        savings=savings,
        prediction_horizon=64,
    )
    regulator.house.fitted = house
    regulator.house.electricity = METERED
    return regulator


@pytest.mark.parametrize("house", [prior("radiators"), prior("floor"), SLOW])
@pytest.mark.parametrize("savings", [50.0, 75.0, 100.0])
async def test_a_metered_plan_moves_heat_to_the_cheap_hours(house, savings):
    regulator = _metered(house, savings)

    _, _, heat = await _plan(regulator, TARGET)

    plan = _last(regulator)
    assert plan.savings > 0.02
    assert heat[:24].mean() > heat[24:].mean()
    assert max(plan.supply) < 50.0


@pytest.mark.parametrize("house", [prior("radiators"), prior("floor"), SLOW])
async def test_a_metered_plan_saves_more_with_more_savings(house):
    saved = []
    for savings in (25.0, 50.0, 75.0, 100.0):
        regulator = _metered(house, savings)
        await _plan(regulator, TARGET)
        saved.append(_last(regulator).savings)

    assert saved == sorted(saved)
    assert saved[0] > 0


@pytest.mark.parametrize("house", [prior("radiators"), prior("floor"), SLOW])
@pytest.mark.parametrize("prices", [CHEAP_NIGHT, [0.3, 4.0, 0.1, 6.0] * 16])
async def test_more_passes_over_the_prices_leave_a_metered_plan_alone(
    monkeypatch, house, prices
):
    async def planned(passes):
        monkeypatch.setattr(problem, "PRICED_PASSES", passes)
        regulator = _metered(house, 100.0, prices)
        sent, indoor, _ = await _plan(regulator, TARGET)
        return sent, indoor, _last(regulator).savings

    sent, indoor, savings = await planned(2)
    later_sent, later_indoor, later_savings = await planned(6)

    assert savings > 0
    assert later_savings == pytest.approx(savings, abs=0.01)
    np.testing.assert_allclose(later_indoor, indoor, atol=0.05)
    np.testing.assert_allclose(later_sent, sent, atol=1.0)


async def test_a_metered_plan_saves_what_it_pays_less_after_credit_for_its_heat():
    async def drawn(savings):
        regulator = _metered(prior("radiators"), savings)
        regulator.house.electricity = MEASURED
        await _plan(regulator, TARGET)
        plan = _last(regulator)
        watts = np.array(plan.power) - MEASURED.base
        per_heat = MEASURED.watts * MEASURED.per_heat(np.array(plan.supply), OUTDOOR)
        return watts, float(np.sum(watts / per_heat)), plan.savings

    prices = np.array(CHEAP_NIGHT)
    comfort_watts, comfort_heat, _ = await drawn(0.0)
    watts, heat, savings = await drawn(100.0)

    per_heat = prices.mean() * comfort_watts.sum() / comfort_heat
    paid = prices @ watts - per_heat * (heat - comfort_heat)
    assert abs(heat / comfort_heat - 1) > 0.02
    assert savings == pytest.approx(1 - paid / (prices @ comfort_watts), abs=1e-6)


async def test_a_mild_day_with_almost_no_heat_has_no_absurd_savings():
    regulator = _priced(PEAK, savings=100.0)

    await _plan(regulator, TARGET + 1.5, outdoor=19.0)

    assert _last(regulator).savings == pytest.approx(0.0, abs=0.05)


async def test_a_settled_plan_scores_better_than_one_that_weighs_prices_otherwise(
    monkeypatch,
):
    solved = problem.plan
    calls = []

    def spy(*given):
        calls.append(given)
        return solved(*given)

    monkeypatch.setattr(problem, "plan", spy)
    monkeypatch.setattr(problem, "PRICED_PASSES", 6)
    regulator = _priced(PEAK * 2, savings=100.0, prediction_horizon=64)
    await _plan(regulator, TARGET)
    model, settings, comfort, pricing = calls[-1]

    def score(weight):
        priced = replace(pricing, weight=pricing.weight * weight)
        plan = solved(model, settings, comfort, priced)
        supply = np.array([regulator.curve(told) for told in plan.simulated])
        supply += plan.idle
        emitter = (plan.states[EMITTER, :-1] + plan.states[EMITTER, 1:]) / 2
        heat = model.parameters.water * np.maximum(supply - emitter, 0.0)
        bill = (pricing.prices - pricing.mean_price) @ (supply / 35.0 * heat)
        return plan.comfort_cost + len(heat) * pricing.weight * 0.25 * bill

    assert score(1.0) < score(0.8)
    assert score(1.0) < score(1.25)


async def test_a_priced_plan_that_scores_worse_than_comfort_is_not_used(monkeypatch):
    solved = problem.plan

    def worse(model, settings, comfort, priced=None):
        planned = solved(model, settings, comfort, priced)
        if priced is None:
            return planned
        return replace(planned, comfort_cost=planned.comfort_cost + 1e6)

    monkeypatch.setattr(problem, "plan", worse)
    regulator = _priced(PEAK, savings=100.0)

    sent, _, _ = await _plan(regulator, TARGET)
    plain, _, _ = await _plan(_regulator(), TARGET)

    np.testing.assert_allclose(sent, plain, atol=1e-6)
    assert _last(regulator).savings == pytest.approx(0.0, abs=1e-9)
