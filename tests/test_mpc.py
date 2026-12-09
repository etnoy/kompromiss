"""The MPC plans a sensible, stable simulated outdoor temperature."""

import asyncio

import numpy as np
import pytest

from custom_components.kompromiss.models import ElectricityPriceData, ForecastPoint
from custom_components.kompromiss.regulator import mpc, planner
from custom_components.kompromiss.regulator.house import (
    HouseModel,
    HouseParameters,
    prior,
)
from custom_components.kompromiss.regulator.mpc import MPCRegulator
from custom_components.kompromiss.regulator.weights import cost_weight, price_weight
from tests.simulated_house import HeatPump, SimulatedHouse

TARGET = 21.0
OUTDOOR = -2.0


def _regulator(clock=None, **options) -> MPCRegulator:
    regulator = MPCRegulator() if clock is None else MPCRegulator(clock=clock)
    regulator.update_parameters_from_options(
        {
            "prediction_horizon": 32,
            "target_temperature": TARGET,
            # The whole range from the start; the gate has its own tests.
            "learning_gate": False,
        }
        | options
    )
    return regulator


async def _plan(regulator: MPCRegulator, indoor: float, outdoor: float = OUTDOOR):
    state = regulator.get_state()
    state.indoor_temperature = indoor
    state.actual_outdoor_temperature = outdoor
    regulator.set_state(state)
    await regulator.async_regulate()
    state = regulator.get_state()

    def values(series):
        return np.array([point["temperature"] for point in series], dtype=float)

    return (
        values(state.simulated_outdoor_temperatures),
        values(state.projected_indoor_temperature),
        values(state.projected_heat),
    )


async def test_at_target_sends_the_real_outdoor_temperature():
    simulated, indoor, _ = await _plan(_regulator(), TARGET)

    np.testing.assert_allclose(simulated, OUTDOOR, atol=0.05)
    np.testing.assert_allclose(indoor, TARGET, atol=0.01)


async def test_too_warm_holds_back_until_back_at_target():
    simulated, indoor, _ = await _plan(_regulator(), TARGET + 1.5)

    assert simulated[0] > OUTDOOR
    assert indoor[12] < 22.0
    # Cutting back may undershoot a little, but stays well inside the band.
    assert indoor.min() > TARGET - 0.3
    assert indoor[-1] == pytest.approx(TARGET, abs=0.3)


async def test_small_overshoot_inside_the_band_is_left_alone():
    """Slightly warm is no reason to hold back hard; the house drifts back."""
    simulated, indoor, _ = await _plan(_regulator(), TARGET + 0.8)

    assert simulated[0] < OUTDOOR + 2
    assert np.all(np.diff(indoor) <= 1e-6)
    assert indoor[-1] > TARGET


async def test_above_the_band_holds_back_hard():
    _, indoor, heat = await _plan(_regulator(), TARGET + 1.8)

    # Heat held back to almost nothing for a while.
    assert heat.min() < 5.0
    # Back inside the band within four hours; a slow house cools slowly.
    assert indoor[16] < 22.0


async def test_too_cold_heats_harder():
    simulated, indoor, _ = await _plan(_regulator(), TARGET - 3)

    assert simulated[0] < OUTDOOR
    assert np.all(np.diff(indoor[:12]) > 0)
    # Heating a cold house may overshoot a little, but stays well inside the band.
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
    # The first step may move at most the ramp limit from the real outdoor
    # temperature, which is where a regulator without an earlier plan starts.
    moves = np.diff(np.concatenate([[OUTDOOR], simulated]))
    assert np.all(np.abs(moves) <= 2.0 + 1e-6)


