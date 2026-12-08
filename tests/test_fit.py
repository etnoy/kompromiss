"""The thermal fit recovers a house from its history and knows when it cannot."""

from datetime import UTC, datetime

import numpy as np
import pytest

from custom_components.kompromiss.regulator.fit import (
    MINIMUM_HOURS,
    FitParameters,
    fit,
    stretches,
)
from custom_components.kompromiss.regulator.model import (
    DISTURBANCE,
    HEAT,
    OUTDOOR,
    ROOM,
    floor_heating_model,
    house_model,
)

QUARTER = 900
START = datetime(2026, 12, 1, tzinfo=UTC).timestamp()
TARGET, POWER = 21.0, 10000.0
DEFAULTS = FitParameters(
    target_temperature=TARGET,
    heater_thermal_power=POWER,
    thermal_resistance=0.005,
    thermal_capacitance=2e7,
)


def _iso(time: float) -> str:
    return datetime.fromtimestamp(time, tz=UTC).isoformat()


def house_history(  # pylint: disable=too-many-locals
    house: FitParameters,
    hours: float = 48,
    swing: float = 4.0,
    unexplained: float = 200.0,
    block: int = 16,
    seed: int = 1,
) -> list[dict]:
    """Quarter-hour rows from a house simulated minute by minute.

    The heat pump is told the outdoor temperature plus an offset that jumps
    every `block` quarters, as a price-following plan does.
    """
    rng = np.random.default_rng(seed)
    quarters = int(hours * 4)
    offsets = np.repeat(rng.uniform(-swing, swing, quarters // block + 1), block)
    if house.floor_heating:
        model = floor_heating_model(
            house.thermal_resistance,
            house.thermal_capacitance,
            house.floor_thermal_resistance,
            house.floor_thermal_capacitance,
        )
    else:
        model = house_model(house.thermal_resistance, house.thermal_capacitance)
    ad, bd = model.discretize(60.0)
    inputs = np.zeros(3)
    inputs[OUTDOOR] = 0.0
    inputs[HEAT] = TARGET / house.thermal_resistance - unexplained
    inputs[DISTURBANCE] = unexplained
    state = model.steady_state(inputs)
    rows = []
    for quarter in range(quarters):
        start = START + quarter * QUARTER
        indoor, outdoor = [], []
        told = None
        for minute in range(15):
            now = start + minute * 60
            out = 2.0 * np.sin(2 * np.pi * now / 86400)
            told = out + offsets[quarter]
            inputs[OUTDOOR] = out
            inputs[HEAT] = np.clip((TARGET - told) / house.thermal_resistance, 0, POWER)
            # Means over the quarter, as the history keeps them.
            indoor.append(state[ROOM])
            outdoor.append(out)
            state = ad @ state + bd @ inputs
        rows.append(
            {
                "start": _iso(start),
                "end": _iso(start + QUARTER),
                "indoor": float(np.mean(indoor)),
                "outdoor": float(np.mean(outdoor)),
                "told": float(np.mean(outdoor) + offsets[quarter]),
                "paused": False,
            }
        )
    return rows


def test_a_house_heavier_than_the_defaults_is_recovered():
    house = FitParameters(TARGET, POWER, 0.005, 8e7)

    result = fit(house_history(house), DEFAULTS)

    assert result["status"] == "ok"
    assert result["confidence"] == "high"
    assert result["worth_changing"]
    assert result["suggested"]["thermal_capacitance"] == pytest.approx(8e7, rel=0.1)
    assert result["suggested_error"] < 0.05
    assert result["current_error"] > 5 * result["suggested_error"]
    # The constant heat is fitted along, so the dynamics are what is judged.
    assert result["suggested_unexplained_heat"] == pytest.approx(200, abs=40)
    assert result["hours_used"] == 48


def test_floor_heating_slab_and_room_are_recovered():
    house = FitParameters(TARGET, POWER, 0.005, 8e7, True, 0.0006, 3e7)
    defaults = FitParameters(TARGET, POWER, 0.005, 2e7, True, 0.0006, 1.5e7)

    result = fit(house_history(house), defaults)

    assert result["status"] == "ok"
    assert result["suggested"]["thermal_capacitance"] == pytest.approx(8e7, rel=0.05)
    assert result["suggested"]["floor_thermal_capacitance"] == pytest.approx(
        3e7, rel=0.05
    )
    assert result["suggested"]["floor_thermal_resistance"] == 0.0006
    assert result["suggested_error"] < 0.05


def test_noisy_readings_still_point_the_right_way():
    house = FitParameters(TARGET, POWER, 0.005, 8e7)
    rows = house_history(house)
    noise = np.random.default_rng(7).normal(0, 0.05, len(rows))
    for row, error in zip(rows, noise, strict=True):
        row["indoor"] = round(row["indoor"] + error, 1)

    result = fit(rows, DEFAULTS)

    assert result["worth_changing"]
    assert result["suggested"]["thermal_capacitance"] == pytest.approx(8e7, rel=0.2)
    assert result["suggested_error"] < 0.1


def test_the_resistance_is_held_since_only_the_time_constant_shows():
    """R twice as high and C half as large replay the same temperatures."""
    house = FitParameters(TARGET, POWER, 0.01, 4e7)

    result = fit(house_history(house), DEFAULTS)

    assert result["suggested"]["thermal_resistance"] == 0.005
    assert result["suggested"]["thermal_capacitance"] == pytest.approx(8e7, rel=0.1)
    assert result["suggested_error"] < 0.05
    # Half the resistance needs twice the heat for the same degrees.
    assert result["suggested_unexplained_heat"] == pytest.approx(400, abs=60)


def test_settings_that_fit_are_not_worth_changing():
    result = fit(house_history(DEFAULTS), DEFAULTS)

    assert result["status"] == "ok"
    assert result["suggested"]["thermal_capacitance"] == pytest.approx(2e7, rel=0.1)
    assert not result["worth_changing"]


def test_too_little_history_is_not_enough():
    result = fit(house_history(DEFAULTS, hours=MINIMUM_HOURS - 1), DEFAULTS)

    assert result["status"] == "not_enough_data"
    assert result["reason"] == "too_little_data"
    assert result["suggested"] is None
    # The current settings are still scored.
    assert result["current_error"] is not None


def test_a_plan_that_follows_the_weather_is_not_enough():
    result = fit(house_history(DEFAULTS, swing=0.5), DEFAULTS)

    assert result["status"] == "not_enough_data"
    assert result["reason"] == "too_little_variation"


def test_no_history_is_not_enough():
    result = fit([], DEFAULTS)

    assert result["status"] == "not_enough_data"
    assert result["hours_used"] == 0
    assert result["current_error"] is None


def test_paused_and_missing_quarters_are_left_out():
    house = FitParameters(TARGET, POWER, 0.005, 8e7)
    rows = house_history(house)
    # While paused the heat pump heats on its own curve, not what was told.
    for row in rows[40:60]:
        row["paused"] = True
        row["indoor"] += 3.0
    rows[100]["indoor"] = None
    del rows[120]

    result = fit(rows, DEFAULTS)

    assert result["stretches"] == 4
    assert result["hours_used"] == pytest.approx((192 - 20 - 1 - 1) / 4)
    assert result["suggested"]["thermal_capacitance"] == pytest.approx(8e7, rel=0.1)
    assert result["suggested_error"] < 0.05


def test_short_runs_and_partial_quarters_are_dropped():
    rows = house_history(DEFAULTS, hours=3)
    rows[3]["paused"] = True
    rows[-1]["end"] = _iso(START + len(rows) * QUARTER - 300)

    runs = stretches(rows)

    # Three quarters before the pause are too few; the last is cut short.
    assert [len(run.indoor) for run in runs] == [len(rows) - 5]
