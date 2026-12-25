from __future__ import annotations

from collections.abc import Sequence
from dataclasses import dataclass
from typing import TYPE_CHECKING, Any, Final

import numpy as np

if TYPE_CHECKING:
    from .identify import SupplyCurve

QUARTER_HOURS: Final = 0.25
STOPPED_HOURS: Final = 3.0
MINIMUM_POWER_ROWS: Final = 96
IDLE_SHARE: Final = 0.1
RESTING_SHARE: Final = 0.5
ABOVE_ROOM: Final = 5.0
COLDER: Final = 3.0
RETURN_ABOVE_SUPPLY: Final = 5.0
MOSTLY_HOT_WATER: Final = 0.5
MILD: Final = 10.0
HELD_BACK: Final = 2.0


@dataclass(frozen=True)
class Stop:
    first: int
    end: int
    hours: float
    told: float
    outdoor: float | None

    @property
    def told_mild(self) -> bool:
        return (
            self.outdoor is not None
            and self.told >= MILD
            and self.told - self.outdoor >= HELD_BACK
        )


@dataclass(frozen=True)
class _Levels:
    idle: float | None = None
    resting: float | None = None

    @classmethod
    def of(cls, rows: Sequence[dict[str, Any]]) -> _Levels:
        powers = np.array(
            [float(row["power"]) for row in rows if row.get("power") is not None]
        )
        if len(powers) < MINIMUM_POWER_ROWS:
            return cls()
        idle = IDLE_SHARE * float(np.percentile(powers, 90))
        still = powers[powers <= idle]
        return cls(idle, float(np.median(still)) if len(still) else None)


def _idle(row: dict[str, Any], levels: _Levels) -> bool:
    if row.get("addon"):
        return False
    signs = []
    if row.get("power") is not None and levels.idle is not None:
        signs.append(row["power"] <= levels.idle)
    if row.get("compressor") is not None:
        signs.append(row["compressor"] <= 0)
    return bool(signs) and all(signs)


def _makes_hot_water(row: dict[str, Any]) -> bool:
    if (row.get("hot_water") or 0.0) >= MOSTLY_HOT_WATER:
        return True
    supply, back = row.get("supply"), row.get("return")
    if supply is None or back is None:
        return False
    return back > supply + RETURN_ABOVE_SUPPLY


def _ignores_the_curve(
    row: dict[str, Any], curve: SupplyCurve, levels: _Levels
) -> bool:
    told, indoor = row.get("told"), row.get("indoor")
    if told is None or indoor is None:
        return False
    asked = float(curve(float(told)))
    if asked < indoor + ABOVE_ROOM:
        return False
    supply, power = row.get("supply"), row.get("power")
    if supply is not None and supply < asked - COLDER:
        return True
    return (
        power is not None
        and levels.resting is not None
        and power < RESTING_SHARE * levels.resting
    )


def find_stops(rows: Sequence[dict[str, Any]], curve: SupplyCurve) -> list[Stop]:
    if curve.source == "settings":
        return []
    levels = _Levels.of(rows)
    found: list[Stop] = []
    first: int | None = None
    quarters = 0

    def close(end: int) -> None:
        hours = quarters * QUARTER_HOURS
        if first is not None and hours >= STOPPED_HOURS:
            row = rows[first]
            found.append(Stop(first, end, hours, row["told"], row.get("outdoor")))

    for index, row in enumerate(rows):
        idle = _idle(row, levels)
        if not idle and not _makes_hot_water(row):
            close(index)
            first, quarters = None, 0
        elif idle and _ignores_the_curve(row, curve, levels):
            first = index if first is None else first
            quarters += 1
    close(len(rows))
    return found


def without_stops(
    rows: Sequence[dict[str, Any]], stops: Sequence[Stop]
) -> list[dict[str, Any]]:
    kept = list(rows)
    unknown = dict.fromkeys(("told", "power", "peak"))
    for stop in stops:
        for index in range(stop.first, stop.end):
            if kept[index].get("compressor") is None:
                kept[index] = kept[index] | unknown
    return kept