@pytest.mark.parametrize("elapsed", [0.0, 60.0, 450.0])
async def test_the_first_step_moves_from_what_was_told_by_the_time_since(elapsed):
    """A replan soon after the last one may only move a little."""
    now = 10_000.0
    regulator = _regulator(clock=lambda: now)
    told = OUTDOOR + 3
    regulator.set_told((now - elapsed, told))

    # Cold enough that the plan would rather move a whole step at once.
    simulated, _, _ = await _plan(regulator, TARGET - 4)

    reach = 4.0 * elapsed / 900.0
    assert simulated[0] == pytest.approx(told - reach, abs=1e-4)
    assert np.all(np.abs(np.diff(simulated)) <= 4.0 + 1e-6)
    assert simulated[1] < simulated[0] - 1


async def test_a_long_wait_moves_the_first_step_no_more_than_one_step():
    now = 10_000.0
    regulator = _regulator(clock=lambda: now)
    regulator.set_told((now - 3 * 900.0, OUTDOOR))

    simulated, _, _ = await _plan(regulator, TARGET - 4)

    assert simulated[0] == pytest.approx(OUTDOOR - 4.0, abs=1e-4)


async def test_a_told_temperature_above_the_range_starts_from_the_top_of_it():
    """After a summer day the heat pump was told the real, warmer temperature."""
    now = 10_000.0
    regulator = _regulator(clock=lambda: now, highest_simulated_temperature=15.0)
    regulator.set_told((now - 60.0, 24.0))

    simulated, _, _ = await _plan(regulator, TARGET - 2, 10.0)

    assert simulated[0] == pytest.approx(15.0 - 4.0 * 60 / 900, abs=1e-4)
    assert np.all(simulated <= 15.0 + 1e-6)


async def test_plan_does_not_zigzag():
    """The old two-state model oscillated every other step (eigenvalue < -1)."""
    _, indoor, power = await _plan(_regulator(), TARGET - 2)

    def sign_changes(values):
        signs = np.sign(np.round(np.diff(values), 6))
        signs = signs[signs != 0]
        return int(np.sum(signs[1:] != signs[:-1]))

    assert sign_changes(indoor) <= 1
    assert sign_changes(power) <= 2


async def test_closed_loop_settles_at_target():
    """Feed each plan's first step to a simulated house and plan again.

    The house is the prior but warmer than it explains, as most are: the
    filter has to learn the difference as unexplained warming.
    """
    parameters = prior(False)
    model = HouseModel(parameters)
    pump = HeatPump(slope=-0.7, intercept=35.0, response=60.0, capacity=1e3)
    # What holds the target with the real outdoor temperature sent.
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
        regulator.set_told((clock[0], float(simulated[0])))
        for _minute in range(15):
            house.step(float(simulated[0]))
        clock[0] += 900.0
        rooms.append(house.room)

    assert rooms[-1] == pytest.approx(TARGET, abs=0.3)
    assert max(rooms) < TARGET + 0.7


async def test_hot_water_of_late_is_made_up_for():
    """While the tank heats, the radiators get nothing. A heat pump that has
    spent a sixteenth of its time on hot water needs more heat the rest of
    the time to hold the target."""
    plain = _regulator()
    simulated_plain, _, _ = await _plan(plain, TARGET)
    hot = _regulator()
    hot.restore_learned(
        {"version": 2, "hot_water": {"share": 0.5 / 8, "run_hours": 0.5}}
    )

    simulated_hot, indoor_hot, _ = await _plan(hot, TARGET)

    assert simulated_hot.mean() < simulated_plain.mean() - 0.3
    assert indoor_hot[-8:].mean() == pytest.approx(TARGET, abs=0.1)


async def test_hot_water_between_plans_is_learned_and_kept():
    clock = [0.0]
    regulator = _regulator(clock=lambda: clock[0])
    # The first plan starts the filter; then an hour of hot water.
    for share in (0.0, 1.0, 1.0, 1.0, 1.0, 0.0):
        regulator.get_state().hot_water = share
        await _plan(regulator, TARGET)
        clock[0] += 900.0

    learned = regulator.learning()["hot_water"]
    assert learned["share"] > 0.03
    assert learned["run_hours"] == pytest.approx(0.625)

    restored = _regulator()
    restored.restore_learned(regulator.learned())
    assert restored.learning()["hot_water"] == pytest.approx(learned)
    restored.clear_learned()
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
        regulator.get_state().electricity_price = prices(cheap_first)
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
    regulator.get_state().electricity_price = [
        ElectricityPriceData("", "", price) for price in prices
    ]
    return regulator


