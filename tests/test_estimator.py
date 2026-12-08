"""Unexplained heat is learned, so a wrong model does not leave the house off target."""

import numpy as np
import pytest

from custom_components.kompromiss.regulator.estimator import (
    DisturbanceEstimator,
    HeatSource,
)
from custom_components.kompromiss.regulator.model import (
    floor_heating_model,
    house_model,
)
from custom_components.kompromiss.regulator.mpc import MPCRegulator
from custom_components.kompromiss.state import ControllerState

R, C = 0.005, 2.0e7
OUTDOOR = -5.0
TARGET = 21.0
LIMIT = 10000.0


def _run_estimator(
    true_unexplained, source=HeatSource.SENT, hours=24, measured=None, delivered=None
):
    """A house the model describes exactly, apart from some unexplained heat."""
    model = house_model(R, C)
    estimator = DisturbanceEstimator()
    estimator.limit = LIMIT
    heat_sent, heat_real = 4000.0, 2000.0
    if delivered is None:
        delivered = heat_real if source is HeatSource.REAL else heat_sent
    state = np.array([20.0])
    ad, bd = model.discretize(900.0)
    for step in range(hours * 4):
        estimator.update(
            step * 900.0, model, float(state[0]), OUTDOOR, source, measured=measured
        )
        estimator.hold(heat_sent, heat_real)
        state = ad @ state + bd @ np.array([delivered, OUTDOOR, true_unexplained])
    return estimator


@pytest.mark.parametrize("unexplained", [-1300.0, 0.0, 800.0])
def test_learns_unexplained_heat(unexplained):
    estimator = _run_estimator(unexplained)

    assert estimator.disturbance == pytest.approx(unexplained, abs=25)
    assert estimator.learned


def test_uses_the_heat_for_the_real_outdoor_temperature_when_not_connected():
    estimator = _run_estimator(300.0, source=HeatSource.REAL)

    assert estimator.disturbance == pytest.approx(300.0, abs=25)


def test_does_not_learn_while_the_heat_pump_follows_neither():
    """Hot water or a defrost is not a house model error."""
    estimator = _run_estimator(800.0, source=HeatSource.UNKNOWN)

    assert estimator.disturbance == 0.0
    assert not estimator.learned
    assert estimator.residual is not None
    # The last window closed is the last whole hour.
    start, end = estimator.window
    assert end - start == pytest.approx(3600.0)


def test_uses_the_measured_heat_when_the_heat_pump_falls_short():
    """At its limit the heat pump gives less than the heat for what was sent."""
    estimator = _run_estimator(
        300.0, source=HeatSource.MEASURED, measured=3200.0, delivered=3200.0
    )

    assert estimator.disturbance == pytest.approx(300.0, abs=25)
    assert estimator.learned


def test_without_a_measured_heat_it_does_not_learn():
    estimator = _run_estimator(300.0, source=HeatSource.MEASURED, delivered=3200.0)

    assert estimator.disturbance == 0.0
    assert not estimator.learned


def test_restarts_after_a_long_gap_instead_of_learning_from_it():
    model = house_model(R, C)
    estimator = DisturbanceEstimator()
    estimator.limit = LIMIT
    estimator.update(0.0, model, 21.0, OUTDOOR, HeatSource.SENT)
    estimator.hold(5200.0, 5200.0)
    # Twelve hours later the house is much colder, but nothing is known about
    # what happened in between.
    estimator.update(12 * 3600.0, model, 17.0, OUTDOOR, HeatSource.SENT)

    assert estimator.disturbance == 0.0
    assert estimator.residual is None


def test_keeps_what_it_learned_for_the_same_model():
    saved = _run_estimator(800.0).saved()
    estimator = DisturbanceEstimator()
    estimator.restore(saved)

    estimator.update(0.0, house_model(R, C), 21.0, OUTDOOR, HeatSource.SENT)

    assert estimator.disturbance == saved["disturbance"]


def test_drops_what_it_learned_with_another_model():
    estimator = DisturbanceEstimator()
    estimator.restore(_run_estimator(800.0).saved())

    estimator.update(0.0, house_model(0.004, C), 21.0, OUTDOOR, HeatSource.SENT)

    assert estimator.disturbance == 0.0


def test_floor_slab_starts_in_balance_with_todays_heat_loss():
    model = floor_heating_model(R, C, 0.0006, 1.5e7)
    state = DisturbanceEstimator().update(0.0, model, 21.0, OUTDOOR, HeatSource.SENT)

    heat_loss = (21.0 - OUTDOOR) / R
    assert state[0] == 21.0
    assert state[1] == pytest.approx(21.0 + 0.0006 * heat_loss)


async def _closed_loop(plant, options, learn, hours=36, indoor=None, sun=0.0):
    """Plan, give the house the first step, move the clock, repeat."""
    clock = [0.0]
    regulator = MPCRegulator(clock=lambda: clock[0])
    regulator.update_parameters_from_options(
        {"prediction_horizon": 16, "time_step": 1800.0} | options
    )
    if not learn:
        regulator._estimator = DisturbanceEstimator(gain=0.0)  # pylint: disable=protected-access
    state = ControllerState()
    state.actual_outdoor_temperature = OUTDOOR
    # Start in balance at the target: the real house's resistance is how far
    # one watt of heat lifts the room above the outdoor temperature.
    plant_resistance = plant.steady_state(np.array([1.0, 0.0, 0.0]))[0]
    balance = (TARGET - OUTDOOR) / plant_resistance - sun
    house = plant.steady_state(np.array([balance, OUTDOOR, sun]))
    if indoor is not None:
        house[:] = indoor
    for _ in range(hours * 2):
        state.indoor_temperature = float(house[0])
        state.supply_status = "following"
        regulator.set_state(state)
        await regulator.async_regulate()
        state = regulator.get_state()
        sent = state.simulated_outdoor_temperatures[0]["temperature"]
        regulator.set_told((clock[0], sent))
        heat = regulator._clamped_heat(sent)  # pylint: disable=protected-access
        ad, bd = plant.discretize(1800.0)
        house = ad @ house + bd @ np.array([heat, OUTDOOR, sun])
        clock[0] += 1800.0
    return float(house[0]), regulator


