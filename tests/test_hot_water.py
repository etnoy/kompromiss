"""Hot water: the heat the emitter misses, and how often the plan expects it."""

import math
from dataclasses import replace

import numpy as np
import pytest

from custom_components.kompromiss.regulator.hot_water import HotWater, hot_water_rate
from custom_components.kompromiss.regulator.house import ROOM, HouseModel, prior
from tests.simulated_house import HeatPump, SimulatedHouse

RADIATORS = prior(False)
FLOOR = prior(True)


def test_without_hot_water_the_water_warms_at_its_own_rate():
    assert hot_water_rate(RADIATORS, 0.0, 0.5) == RADIATORS.water
    assert hot_water_rate(RADIATORS, 1e-9, 0.5) == pytest.approx(RADIATORS.water)


@pytest.mark.parametrize("parameters", [RADIATORS, FLOOR])
@pytest.mark.parametrize(("every", "length"), [(8.0, 0.5), (4.0, 0.5), (16.0, 1.0)])
def test_hot_water_costs_the_room_what_its_rate_says(parameters, every, length):
    """A heat pump that makes hot water `length` hours of every `every`: the
    room's mean over a cycle is where the model with the rate settles."""
    pump = HeatPump(
        response=60.0, capacity=1e3, hot_water_every=every, hot_water_for=length
    )
    house = SimulatedHouse(parameters, pump=pump, outdoor_mean=-2.0, outdoor_swing=0)
    house.settle(-2.0, 240)
    rooms = []
    for _minute in range(int(every * 60)):
        house.step(-2.0)
        rooms.append(house.room)
    supply = pump.setpoint(-2.0)
    without = HouseModel(parameters).steady_state(supply, -2.0, 0.0)[ROOM]
    rate = hot_water_rate(parameters, length / every, length)
    with_rate = HouseModel(replace(parameters, water=rate))

    expected = without - with_rate.steady_state(supply, -2.0, 0.0)[ROOM]
    assert without - np.mean(rooms) == pytest.approx(expected, rel=0.1)


def test_radiators_lose_more_to_hot_water_than_its_share_of_the_time():
    """They cool for the whole run and take a while to warm again."""
    share = 0.5 / 8

    assert hot_water_rate(RADIATORS, share, 0.5) < RADIATORS.water * (1 - share) - 0.05
    # A slab hardly moves in half an hour.
    assert hot_water_rate(FLOOR, share, 0.5) == pytest.approx(
        FLOOR.water * (1 - share), rel=0.01
    )


def test_the_share_and_length_of_runs_are_learned():
    hot_water = HotWater()

    # An hour of hot water in quarters, then a quarter without.
    for share in (1.0, 1.0, 1.0, 1.0, 0.0):
        hot_water.learn(0.25, share)

    weight = math.exp(-0.25 / 24)
    assert hot_water.share == pytest.approx((1 - weight**4) * weight)
    # A quarter of the way from the half hour assumed to the hour seen.
    assert hot_water.run_hours == pytest.approx(0.625)


def test_without_hot_water_the_plan_expects_the_house_as_it_is():
    assert HotWater().expected(RADIATORS) is RADIATORS


def test_the_plan_expects_less_heat_from_the_water_with_hot_water():
    hot_water = HotWater()
    hot_water.restore({"share": 0.5 / 8, "run_hours": 0.5})

    expected = hot_water.expected(RADIATORS)

    assert expected.water == pytest.approx(hot_water_rate(RADIATORS, 0.5 / 8, 0.5))
    assert expected.room_outdoor == RADIATORS.room_outdoor


def test_saved_and_restored_it_carries_on():
    hot_water = HotWater()
    for share in (0.5, 1.0, 0.0):
        hot_water.learn(0.25, share)

    restored = HotWater()
    restored.restore(hot_water.saved())

    assert restored.describe() == pytest.approx(hot_water.describe())
    restored.restore(None)
    assert restored.describe() == {"share": 0.0, "run_hours": 0.5}
