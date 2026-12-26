import json
import math

import numpy as np
import pytest

from custom_components.kompromiss.models import Delivery, PlanInputs
from custom_components.kompromiss.regulator.daily import DailyPattern
from custom_components.kompromiss.regulator.house import (
    EMITTER,
    ROOM,
    HouseParameters,
    prior,
)
from custom_components.kompromiss.regulator.learned import FILTER_RESTART, LearnedHouse
from custom_components.kompromiss.regulator.settings import MPCSettings

SETTINGS = MPCSettings()
QUARTER = 900.0
START_SPREAD = [0.1, 3.0, 0.1]
ONE_QUARTER = 1 - math.exp(-0.25 / 3)
MEASURED_CURVE = {"slope": -0.5, "intercept": 39.0, "source": "measured"}


def _observe(house, now, *, outdoor=0.0, indoor=21.0, **delivery):
    inputs = PlanInputs(outdoor=outdoor, indoor=indoor, delivery=Delivery(**delivery))
    house.observe(now, inputs, SETTINGS)


def _after_a_quarter(*, correction=0.0, outdoor=0.0, **delivery):
    house = LearnedHouse()
    house.curve_correction = correction
    _observe(house, 0.0, outdoor=outdoor)
    _observe(house, QUARTER, outdoor=outdoor, **delivery)
    return house


def test_a_newly_fitted_curve_is_used_without_the_old_correction():
    house = LearnedHouse()
    house.curve_correction = 4.0

    house.apply_fit({"supply_curve": MEASURED_CURVE})

    assert house.curve(SETTINGS).intercept == 39.0


def test_another_water_sensor_drops_the_correction():
    house = LearnedHouse()
    house.use_water_sensor("sensor.return")
    house.curve_correction = 4.0

    house.use_water_sensor("sensor.return")
    assert house.curve_correction == 4.0

    house.use_water_sensor("sensor.supply")
    assert house.curve_correction == 0.0


def test_the_live_filter_heats_with_the_setpoint_of_the_heat_pump():
    colder, by_the_curve, warmer = (
        _after_a_quarter(setpoint=setpoint).filter.emitter
        for setpoint in (25.0, None, 45.0)
    )

    assert colder < by_the_curve - 1.0
    assert warmer > by_the_curve + 1.0


@pytest.mark.parametrize(
    ("gap", "restarts"),
    [(FILTER_RESTART, False), (FILTER_RESTART + 1.0, True), (-1.0, True)],
)
def test_the_live_filter_starts_again_after_a_long_gap_or_a_clock_set_back(
    gap, restarts
):
    house = _after_a_quarter()
    assert house.filter.spread() != pytest.approx(START_SPREAD)

    _observe(house, QUARTER + gap, indoor=17.0)

    assert (house.filter.spread() == pytest.approx(START_SPREAD)) is restarts
    assert (house.filter.room == 17.0) is restarts


@pytest.mark.parametrize("supply", [45.0, 25.0])
def test_a_quarter_moves_the_curve_a_little_towards_the_supply(supply):
    house = _after_a_quarter(supply=supply)

    assert house.curve_correction == pytest.approx((supply - 35.0) * ONE_QUARTER)


@pytest.mark.parametrize(
    "delivery",
    [
        {"supply": 45.0, "trusted": False},
        {"supply": 45.0, "addon": 1.0},
        {"supply": SETTINGS.maximum_supply_temperature - 1.0},
        {"supply": 23.5, "outdoor": 18.0},
    ],
    ids=["hot water", "add-on", "warmest supply", "idle in mild weather"],
)
def test_supply_that_does_not_show_the_curve_leaves_it_alone(delivery):
    assert _after_a_quarter(**delivery).curve_correction == 0.0


@pytest.mark.parametrize(
    "delivery",
    [
        {"supply": SETTINGS.maximum_supply_temperature - 1.1},
        {"supply": 24.5, "outdoor": 18.0},
    ],
    ids=["below the warmest supply", "heating in mild weather"],
)
def test_supply_just_inside_the_limits_corrects_the_curve(delivery):
    assert _after_a_quarter(**delivery).curve_correction > 0.0


@pytest.mark.parametrize(
    ("limit", "outdoor", "supply"), [(15.0, 10.0, 53.0), (-15.0, -15.0, 20.0)]
)
def test_the_curve_is_corrected_by_at_most_fifteen_degrees(limit, outdoor, supply):
    house = _after_a_quarter(correction=limit * 0.99, outdoor=outdoor, supply=supply)

    assert house.curve_correction == limit


def test_the_live_filter_leaves_the_daily_pattern_out_of_the_disturbance():
    house = LearnedHouse()
    house.daily = DailyPattern((0.3, 0.0, 0.0, 0.0, 0.0, 0.0))
    model = house.model()
    state = model.steady_state(35.0, 0.0, house.daily.at(0.0, house.zone))
    transition, inputs = model.discretize(0.25)
    _observe(house, 0.0, indoor=state[ROOM])

    for quarter in range(1, 25):
        gained = house.daily.at((quarter - 0.5) * QUARTER, house.zone)
        state = transition @ state + inputs @ np.array([35.0, 0.0, gained])
        _observe(house, quarter * QUARTER, indoor=state[ROOM])

    assert house.filter.disturbance == pytest.approx(0.0, abs=1e-6)
    assert house.filter.emitter == pytest.approx(state[EMITTER], abs=1e-6)


def test_everything_learned_is_kept_over_a_restart():
    house = _after_a_quarter(supply=45.0, hot_water=0.5)
    fitted = HouseParameters(
        water=2.5, emitter_room=1.0, room_emitter=0.05, room_outdoor=0.04
    )
    house.apply_fit(
        {
            "status": "ok",
            "heating": "radiators",
            "confidence": "medium",
            "chosen": "refined",
            "parameters": fitted.as_dict(),
            "skill": [{"lead": 6, "count": 10, "mean_abs": 0.1}],
            "prior_skill": [{"lead": 6, "count": 10, "mean_abs": 0.2}],
            "supply_curve": MEASURED_CURVE,
        }
    )
    house.curve_correction = 1.5
    saved = json.loads(json.dumps(house.saved()))

    restored = LearnedHouse()
    restored.restore(saved)

    assert house.parameters == fitted != prior("radiators")
    assert restored.saved() == house.saved()
    assert restored.curve_correction == 1.5
    assert restored.filtered_at == QUARTER
    assert restored.filter.saved() == house.filter.saved() is not None
    assert restored.fit == house.fit is not None
