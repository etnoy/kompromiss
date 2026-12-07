"""Turn several indoor temperature sensors into the one reading the plan uses.

The plan follows the median of the sensors that report. A room warmed by the
sun or a fireplace then moves the reading no further than the next room
along, where an average would carry its whole excess. With three or more
sensors, one odd room cannot move it at all.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from statistics import median
from typing import Final

# A sensor this far from the median is shown as warmer or colder than the
# rest. The median leaves it out either way; this only explains why.
OUTLIER_DISTANCE: Final = 1.5


def entity_ids(saved: object) -> list[str]:
    """The indoor sensors saved in a config entry.

    Earlier versions saved one entity ID as a string. Duplicates and empty
    values are dropped, keeping the order they were chosen in.
    """
    if isinstance(saved, str):
        saved = [saved]
    if not isinstance(saved, Iterable):
        return []
    return list(dict.fromkeys(str(item) for item in saved if item))


def combine(readings: Mapping[str, float | None]) -> float | None:
    """The median of the sensors that report, or None when none do."""
    values = [value for value in readings.values() if value is not None]
    return float(median(values)) if values else None


def outlier(value: float | None, middle: float | None) -> str | None:
    """Whether a reading is far above or below the median."""
    if value is None or middle is None:
        return None
    if value - middle > OUTLIER_DISTANCE:
        return "warmer"
    if middle - value > OUTLIER_DISTANCE:
        return "colder"
    return None
