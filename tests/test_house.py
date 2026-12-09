"""The house model: two temperatures, four rates and no watts."""

import numpy as np
import pytest

from custom_components.kompromiss.regulator.house import (
    EMITTER,
    ROOM,
    HouseModel,
    HouseParameters,
    log_distance,
    prior,
)

RADIATORS = prior(False)
FLOOR = prior(True)


@pytest.mark.parametrize("parameters", [RADIATORS, FLOOR])
def test_the_room_settles_between_outdoors_and_supply(parameters):
    model = HouseModel(parameters)

    room, emitter = model.steady_state(40.0, 0.0, 0.0)

    assert 0.0 < room < emitter < 40.0
    assert room == pytest.approx(model.supply_gain() * 40.0)


def test_a_disturbance_warms_the_room_by_its_gain():
    model = HouseModel(RADIATORS)

    still = model.steady_state(35.0, -5.0, 0.0)
    sunny = model.steady_state(35.0, -5.0, 0.1)

    assert sunny[ROOM] - still[ROOM] == pytest.approx(0.1 * model.disturbance_gain())


def test_a_floor_is_slower_than_radiators():
    radiator_fast, radiator_slow = HouseModel(RADIATORS).time_constants()
    floor_fast, floor_slow = HouseModel(FLOOR).time_constants()

    assert radiator_fast < 1.0 < floor_fast
    assert radiator_slow > 10.0 and floor_slow > 10.0


def test_one_step_matches_many_small_ones():
    model = HouseModel(FLOOR)
    state = np.array([20.0, 25.0])
    inputs = np.array([45.0, -3.0, 0.05])

    ad, bd = model.discretize(1.0)
    once = ad @ state + bd @ inputs
    small_ad, small_bd = model.discretize(1.0 / 60)
    many = state
    for _ in range(60):
        many = small_ad @ many + small_bd @ inputs

    np.testing.assert_allclose(once, many, atol=1e-9)
    assert once[EMITTER] > state[EMITTER]


def test_parameters_round_trip_and_stay_positive():
    parameters = HouseParameters.from_array(np.array([0.0, 1.0, 100.0, 0.05]))

    assert parameters.water > 0
    assert parameters.room_emitter <= 20.0
    assert HouseParameters.from_dict(parameters.as_dict()) == parameters


def test_distance_counts_in_prior_spreads():
    doubled = HouseParameters.from_array(RADIATORS.as_array() * np.array([2, 1, 1, 1]))

    assert log_distance(RADIATORS, RADIATORS) == 0.0
    assert log_distance(RADIATORS, doubled) == pytest.approx(np.log(2) / 0.7)


def test_no_heat_flows_from_water_colder_than_the_emitter():
    model = HouseModel(RADIATORS)

    assert model.flow(30.0, 35.0) == 0.0
    assert model.flow(40.0, 35.0) == pytest.approx(RADIATORS.water * 5.0)