async def test_flat_prices_stay_near_the_target():
    """A price that never changes gives nothing to move heat toward, and
    going without heat is worth only a little."""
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


@pytest.mark.parametrize("savings", [25.0, 50.0, 100.0])
async def test_more_savings_saves_more(savings):
    day = [1.0] * 24 + [2.5] * 12 + [1.5] * 24 + [3.0] * 16 + [1.2] * 20
    less = _priced(day, prediction_horizon=96, savings=savings - 25.0)
    more = _priced(day, prediction_horizon=96, savings=savings)

    await _plan(less, TARGET)
    _, indoor, _ = await _plan(more, TARGET)

    assert more.get_state().plan_savings > (less.get_state().plan_savings or 0.0)
    assert indoor.min() >= 19.5 - 0.02
    assert indoor.max() <= 22.0 + 0.02


@pytest.mark.parametrize("savings", [50.0, 100.0])
async def test_a_day_of_prices_keeps_the_average_at_the_target(savings):
    """The slider buys swing around the target, not a colder house."""
    day = [1.0] * 24 + [2.5] * 12 + [1.5] * 24 + [3.0] * 16 + [1.2] * 20
    regulator = _priced(day, prediction_horizon=96, savings=savings)

    _, indoor, heat = await _plan(regulator, TARGET)

    assert indoor.mean() == pytest.approx(TARGET, abs=0.03)
    # It swings to do so, and saves.
    assert indoor.max() - indoor.min() > 0.3
    assert regulator.get_state().plan_savings > 0.03
    # Heat goes to the cheap hours.
    prices = np.array(day)
    assert np.corrcoef(heat, prices)[0, 1] < -0.5


@pytest.mark.parametrize("savings", [50.0, 100.0])
@pytest.mark.parametrize("indoor", [TARGET - 1, TARGET + 1])
async def test_away_from_the_target_prices_keep_the_comfort_plans_average(
    savings, indoor
):
    """A house that starts cold or warm is not held at a colder average either:
    the priced plan keeps the mean of the plan that ignores prices."""
    _, priced_indoor, priced_heat = await _plan(_priced(PEAK, savings=savings), indoor)
    _, comfort_indoor, comfort_heat = await _plan(_regulator(), indoor)

    assert priced_indoor.mean() == pytest.approx(comfort_indoor.mean(), abs=0.03)
    # The heat still leaves the dear hours.
    assert priced_heat[8:16].mean() < comfort_heat[8:16].mean()


async def test_negative_prices_count_as_free():
    free, _, _ = await _plan(_priced([0.0] * 16 + [2.0] * 16), TARGET)
    paid, _, _ = await _plan(_priced([-0.5] * 16 + [2.0] * 16), TARGET)

    np.testing.assert_allclose(paid, free, atol=1e-3)


def test_prices_weigh_as_far_as_the_plan_is_trusted():
    assert price_weight(50.0, 0.0) == 0.0
    assert price_weight(50.0, 0.5) == pytest.approx(0.5 * cost_weight(50.0))
    assert price_weight(50.0, 1.0) == pytest.approx(cost_weight(50.0))
    assert price_weight(100.0, 1.0) == pytest.approx(cost_weight(100.0))


