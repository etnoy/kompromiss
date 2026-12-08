"""The MPC plans a sensible, stable simulated outdoor temperature."""

import math

import numpy as np
import pytest

from custom_components.kompromiss.models import ElectricityPriceData, ForecastPoint
from custom_components.kompromiss.regulator.mpc import MPCRegulator

TARGET = 21.0
OUTDOOR = -2.0


def _regulator(clock=None, **options) -> MPCRegulator:
    regulator = MPCRegulator() if clock is None else MPCRegulator(clock=clock)
    regulator.update_parameters_from_options(
        {"prediction_horizon": 32, "target_temperature": TARGET} | options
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
        values(state.projected_thermal_power),
    )


async def test_at_target_sends_the_real_outdoor_temperature():
    simulated, indoor, _ = await _plan(_regulator(), TARGET)

    np.testing.assert_allclose(simulated, OUTDOOR, atol=0.05)
    np.testing.assert_allclose(indoor, TARGET, atol=0.01)


async def test_too_warm_holds_back_until_back_at_target():
    simulated, indoor, _ = await _plan(_regulator(), TARGET + 1.5)

    assert simulated[0] > OUTDOOR
    assert indoor[8] < 22.0
    # Cutting back may undershoot a little, but stays well inside the band.
    assert indoor.min() > TARGET - 0.3
    assert indoor[-1] == pytest.approx(TARGET, abs=0.3)


async def test_small_overshoot_inside_the_band_is_left_alone():
    """Slightly warm is no reason to hold back; the house drifts back itself."""
    holding = _regulator()._heat(OUTDOOR)  # pylint: disable=protected-access
    _, indoor, power = await _plan(_regulator(), TARGET + 0.8)

    assert power[0] > 0.95 * holding
    assert power.min() > 0.8 * holding
    assert np.all(np.diff(indoor) <= 1e-6)


async def test_above_the_band_holds_back_hard():
    holding = _regulator()._heat(OUTDOOR)  # pylint: disable=protected-access
    _, indoor, power = await _plan(_regulator(), TARGET + 1.8)

    assert power.min() < 0.7 * holding
    # Back inside the band within two hours.
    assert indoor[8] < 22.0


async def test_too_cold_heats_harder():
    simulated, indoor, _ = await _plan(_regulator(), TARGET - 3)

    assert simulated[0] < OUTDOOR
    assert np.all(np.diff(indoor[:12]) > 0)
    # Heating a cold house may overshoot a little, but stays well inside the band.
    assert indoor.max() < TARGET + 0.3


@pytest.mark.parametrize("indoor", [TARGET - 4, TARGET, TARGET + 4])
async def test_plan_stays_within_limits(indoor):
    regulator = _regulator(
        heater_thermal_power=6000.0,
        lowest_simulated_temperature=-20.0,
        highest_simulated_temperature=15.0,
        outdoor_ramp_limit=2.0,
    )
    simulated, _, power = await _plan(regulator, indoor)

    assert np.all(simulated >= -20.0 - 1e-6)
    assert np.all(simulated <= 15.0 + 1e-6)
    assert np.all(power >= 0)
    assert np.all(power <= 6000.0 + 1)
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
    """Feed each plan's first step to a simulated house and plan again."""
    clock = [0.0]
    regulator = _regulator(clock=lambda: clock[0])
    parameters = regulator._parameters  # pylint: disable=protected-access
    decay = math.exp(
        -parameters.time_step
        / (parameters.thermal_resistance * parameters.thermal_capacitance)
    )
    indoor = TARGET - 3
    history = []
    for _ in range(48):
        simulated, _, power = await _plan(regulator, indoor)
        regulator.set_told((clock[0], float(simulated[0])))
        clock[0] += parameters.time_step
        settles_at = OUTDOOR + parameters.thermal_resistance * power[0]
        indoor = decay * indoor + (1 - decay) * settles_at
        history.append(indoor)

    # Inside the band only a weak pull remains, so the last bit is slow.
    assert history[-1] == pytest.approx(TARGET, abs=0.2)
    assert max(history) < TARGET + 0.5
    assert simulated[-1] == pytest.approx(OUTDOOR, abs=0.5)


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


