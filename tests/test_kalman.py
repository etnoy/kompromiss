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