async def test_an_untrusted_plan_plans_for_comfort():
    """With no trust the plan cannot move heat between hours, so the bill
    would only make the house colder: prices do not count yet, and the plan
    claims no savings."""
    day = [0.5] * 16 + [2.5] * 16
    untrusted = _priced(day, learning_gate=True, savings=100.0)
    untrusted.set_trust(0.0, False)
    plain = _regulator(learning_gate=True)
    plain.set_trust(0.0, False)

    simulated, indoor, _ = await _plan(untrusted, TARGET)
    plain_simulated, plain_indoor, _ = await _plan(plain, TARGET)

    np.testing.assert_allclose(simulated, plain_simulated, atol=1e-6)
    np.testing.assert_allclose(indoor, plain_indoor, atol=1e-6)
    state = untrusted.get_state()
    assert state.priced is True
    assert state.plan_savings is None
    assert untrusted.learning()["price_share"] == 0.0


async def test_full_trust_and_no_gate_weigh_prices_in_full():
    day = [0.5] * 16 + [2.5] * 16
    trusted = _priced(day, learning_gate=True)
    trusted.set_trust(1.0, False)
    ungated = _priced(day, learning_gate=False)
    ungated.set_trust(0.0, False)

    trusted_simulated, _, _ = await _plan(trusted, TARGET)
    ungated_simulated, _, _ = await _plan(ungated, TARGET)

    assert trusted.price_share == 1.0
    assert ungated.price_share == 1.0
    assert ungated.learning()["price_share"] == 1.0
    assert trusted.get_state().plan_savings > 0
    np.testing.assert_allclose(trusted_simulated, ungated_simulated, atol=1e-6)


async def test_a_priced_plan_solves_quickly():
    regulator = _priced([0.5] * 32 + [2.5] * 32, prediction_horizon=64)
    await _plan(regulator, TARGET - 1)

    # The second plan reuses the built problems, as every plan after a
    # settings change does.
    await _plan(regulator, TARGET - 0.5)

    assert regulator.get_state().computation_time < 2000


async def test_a_price_peak_never_pushes_the_house_out_of_the_band():
    """Even a weight far too large for the prices stops at the band's edge."""
    peak = [0.5] * 8 + [3000.0] * 16 + [0.5] * 8
    _, indoor, power = await _plan(_priced(peak), TARGET)

    assert indoor.min() >= 19.5 - 0.02
    assert indoor.max() <= 22.0 + 0.02
    assert power[8:24].mean() < power[:8].mean()


# Dear for four hours, then cheap: worth letting the house cool to the band.
DEAR_FIRST = [3.0] * 16 + [0.5] * 16


async def test_prices_push_the_forecast_no_lower_than_the_margin_above_the_minimum():
    """Forecasts err, so the plan cools the house to the lowest allowed plus
    the margin, not to the lowest allowed itself.

    The average stays at the target, so the house reaches the lowest allowed
    only by swinging around it: a lowest allowed near the target, and cheap
    hours to warm in before six dear ones to coast through.
    """
    prices = [0.5] * 8 + [3.0] * 24
    lowest = 20.4
    without = _priced(prices, savings=100.0, minimum_indoor_temperature=lowest)
    without.set_margin(0.0)
    _, bare, _ = await _plan(without, TARGET)

    regulator = _priced(prices, savings=100.0, minimum_indoor_temperature=lowest)
    regulator.set_margin(0.3)
    _, indoor, _ = await _plan(regulator, TARGET)

    # The prices push the house to the edge of what is allowed.
    assert bare.min() == pytest.approx(lowest, abs=0.02)
    assert indoor.min() >= lowest + 0.3 - 0.02
    assert indoor.min() < lowest + 0.3 + 0.05


