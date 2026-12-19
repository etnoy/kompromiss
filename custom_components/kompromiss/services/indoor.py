from __future__ import annotations

from collections.abc import Callable, Iterable, Mapping
from statistics import median
from typing import Any, Final

from ..const import SENSOR_GRACE_PERIOD, SENSOR_NAME_LENGTH
from ..contracts import EntityReader
from ..models import Readings
from .frozen import INDOOR_FROZEN, OUTDOOR_FROZEN, FrozenCheck

OUTLIER_DISTANCE: Final = 1.5

COLD_ROOM_DELAY: Final = 30 * 60
COLD_ROOM_RECOVERY: Final = 0.3


def entity_ids(saved: object) -> list[str]:
    if isinstance(saved, str):
        saved = [saved]
    if not isinstance(saved, Iterable):
        return []
    return list(dict.fromkeys(str(item) for item in saved if item))


def sensor_names(saved: object, ids: Iterable[str]) -> dict[str, str]:
    if not isinstance(saved, Mapping):
        return {}
    names = {}
    for entity_id in ids:
        name = saved.get(entity_id)
        if isinstance(name, str) and name.strip():
            names[entity_id] = name.strip()[:SENSOR_NAME_LENGTH]
    return names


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


class Thermometers:
    def __init__(
        self,
        entities: EntityReader,
        weather: Callable[[float], float | None] | None = None,
    ) -> None:
        self._entities = entities
        self._weather = weather
        self.outdoor_ids: tuple[str, ...] = ()
        self.indoor_ids: tuple[str, ...] = ()
        self.names: dict[str, str] = {}
        self.readings = Readings()
        self._values: dict[str, dict[str, float | None]] = {"outdoor": {}, "indoor": {}}
        self._held: dict[str, tuple[float, float]] = {}
        self._cold_rooms = ColdRooms()
        self._frozen = {
            "outdoor": FrozenCheck(OUTDOOR_FROZEN),
            "indoor": FrozenCheck(INDOOR_FROZEN),
        }

    def watch(self, outdoor: tuple[str, ...], indoor: tuple[str, ...]) -> None:
        if (outdoor, indoor) != (self.outdoor_ids, self.indoor_ids):
            self._held.clear()
            for check in self._frozen.values():
                check.reset()
        self.outdoor_ids, self.indoor_ids = outdoor, indoor

    def outdoor(self, now: float) -> float | None:
        return self._read(now, "outdoor", self.outdoor_ids)

    def take(self, now: float, minimum: float) -> bool:
        before = self.readings
        outdoor = self.outdoor(now)
        indoor = self._read(now, "indoor", self.indoor_ids)
        self._cold_rooms.update(now, self._trusted("indoor"), minimum)
        self.readings = Readings(outdoor, indoor, self._cold_rooms.rooms)
        after = self.readings
        return (after.valid, after.cold_rooms) != (before.valid, before.cold_rooms)

    def _read(self, now: float, kind: str, ids: tuple[str, ...]) -> float | None:
        values = {entity_id: self._entities.value(entity_id) for entity_id in ids}
        self._values[kind] = values
        weather = self._weather(now) if self._weather and kind == "outdoor" else None
        self._frozen[kind].update(now, values, weather)
        combined = combine(self._trusted(kind))
        if combined is not None:
            self._held[kind] = (now, combined)
            return combined
        held = self._held.get(kind)
        if held is not None and now - held[0] <= SENSOR_GRACE_PERIOD:
            return held[1]
        return None

    def _trusted(self, kind: str) -> dict[str, float | None]:
        values = self._values[kind]
        frozen = self._frozen[kind].ids
        trusted = {
            entity_id: value
            for entity_id, value in values.items()
            if entity_id not in frozen
        }
        if combine(trusted) is None:
            return values
        return trusted

    def outdoor_sensors(self) -> list[dict[str, Any]]:
        return self._listing("outdoor", self.outdoor_ids, self.readings.outdoor)

    def indoor_sensors(self) -> list[dict[str, Any]]:
        cold = self.readings.cold_rooms
        return [
            sensor | {"too_cold": sensor["entity_id"] in cold}
            for sensor in self._listing("indoor", self.indoor_ids, self.readings.indoor)
        ]

    def _listing(
        self, kind: str, ids: tuple[str, ...], middle: float | None
    ) -> list[dict[str, Any]]:
        sensors = []
        for entity_id in ids:
            value = self._values[kind].get(entity_id)
            sensors.append(
                {
                    "entity_id": entity_id,
                    "name": self._shown(entity_id),
                    "value": value,
                    "outlier": outlier(value, middle),
                }
            )
        return sensors

    def cold_room_names(self) -> list[str]:
        return [self.name(entity_id) for entity_id in self.readings.cold_rooms]

    def silent(self, kind: str) -> list[str]:
        ids = self.outdoor_ids if kind == "outdoor" else self.indoor_ids
        return [
            self.name(entity_id)
            for entity_id in ids
            if self._entities.value(entity_id) is None
        ]

    def frozen(self, kind: str) -> list[str]:
        return [self.name(entity_id) for entity_id in self._frozen[kind].ids]

    def name(self, entity_id: str) -> str:
        return self._shown(entity_id) or entity_id

    def _shown(self, entity_id: str) -> str | None:
        if entity_id in self.names:
            return self.names[entity_id]
        reading = self._entities.reading(entity_id)
        return reading.name if reading else None
