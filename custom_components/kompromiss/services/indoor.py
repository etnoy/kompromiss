from __future__ import annotations

from collections.abc import Iterable, Mapping
from statistics import median
from typing import Final

OUTLIER_DISTANCE: Final = 1.5

COLD_ROOM_DELAY: Final = 30 * 60
COLD_ROOM_RECOVERY: Final = 0.3


def entity_ids(saved: object) -> list[str]:
    if isinstance(saved, str):
        saved = [saved]
    if not isinstance(saved, Iterable):
        return []
    return list(dict.fromkeys(str(item) for item in saved if item))


def combine(readings: Mapping[str, float | None]) -> float | None:
    values = [value for value in readings.values() if value is not None]
    return float(median(values)) if values else None


def outlier(value: float | None, middle: float | None) -> str | None:
    if value is None or middle is None:
        return None
    if value - middle > OUTLIER_DISTANCE:
        return "warmer"
    if middle - value > OUTLIER_DISTANCE:
        return "colder"
    return None


class ColdRooms:
    def __init__(self) -> None:
        self._below_since: dict[str, float] = {}
        self._cold: set[str] = set()
        self._order: list[str] = []

    @property
    def rooms(self) -> tuple[str, ...]:
        return tuple(entity_id for entity_id in self._order if entity_id in self._cold)

    def update(
        self, now: float, readings: Mapping[str, float | None], minimum: float
    ) -> None:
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