def test_the_margin_starts_small_and_is_capped():
    regulator = _regulator(minimum_indoor_temperature=19.5)
    assert regulator.margin == mpc.DEFAULT_MARGIN
    assert regulator.learning()["margin"] == mpc.DEFAULT_MARGIN

    regulator.set_margin(0.3)
    assert regulator.margin == pytest.approx(0.3)

    # A bad week cannot widen it past the cap,
    regulator.set_margin(5.0)
    assert regulator.margin == mpc.HIGHEST_MARGIN
    # nor squeeze the band between the minimum and the target shut.
    regulator.update_parameters_from_options({"minimum_indoor_temperature": 20.8})
    assert regulator.margin == pytest.approx(0.2 * mpc.MARGIN_BAND_SHARE)
    regulator.update_parameters_from_options({"minimum_indoor_temperature": 21.5})
    assert regulator.margin == 0.0

    regulator.set_margin(-1.0)
    regulator.update_parameters_from_options({"minimum_indoor_temperature": 19.5})
    assert regulator.margin == 0.0


async def test_a_new_margin_solves_without_building_the_plan_again(monkeypatch):
    built = []
    build = planner.build_planner

    def counting(*args, **kwargs):
        built.append(args)
        return build(*args, **kwargs)

    monkeypatch.setattr(planner, "build_planner", counting)
    regulator = _priced(DEAR_FIRST, savings=100.0)
    regulator.set_margin(0.0)
    await _plan(regulator, 20.0)
    regulator.set_margin(0.3)
    _, indoor, _ = await _plan(regulator, 20.0)

    assert len(built) == 2  # one comfort plan and one priced, each once
    assert indoor.min() >= 19.5 + 0.3 - 0.02


# Cheap for two hours, dear for two, then cheap again.
PEAK = [0.5] * 8 + [5.0] * 8 + [0.5] * 16


async def test_prices_that_are_there_are_followed():
    regulator = _priced(PEAK)

    _, _, power = await _plan(regulator, TARGET)
    _, _, comfort = await _plan(_regulator(), TARGET)

    assert regulator.get_state().priced is True
    assert power[8:16].mean() < comfort[8:16].mean()


async def test_without_prices_the_plan_aims_for_comfort_alone():
    """Price control on but no prices plans as with price control off."""
    regulator = _priced([])

    simulated, indoor, _ = await _plan(regulator, 20.0)
    plain, plain_indoor, _ = await _plan(_regulator(), 20.0)

    assert regulator.get_state().priced is False
    assert len(simulated) == 32
    np.testing.assert_allclose(simulated, plain, atol=0.01)
    np.testing.assert_allclose(indoor, plain_indoor, atol=0.01)


async def test_prices_for_too_few_hours_plan_for_comfort_over_the_whole_horizon():
    # Four hours, fewer than the eight a priced plan needs.
    regulator = _priced(PEAK[:16])

    simulated, _, _ = await _plan(regulator, 20.0)
    plain, _, _ = await _plan(_regulator(), 20.0)

    assert regulator.get_state().priced is False
    assert len(simulated) == 32
    np.testing.assert_allclose(simulated, plain, atol=0.01)


async def test_prices_for_part_of_the_horizon_shorten_it():
    # Eight hours of prices for a twelve-hour horizon.
    regulator = _priced(PEAK, prediction_horizon=48)

    simulated, _, _ = await _plan(regulator, TARGET)

    assert regulator.get_state().priced is True
    assert len(simulated) == 32


async def test_prices_are_followed_again_once_they_return():
    regulator = _priced([])
    _, _, comfort = await _plan(regulator, TARGET)
    assert regulator.get_state().priced is False

    regulator.get_state().electricity_price = [
        ElectricityPriceData("", "", price) for price in PEAK
    ]
    _, _, power = await _plan(regulator, TARGET)

    assert regulator.get_state().priced is True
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
        # The default curve reaches 55 °C at -28.6 °C, warmer than the -30 °C
        # lowest simulated temperature.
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
        # The lowest simulated temperature still wins when it is warmer.
        (
            {
                "heat_curve_slope": -1.0,
                "heat_curve_intercept": 40.0,
                "maximum_supply_temperature": 52.0,
                "lowest_simulated_temperature": -10.0,
            },
            -10.0,
        ),
        # A flat curve never asks for warmer water in colder weather.
        ({"heat_curve_slope": 0.0, "maximum_supply_temperature": 25.0}, -30.0),
    ],
)
def test_in_mild_weather_the_supply_limit_sets_the_coldest_step(options, coldest):
    regulator = _regulator(**options)

    lowest, _ = regulator._per_step_bounds(  # pylint: disable=protected-access
        np.full(4, 3.0), (3.0, 100.0)
    )

    np.testing.assert_allclose(lowest, coldest)