@pytest.mark.parametrize("learn", [False, True])
async def test_offset_from_a_wrong_model_is_removed(learn):
    """The house loses heat 25 % faster than the model says."""
    leaky = house_model(0.004, C)

    indoor, regulator = await _closed_loop(leaky, {}, learn)

    if learn:
        assert indoor == pytest.approx(TARGET, abs=0.1)
        # 26 K across 250 W/K instead of 200 W/K: 1300 W more loss.
        assert regulator.get_state().unexplained_heat == pytest.approx(-1300, rel=0.1)
    else:
        assert indoor < TARGET - 0.5


async def test_sun_is_learned_and_heating_eases_off():
    indoor, regulator = await _closed_loop(house_model(R, C), {}, True, sun=800.0)

    assert indoor == pytest.approx(TARGET, abs=0.1)
    assert regulator.get_state().unexplained_heat == pytest.approx(800, rel=0.1)


async def test_floor_heating_warms_a_cold_house_without_ringing():
    plant = floor_heating_model(R, C, 0.0006, 1.5e7)

    indoor, regulator = await _closed_loop(
        plant, {"floor_heating": True}, True, indoor=19.0
    )

    assert indoor == pytest.approx(TARGET, abs=0.2)
    floor = regulator.get_state().projected_floor_temperature
    assert floor is not None
    assert floor[0]["temperature"] > indoor


async def test_summer_heat_that_is_never_delivered_is_not_learned():
    """Above the highest simulated temperature the heat pump gives no heat.

    Sending the capped value would make the model expect the heat for it,
    and the estimator would learn the missing heat as a heat loss.
    """
    summer = 25.0
    clock = [0.0]
    regulator = MPCRegulator(clock=lambda: clock[0])
    regulator.update_parameters_from_options(
        {
            "prediction_horizon": 16,
            "time_step": 1800.0,
            "target_temperature": TARGET,
            "highest_simulated_temperature": 19.0,
        }
    )
    state = ControllerState()
    state.actual_outdoor_temperature = summer
    plant = house_model(R, C)
    ad, bd = plant.discretize(1800.0)
    # In balance with the summer air and no heating.
    house = np.array([summer])
    for _ in range(12 * 2):
        state.indoor_temperature = float(house[0])
        state.supply_status = "following"
        regulator.set_state(state)
        await regulator.async_regulate()
        state = regulator.get_state()
        assert state.simulated_outdoor_temperatures[0]["temperature"] == summer
        house = ad @ house + bd @ np.array([0.0, summer, 0.0])
        clock[0] += 1800.0

    assert regulator.get_state().model_learning
    assert regulator.get_state().unexplained_heat == pytest.approx(0.0, abs=1)


async def _short_of_the_curve(supply_status, delivered_for, sun=0.0, hours=24):
    """A heat pump that falls short of what it is told, as its supply shows.

    `delivered_for` turns what the heat pump was told into the outdoor
    temperature whose heat it really gave, which the supply water shows.
    """
    clock = [0.0]
    regulator = MPCRegulator(clock=lambda: clock[0])
    regulator.update_parameters_from_options(
        {"prediction_horizon": 16, "time_step": 1800.0}
    )
    state = ControllerState()
    state.actual_outdoor_temperature = OUTDOOR
    plant = house_model(R, C)
    ad, bd = plant.discretize(1800.0)
    house = plant.steady_state(np.array([(TARGET - OUTDOOR) / R - sun, OUTDOOR, sun]))
    learned = []
    for _ in range(hours * 2):
        state.indoor_temperature = float(house[0])
        state.supply_status = supply_status
        regulator.set_state(state)
        await regulator.async_regulate()
        state = regulator.get_state()
        learned.append(state.model_learning)
        told = state.simulated_outdoor_temperatures[0]["temperature"]
        delivered = delivered_for(told)
        heat = regulator._clamped_heat(told if delivered is None else delivered)  # pylint: disable=protected-access
        house = ad @ house + bd @ np.array([heat, OUTDOOR, sun])
        state.delivered_outdoor_temperature = delivered
        clock[0] += 1800.0
    return regulator, learned


async def test_hours_short_of_the_heat_curve_are_learned_from_the_measured_supply():
    """The supply runs 3 °C under the heat curve; slope -0.7 makes that 4.3 °C."""
    regulator, learned = await _short_of_the_curve(
        "colder", lambda told: told + 3.0 / 0.7, sun=500.0
    )

    assert all(learned[2:])
    # The shortfall is not mistaken for heat the house loses.
    assert regulator.get_state().unexplained_heat == pytest.approx(500.0, rel=0.1)


async def test_hours_with_hot_water_are_still_not_learned_from():
    """Far from the heat curve the supply monitor gives no measured heat."""
    regulator, learned = await _short_of_the_curve("colder", lambda _told: None)

    assert not any(learned)
    assert regulator.get_state().unexplained_heat == 0.0