async def test_flat_prices_hold_the_target():
    """A price that never changes gives nothing to move heat toward."""
    _, indoor, _ = await _plan(_priced([2.0] * 32), TARGET)

    np.testing.assert_allclose(indoor, TARGET, atol=0.02)


@pytest.mark.parametrize("indoor", [TARGET - 3, TARGET - 1, TARGET, TARGET + 1.5])
async def test_flat_prices_plan_as_without_prices(indoor):
    """Electricity per heat changes with u, but flat prices still move nothing."""
    simulated, planned_indoor, _ = await _plan(_priced([2.0] * 32), indoor)
    plain, plain_indoor, _ = await _plan(_regulator(), indoor)

    np.testing.assert_allclose(simulated, plain, atol=1e-3)
    np.testing.assert_allclose(planned_indoor, plain_indoor, atol=1e-4)


async def test_warm_supply_water_makes_the_plan_milder():
    """Heat made at warm supply water takes more electricity per kWh.

    With a large price spread, priced by heat the plan stores heat at the
    coldest u it reaches and coasts near the summer-mode limit through the dear
    hours. Priced by electricity, both are worth less: storing takes more
    electricity per kWh, and the heat held back would have been made at cool,
    efficient supply water.
    """
    spread = [0.5] * 16 + [2.5] * 16
    by_heat, _, _ = await _plan(_priced(spread, heat_curve_slope=0.0), TARGET)
    by_electricity, indoor, _ = await _plan(_priced(spread), TARGET)

    assert by_electricity[:16].min() > by_heat[:16].min() + 0.5
    assert by_electricity[16:].max() < by_heat[16:].max() - 5
    # Still stores heat in the cheap hours and saves in the dear ones.
    assert by_electricity[:16].mean() < OUTDOOR - 5
    assert by_electricity[16:].mean() > OUTDOOR + 5
    assert indoor.min() >= 19.5 - 0.02
    assert indoor.max() <= 22.0 + 0.02


async def test_negative_prices_count_as_free():
    free, _, _ = await _plan(_priced([0.0] * 16 + [2.0] * 16), TARGET)
    paid, _, _ = await _plan(_priced([-0.5] * 16 + [2.0] * 16), TARGET)

    np.testing.assert_allclose(paid, free, atol=1e-3)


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
        # The default curve reaches 55 °C at -28.6 °C, warmer than the -29 °C
        # full power gives and the -30 °C lowest simulated temperature.
        ({}, (55.0 - 35.0) / -0.7),
        ({"maximum_supply_temperature": 70.0}, TARGET - 10000.0 * 0.005),
        (
            {"maximum_supply_temperature": 70.0, "heater_thermal_power": 1e5},
            -30.0,
        ),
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
        (
            {"heat_curve_slope": 0.0, "maximum_supply_temperature": 25.0},
            TARGET - 10000.0 * 0.005,
        ),
    ],
)
def test_in_mild_weather_the_supply_limit_sets_the_coldest_step(options, coldest):
    regulator = _regulator(**options)

    lowest = regulator._lowest_per_step(  # pylint: disable=protected-access
        np.full(4, 3.0), (3.0, 100.0)
    )

    np.testing.assert_allclose(lowest, coldest)


def test_the_supply_limit_never_holds_back_heat_in_deep_cold():
    """Colder outside than the limit, the plan may send the real temperature."""
    regulator = _regulator(
        maximum_supply_temperature=50.0,
        heater_thermal_power=1e5,
        outdoor_ramp_limit=50.0,
    )
    limit = (50.0 - 35.0) / -0.7

    lowest = regulator._lowest_per_step(  # pylint: disable=protected-access
        np.array([-30.0, -25.0, -10.0, 3.0]), (-30.0, 100.0)
    )

    np.testing.assert_allclose(lowest, [-30.0, -25.0, limit, limit])


def test_the_supply_limit_rises_no_faster_than_the_ramp():
    """A cold night that ends quickly cannot leave the plan nowhere to go."""
    regulator = _regulator(
        maximum_supply_temperature=50.0,
        heater_thermal_power=1e5,
        outdoor_ramp_limit=2.0,
    )
    limit = (50.0 - 35.0) / -0.7

    lowest = regulator._lowest_per_step(  # pylint: disable=protected-access
        np.array([-30.0, 0.0, 0.0, 0.0, 0.0, 0.0]), (-30.0, 1.0)
    )

    np.testing.assert_allclose(lowest, [-30.0, -28.0, -26.0, -24.0, -22.0, limit])