def test_the_supply_limit_never_holds_back_heat_in_deep_cold():
    """Colder outside than the limit, the plan may send the real temperature."""
    regulator = _regulator(
        maximum_supply_temperature=50.0,
        outdoor_ramp_limit=50.0,
    )
    limit = (50.0 - 35.0) / -0.7

    lowest, _ = regulator._per_step_bounds(  # pylint: disable=protected-access
        np.array([-30.0, -25.0, -10.0, 3.0]), (-30.0, 100.0)
    )

    np.testing.assert_allclose(lowest, [-30.0, -25.0, limit, limit])


def test_the_supply_limit_rises_no_faster_than_the_ramp():
    """A cold night that ends quickly cannot leave the plan nowhere to go."""
    regulator = _regulator(
        maximum_supply_temperature=50.0,
        outdoor_ramp_limit=2.0,
    )
    limit = (50.0 - 35.0) / -0.7

    lowest, _ = regulator._per_step_bounds(  # pylint: disable=protected-access
        np.array([-30.0, 0.0, 0.0, 0.0, 0.0, 0.0]), (-30.0, 1.0)
    )

    np.testing.assert_allclose(lowest, [-30.0, -28.0, -26.0, -24.0, -22.0, limit])


async def test_deep_cold_may_send_the_real_temperature():
    """The curve asks for 56 °C at -30 °C, but the compressor stops at 50 °C.

    The heat pump would ask for that water on its own, so Kompromiss may still
    tell it the real -30 °C and never gives less heat than its own curve.
    """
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
    # Without the limit the plan would boost harder still.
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
    """Hourly forecast points starting at the regulator's clock."""
    now = regulator._clock()  # pylint: disable=protected-access
    regulator.get_state().outdoor_forecast = [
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
    """Without a forecast the plan only reacts once the house is cooling."""
    cold = [OUTDOOR] * 3 + [-20.0] * 9
    with_forecast = _regulator()
    _forecast(with_forecast, cold)

    _, indoor, heat = await _plan(with_forecast, TARGET)
    _, _, unaware = await _plan(_regulator(), TARGET)
    state = with_forecast.get_state()
    expected = [point["temperature"] for point in state.projected_outdoor_temperature]

    # More heat is planned for the cold hours, and the plan starts ahead of it.
    assert heat[12:].mean() > unaware[12:].mean() + 20
    assert heat[:12].sum() > unaware[:12].sum()
    assert indoor.min() >= 19.5 - 0.05
    assert expected[0] == pytest.approx(OUTDOOR, abs=0.1)
    assert expected[-1] == pytest.approx(-20.0)
    for offset, sent, outdoor in zip(
        state.outdoor_temperature_offsets,
        state.simulated_outdoor_temperatures,
        expected,
        strict=True,
    ):
        assert offset["temperature"] == pytest.approx(sent["temperature"] - outdoor)


async def test_without_a_forecast_no_outdoor_projection_is_reported():
    regulator = _regulator()
    await _plan(regulator, TARGET)

    assert regulator.get_state().projected_outdoor_temperature is None


@pytest.mark.parametrize("outdoor", [19.5, 25.0])
async def test_above_the_highest_simulated_temperature_sends_the_real_one(outdoor):
    """A capped fake temperature would promise heat the heat pump does not give."""
    regulator = _regulator(highest_simulated_temperature=19.0)
    simulated, _, _ = await _plan(regulator, TARGET, outdoor)
    state = regulator.get_state()

    np.testing.assert_array_equal(simulated, outdoor)
    assert all(step["temperature"] == 0.0 for step in state.outdoor_temperature_offsets)


@pytest.mark.parametrize("indoor", [TARGET - 2, TARGET, TARGET + 2])
async def test_below_the_highest_simulated_temperature_the_plan_is_unchanged(indoor):
    regulator = _regulator(highest_simulated_temperature=19.0)
    simulated, _, _ = await _plan(regulator, indoor, 18.5)

    assert np.all(simulated <= 19.0 + 1e-6)
    if indoor < TARGET:
        assert simulated[0] < 18.5
    if indoor > TARGET:
        assert simulated[0] == pytest.approx(19.0)


async def test_a_warm_afternoon_sends_the_real_temperature_only_while_warm():
    regulator = _regulator(highest_simulated_temperature=19.0)
    _forecast(regulator, [24.0] * 4 + [10.0] * 8)

    simulated, _, _ = await _plan(regulator, TARGET, 24.0)
    expected = np.array(
        [
            point["temperature"]
            for point in regulator.get_state().projected_outdoor_temperature
        ]
    )

    warm = expected > 19.0
    assert warm[0] and not warm[-1]
    np.testing.assert_allclose(simulated[warm], expected[warm], atol=0.05)
    assert np.all(simulated[~warm] <= 19.0 + 1e-6)


async def test_a_cold_room_stops_the_plan_holding_back_heat():
    """The median is warm, so the plan would hold back, but one room is not."""
    regulator = _regulator(outdoor_ramp_limit=50.0)
    held_back, _, _ = await _plan(regulator, TARGET + 1.5)
    assert held_back[0] > OUTDOOR + 1

    regulator = _regulator(outdoor_ramp_limit=50.0)
    regulator.get_state().cold_rooms = ("sensor.laundry",)
    simulated, _, _ = await _plan(regulator, TARGET + 1.5)

    assert simulated.max() <= OUTDOOR + 1e-6


async def test_a_cold_room_still_lets_the_plan_boost():
    regulator = _regulator(outdoor_ramp_limit=50.0, heater_thermal_power=1e5)
    regulator.get_state().cold_rooms = ("sensor.laundry",)

    simulated, _, _ = await _plan(regulator, TARGET - 2)

    assert simulated[0] < OUTDOOR - 1


def test_the_cold_room_limit_falls_no_faster_than_the_ramp():
    """A plan holding back hard steps down to the real temperature."""
    regulator = _regulator(outdoor_ramp_limit=4.0)
    regulator.get_state().cold_rooms = ("sensor.laundry",)
    real = np.full(6, 2.0)

    _, highest = regulator._per_step_bounds(  # pylint: disable=protected-access
        real, (20.0, 4.0)
    )

    np.testing.assert_allclose(highest, [16.0, 12.0, 8.0, 4.0, 2.0, 2.0])


def test_without_a_cold_room_the_plan_may_send_up_to_the_top_of_the_range():
    regulator = _regulator()
    real = np.full(4, 2.0)

    _, highest = regulator._per_step_bounds(  # pylint: disable=protected-access
        real, (2.0, 4.0)
    )

    _, top = regulator._bounds()  # pylint: disable=protected-access
    np.testing.assert_allclose(highest, top)


async def test_low_trust_does_not_plan_the_house_down_to_what_it_allows():
    """A slow house losing more heat than the authority can make up.

    The authority limits how hard the plan may heat for now, not the heat
    pump, so the plan still aims to end at the target: it heats as hard as it
    may and never holds back while it expects the house to fall below it.
    """
    regulator = _regulator(
        learning_gate=True,
        floor_heating=True,
        prediction_horizon=48,
        minimum_indoor_temperature=19.5,
        target_temperature=21.5,
    )
    slow = HouseParameters(
        water=0.025, emitter_room=0.16, room_emitter=0.7, room_outdoor=0.07
    )
    regulator._fitted = slow  # pylint: disable=protected-access
    regulator._fitted_for = True  # pylint: disable=protected-access
    regulator.set_trust(0.4, False)
    await _plan(regulator, 21.7, outdoor=0.0)
    # A warmer floor and more heat loss than the model explains, which
    # cancel while the room holds steady.
    regulator._filter.mean[1] += 1.0  # pylint: disable=protected-access
    regulator._filter.mean[2] = -0.75  # pylint: disable=protected-access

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
        "emitter": 23.5,
        "disturbance": 0.05,
    }


