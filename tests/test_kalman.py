"""The filter tracks room, emitter and the warming the model does not see."""

import numpy as np
import pytest

from custom_components.kompromiss.regulator.house import HouseModel, prior
from custom_components.kompromiss.regulator.kalman import HouseFilter
from tests.simulated_house import HeatPump, SimulatedHouse

MODEL = HouseModel(prior(True))


def _follow(house, house_filter, quarters, told=0.0, trusted=True):
    for _ in range(quarters):
        supply = 0.0
        for _minute in range(15):
            house.step(told)
            supply += house.measured_supply() / 15
        house_filter.predict(MODEL, 0.25, supply, house.outdoor(), trusted=trusted)
        house_filter.update(house.reading())


def _house(**values):
    return SimulatedHouse(
        prior(True), pump=HeatPump(response=60.0), outdoor_swing=0.0, **values
    )


def test_a_start_in_balance_assumes_the_house_holds_its_temperature():
    house_filter = HouseFilter()

    house_filter.start(MODEL, 21.0, 30.0, outdoor=0.0)
    before = house_filter.room
    house_filter.predict(MODEL, 1.0, 30.0, 0.0)

    assert house_filter.room == pytest.approx(before, abs=1e-6)


def test_it_learns_a_steady_warming_it_was_not_told_about():
    house = _house(extra=0.2)
    house.settle(0.0, 96)
    house_filter = HouseFilter()
    house_filter.start(MODEL, house.reading(), house.measured_supply())

    _follow(house, house_filter, 4 * 48)

    assert house_filter.disturbance == pytest.approx(0.2, abs=0.05)
    assert house_filter.room == pytest.approx(house.room, abs=0.1)
    assert house_filter.emitter == pytest.approx(house.emitter, abs=1.0)


def test_untrusted_supply_lets_the_readings_count_for_more():
    trusting, doubting = HouseFilter(), HouseFilter()
    for house_filter in (trusting, doubting):
        house_filter.start(MODEL, 21.0, 30.0, outdoor=0.0)

    trusting.predict(MODEL, 0.25, 30.0, 0.0, trusted=True)
    doubting.predict(MODEL, 0.25, 30.0, 0.0, trusted=False)

    assert doubting.spread()[1] > trusting.spread()[1]


def _follow_hot_water(house, house_filter, model, quarters, as_heat=False):
    """Like _follow, but the minutes of hot water are told apart, as the
    supply monitor does, unless `as_heat`: then their 55 °C counts as supply.

    Returns the disturbance after each quarter.
    """
    disturbances = []
    for _ in range(quarters):
        heating, hot = [], 0
        for _minute in range(15):
            house.step(0.0)
            if house.hot_water():
                hot += 1
            else:
                heating.append(house.measured_supply())
        if as_heat:
            supply = (sum(heating) + hot * house.pump.maximum_supply) / 15
            share = 0.0
        else:
            supply = sum(heating) / len(heating) if heating else 0.0
            share = hot / 15
        house_filter.predict(
            model,
            0.25,
            supply,
            house.outdoor(),
            trusted=hot == 0,
            hot_water=share,
        )
        house_filter.update(house.reading())
        disturbances.append(house_filter.disturbance)
    return disturbances


def test_hot_water_is_heat_the_radiators_missed_not_heat_lost_for_good():
    """Half an hour of hot water every eight hours leaves the radiators cold.
    Told when, the filter expects the dips and learns no extra heat loss;
    with the hot water taken as supply it would."""
    radiators = HouseModel(prior(False))
    estimates = {}
    for as_heat in (False, True):
        house = SimulatedHouse(
            prior(False),
            pump=HeatPump(response=60.0, capacity=1e3, hot_water_every=8.0),
            outdoor_swing=0.0,
        )
        house.settle(0.0, 96)
        house_filter = HouseFilter()
        house_filter.start(
            radiators, house.reading(), house.measured_supply(), house.outdoor()
        )
        disturbances = _follow_hot_water(
            house, house_filter, radiators, 4 * 96, as_heat
        )
        # The first day settles.
        estimates[as_heat] = (np.mean(disturbances[96:]), house_filter, house)

    disturbance, house_filter, house = estimates[False]
    assert disturbance == pytest.approx(0.0, abs=0.01)
    assert house_filter.emitter == pytest.approx(house.emitter, abs=0.5)
    assert estimates[True][0] < -0.03


def test_hot_water_time_gives_the_emitter_no_water():
    house_filter, idle = HouseFilter(), HouseFilter()
    for each in (house_filter, idle):
        each.start(MODEL, 21.0, 30.0, outdoor=0.0)

    # 55 °C from a sensor before the diverter valve warms nothing.
    house_filter.predict(MODEL, 0.5, 55.0, 0.0, hot_water=1.0)
    idle.predict(MODEL, 0.5, 0.0, 0.0)

    assert house_filter.emitter < 30.0
    assert house_filter.emitter < idle.emitter


def test_saved_and_restored_it_carries_on_where_it_was():
    house_filter = HouseFilter()
    house_filter.start(MODEL, 21.0, 30.0, outdoor=0.0)
    house_filter.update(21.3)

    restored = HouseFilter()
    restored.restore(house_filter.saved())

    np.testing.assert_allclose(restored.mean, house_filter.mean)
    np.testing.assert_allclose(restored.covariance, house_filter.covariance)


def test_it_takes_the_emitter_and_disturbance_of_a_longer_run():
    house_filter = HouseFilter()
    house_filter.start(MODEL, 21.0, 30.0, -2.0)

    house_filter.adopt(23.5, -0.1)

    assert house_filter.room == 21.0
    assert house_filter.emitter == 23.5
    assert house_filter.disturbance == -0.1
    # A run without an estimate leaves it as it was.
    house_filter.adopt(None, None)
    assert house_filter.emitter == 23.5
