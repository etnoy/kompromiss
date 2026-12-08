"""Turn several indoor temperature sensors into the one reading the plan uses.

The plan follows the median of the sensors that report. A room warmed by the
sun or a fireplace then moves the reading no further than the next room
along, where an average would carry its whole excess. With three or more
sensors, one odd room cannot move it at all.

The median does not watch the coldest room, so every sensor is also checked
against the lowest allowed temperature on its own (see ColdRooms). The user
adds only rooms that should be warm, so any of them staying below it is a
room that needs heat.
"""

from __future__ import annotations

from collections.abc import Iterable, Mapping
from statistics import median
from typing import Final

# A sensor this far from the median is shown as warmer or colder than the
# rest. The median leaves its exact value out either way; this only explains
# why.
OUTLIER_DISTANCE: Final = 1.5

# Seconds a room has to stay below the lowest allowed before it counts as too
# cold, so airing it for a few minutes does not.
COLD_ROOM_DELAY: Final = 30 * 60
# A room that was too cold counts as warm again only this far above the lowest
# allowed, so a reading that wavers around it does not switch back and forth.
COLD_ROOM_RECOVERY: Final = 0.3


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


class ColdRooms:
    """Which indoor sensors have stayed below the lowest allowed.

    A sensor counts as too cold once it has read below the lowest allowed for
    COLD_ROOM_DELAY, and stops once it reads COLD_ROOM_RECOVERY above it. A
    sensor that stops reporting stays as it was, since nothing new is known
    about its room: a room that was too cold keeps the heat coming rather than
    losing it to a flat battery. Repairs says when a sensor stays silent.
    """

    def __init__(self) -> None:
        # When each sensor that is below the lowest allowed first read so.
        self._below_since: dict[str, float] = {}
        self._cold: set[str] = set()
        self._order: list[str] = []

    @property
    def rooms(self) -> tuple[str, ...]:
        """The sensors that are too cold, in the order they were chosen."""
        return tuple(entity_id for entity_id in self._order if entity_id in self._cold)

    def update(
        self, now: float, readings: Mapping[str, float | None], minimum: float
    ) -> None:
        """Take each sensor's reading at `now`.

        Sensors not in `readings` are forgotten, so a sensor that is removed
        and added again starts over.
        """
        self._order = list(readings)
        below_since = {}
        cold = set()
        for entity_id, value in readings.items():
            if value is None:
                if entity_id in self._below_since:
                    below_since[entity_id] = self._below_since[entity_id]
                if entity_id in self._cold:
                    cold.add(entity_id)
                continue
            if entity_id in self._cold and value < minimum + COLD_ROOM_RECOVERY:
                cold.add(entity_id)
                below_since[entity_id] = self._below_since[entity_id]
            elif value < minimum:
                since = self._below_since.get(entity_id, now)
                below_since[entity_id] = since
                if now - since >= COLD_ROOM_DELAY:
                    cold.add(entity_id)
        self._below_since = below_since
        self._cold = cold