def test_a_fit_in_use_hands_the_live_filter_its_estimate():
    regulator = _regulator(floor_heating=True)
    house_filter = regulator._filter  # pylint: disable=protected-access
    house_filter.start(regulator.model(), 21.0, 30.0, -2.0)
    result = _fit_result(prior(True))

    assert regulator.apply_fit(result)
    assert house_filter.room == 21.0
    assert house_filter.emitter == 23.5
    assert house_filter.disturbance == 0.05

    # The same rates again change nothing, but the estimate is still taken.
    house_filter.mean[2] = -0.8
    assert not regulator.apply_fit(result)
    assert house_filter.disturbance == 0.05


def test_a_fit_the_plan_does_not_use_leaves_the_live_filter_alone():
    regulator = _regulator(floor_heating=True)
    house_filter = regulator._filter  # pylint: disable=protected-access
    house_filter.start(regulator.model(), 21.0, 30.0, -2.0)
    before = house_filter.mean.copy()

    assert not regulator.apply_fit(_fit_result(prior(True), confidence="low"))
    np.testing.assert_array_equal(house_filter.mean, before)


async def test_trust_and_a_fit_wait_for_the_plan_being_made():
    """The plan is solved in a worker thread; what arrives meanwhile is
    taken once it is done, so one plan never mixes two houses."""
    regulator = _regulator(floor_heating=True, learning_gate=True)
    regulator.set_trust(0.2, False)
    planning = asyncio.ensure_future(_plan(regulator, TARGET))
    await asyncio.sleep(0)

    regulator.set_trust(0.9, True)
    fitting = asyncio.ensure_future(regulator.async_apply_fit(_fit_result(prior(True))))
    await asyncio.sleep(0)
    assert regulator.trust == 0.2
    assert regulator.fit is None

    await planning
    await fitting
    assert regulator.trust == 0.9
    assert regulator.fit is not None