async def test_deep_cold_may_send_the_real_temperature():
    """The curve asks for 56 °C at -30 °C, but the compressor stops at 50 °C.

    The heat pump would ask for that water on its own, so Kompromiss may still
    tell it the real -30 °C and never gives less heat than its own curve.
    """
    regulator = _regulator(
        heater_thermal_power=1e5,
        outdoor_ramp_limit=50.0,
        maximum_supply_temperature=50.0,
    )

    simulated, _, power = await _plan(regulator, TARGET, outdoor=-30.0)

    np.testing.assert_allclose(simulated, -30.0, atol=0.05)
    assert power[0] == pytest.approx((TARGET + 30.0) / 0.005, rel=0.01)


async def test_mild_weather_is_not_boosted_past_the_supply_limit():
    regulator = _regulator(
        heater_thermal_power=1e5,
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
        heater_thermal_power=1e5,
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

    _, indoor, power = await _plan(with_forecast, TARGET)
    _, _, unaware = await _plan(_regulator(), TARGET)
    state = with_forecast.get_state()
    expected = [point["temperature"] for point in state.projected_outdoor_temperature]

    # More heat is planned for the cold hours, and the plan starts ahead of it.
    assert power[12:].mean() > unaware[12:].mean() + 1000
    assert power[:12].sum() > unaware[:12].sum()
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
    simulated, _, power = await _plan(regulator, TARGET, outdoor)
    state = regulator.get_state()

    np.testing.assert_array_equal(simulated, outdoor)
    # The heat for the real temperature: some just below the target, none above.
    np.testing.assert_allclose(power, max(0.0, (TARGET - outdoor) / 0.005), atol=1)
    assert all(step["temperature"] == 0.0 for step in state.outdoor_temperature_offsets)


@pytest.mark.parametrize("indoor", [TARGET - 2, TARGET, TARGET + 2])
async def test_below_the_highest_simulated_temperature_the_plan_is_unchanged(indoor):
    regulator = _regulator(highest_simulated_temperature=19.0)
    simulated, _, power = await _plan(regulator, indoor, 18.5)

    assert np.all(simulated <= 19.0 + 1e-6)
    # Each step's heat is the heat for what it sends.
    np.testing.assert_allclose(power, np.round((TARGET - simulated) / 0.005))
    if indoor < TARGET:
        assert simulated[0] < 18.5
    if indoor > TARGET:
        assert simulated[0] == pytest.approx(19.0)


async def test_a_warm_afternoon_sends_the_real_temperature_only_while_warm():
    regulator = _regulator(highest_simulated_temperature=19.0)
    _forecast(regulator, [24.0] * 4 + [10.0] * 8)

    simulated, _, power = await _plan(regulator, TARGET, 24.0)
    expected = np.array(
        [
            point["temperature"]
            for point in regulator.get_state().projected_outdoor_temperature
        ]
    )

    warm = expected > 19.0
    assert warm[0] and not warm[-1]
    np.testing.assert_allclose(simulated[warm], expected[warm], atol=0.05)
    np.testing.assert_allclose(
        power[warm], np.maximum(0, (TARGET - expected[warm]) / 0.005), atol=10
    )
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
    lowest = regulator._lowest_per_step(  # pylint: disable=protected-access
        real, (20.0, 4.0)
    )

    highest = regulator._highest_per_step(  # pylint: disable=protected-access
        real, (20.0, 4.0), lowest
    )

    np.testing.assert_allclose(highest, [16.0, 12.0, 8.0, 4.0, 2.0, 2.0])


def test_without_a_cold_room_the_plan_may_send_up_to_the_top_of_the_range():
    regulator = _regulator()
    real = np.full(4, 2.0)
    lowest = regulator._lowest_per_step(  # pylint: disable=protected-access
        real, (2.0, 4.0)
    )

    highest = regulator._highest_per_step(  # pylint: disable=protected-access
        real, (2.0, 4.0), lowest
    )

    _, top = regulator._simulated_outdoor_bounds()  # pylint: disable=protected-access
    np.testing.assert_allclose(highest, top)
