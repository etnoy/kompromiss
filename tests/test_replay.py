from datetime import UTC, datetime

import numpy as np
import pytest

from custom_components.kompromiss.regulator.daily import DailyPattern
from custom_components.kompromiss.regulator.house import HouseParameters
from scripts import replay
from tests.simulated_house import HeatPump, SimulatedHouse, run

HOUSE = HouseParameters(
    water=1.0, emitter_room=0.9, room_emitter=0.1, room_outdoor=0.02
)
COOL_NIGHTS = DailyPattern((-0.16, 0.0, 0.0, 0.0, 0.0, 0.0))
MONDAY = datetime(2026, 1, 5, tzinfo=UTC)


class PatternedHouse(SimulatedHouse):
    def disturbance(self) -> float:
        return float(COOL_NIGHTS.at_hours(np.array([self.hours % 24]))[0])


def _diagnostics(days, water="supply", fitted=None):
    house = PatternedHouse(HOUSE, pump=HeatPump(response=60.0), seed=1)
    house.settle(1.0, 24)
    house.hours = 0.0
    steps = np.random.default_rng(1).choice([-3.0, 0.0, 3.0], size=days * 4 + 1)
    rows = run(
        house, lambda at: 1.0 + at.room - 21.0 + steps[int(at.hours // 6)], days * 96
    )
    columns = {
        name: [row.get(name) for row in rows] for name in ("indoor", "outdoor", "told")
    }
    return {
        "data": {
            "system": {"time_zone": "Asia/Tokyo"},
            "settings": [
                {"key": "heat_curve_slope", "value": -1.0},
                {"key": "heat_curve_intercept", "value": 45.0},
            ],
            "panel": {"supply": {"input": water}},
            "learning": {
                "fitted": fitted is not None,
                "parameters": (fitted or HOUSE).as_dict(),
            },
            "history": {
                "columns": columns
                | {
                    "start": MONDAY.isoformat(),
                    "step": 900,
                    "paused": [False] * len(rows),
                    water: [row["supply"] for row in rows],
                }
            },
        }
    }


@pytest.mark.parametrize("water", ["supply", "return"])
def test_it_reads_the_supply_curve_from_the_water_sensor_there_is(water):
    curve = replay.replay(_diagnostics(1, water))["supply_curve"]

    assert curve["source"] == "measured"
    assert curve["slope"] == pytest.approx(-0.7, abs=0.05)


def test_it_finds_the_daily_pattern_from_the_rates_in_use(monkeypatch):
    starts = []

    def identify(*args, start):
        starts.append(start)
        return identified(*args, start=start)

    identified = replay.identify
    monkeypatch.setattr(replay, "identify", identify)

    result = replay.replay(_diagnostics(10, fitted=HOUSE))

    assert starts == [HOUSE]
    assert result["daily"]["used"]
    by_hour = result["daily"]["searched_by_hour"]
    assert by_hour[9] < -0.05 < 0.05 < by_hour[21]
    left_out = result["daily"]["left_out"]
    assert [entry["mean_abs"] for entry in result["skill"]] == [
        entry["mean_abs"] for entry in left_out
    ]
    assert "daily       used" in replay.report(result)