async def test_without_osqp_ipopt_plans(monkeypatch):
    """A CasADi built without the OSQP plugin still plans, with IPOPT."""
    expected, _, _ = await _plan(_regulator(), TARGET - 1.0)
    method, options = planner.SOLVERS["osqp"]
    monkeypatch.setitem(
        planner.SOLVERS, "osqp", (method, options | {"qpsol": "missing"})
    )

    simulated, _, _ = await _plan(_regulator(), TARGET - 1.0)

    np.testing.assert_allclose(simulated, expected, atol=1e-3)


async def test_the_learning_square_wave_stays_small_with_more_authority():
    """Untrusted, the plan may move u 6 °C, but the square wave it is pulled
    towards while learning stays ±3 °C: enough for the fit to learn from,
    little enough to leave the house almost alone."""
    regulator = _regulator(learning_gate=True)
    regulator.set_trust(0.0, True)
    assert regulator.authority == pytest.approx(6.0)

    targets = regulator._probe_targets(0.0, np.full(24, OUTDOOR))  # pylint: disable=protected-access
    np.testing.assert_allclose(np.abs(targets - OUTDOOR), 3.0)
    assert targets.min() < OUTDOOR < targets.max()

    simulated, _, _ = await _plan(regulator, TARGET)
    assert np.abs(simulated - OUTDOOR).max() <= 3.0 + 0.05
    assert np.ptp(simulated) > 1.0
