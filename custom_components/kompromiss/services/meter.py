from __future__ import annotations

import math
from collections.abc import Callable, Mapping
from dataclasses import dataclass
from typing import Protocol

from .held import Held

FROZEN_AFTER = 3600.0
SUPPLY_RISE = 5.0
LOADED_WATTS = 100.0
_NO_READING = math.inf


class MeterRecord(Protocol):
    def held_since(
        self, entity_id: str | None, watts: float | None, now: float
    ) -> tuple[float, bool] | None: ...

    def loaded(self, entity_id: str) -> bool: ...


@dataclass(frozen=True)
class MeterFault:
    entity_ids: tuple[str, ...]
    watts: float | None


class _Watch:
    def __init__(self) -> None:
        self.held = Held()
        self.reset()

    def reset(self) -> None:
        self.held.reset()
        self._coldest: float | None = None
        self._warmed = False
        self._ran_before = False

    def update(
        self,
        now: float,
        value: float,
        *,
        running: bool,
        water: float | None,
        earlier: Callable[[], tuple[float, bool] | None],
    ) -> None:
        if self.held.update(now, value, running):
            self._coldest = water
            self._warmed = False
            self._ran_before = False
            found = earlier()
            if found is not None and found[0] < now:
                self.held.since, self._ran_before = found
            return
        if water is not None:
            if self._coldest is None or water < self._coldest:
                self._coldest = water
            self._warmed = self._warmed or water - self._coldest >= SUPPLY_RISE

    def lasted(self, now: float) -> bool:
        ran = self.held.activity.ran or self._warmed or self._ran_before
        return ran and self.held.lasted(now) >= FROZEN_AFTER


class MeterCheck:
    def __init__(self) -> None:
        self.record: MeterRecord | None = None
        self._total = _Watch()
        self._phases: dict[str, _Watch] = {}
        self._loaded: set[str] = set()
        self._readings: dict[str, float | None] = {}

    def reset(self) -> None:
        self._total.reset()
        self._phases.clear()
        self._loaded.clear()
        self._readings = {}

    def update(
        self,
        now: float,
        readings: Mapping[str, float | None],
        *,
        running: bool,
        water: float | None,
    ) -> None:
        if not readings:
            self.reset()
            return
        self._readings = dict(readings)
        known = [value for value in readings.values() if value is not None]
        total = float(sum(known)) if len(known) == len(readings) else None
        self._total.update(
            now,
            _NO_READING if total is None else total,
            running=running,
            water=water,
            earlier=lambda: self._since(None, total, now),
        )
        if len(readings) < 2:
            return
        for entity_id, value in readings.items():
            watch = self._phases.setdefault(entity_id, _Watch())
            if value is None:
                watch.reset()
                continue
            if value >= LOADED_WATTS:
                self._loaded.add(entity_id)
            watch.update(
                now,
                value,
                running=running,
                water=water,
                earlier=lambda entity_id=entity_id, value=value: self._since(
                    entity_id, value, now
                ),
            )

    def _since(
        self, entity_id: str | None, watts: float | None, now: float
    ) -> tuple[float, bool] | None:
        if self.record is None:
            return None
        return self.record.held_since(entity_id, watts, now)

    def _loads(self, entity_id: str, watts: float | None) -> bool:
        if watts != 0 or entity_id in self._loaded:
            return True
        return self.record is not None and self.record.loaded(entity_id)

    def faults(self, now: float) -> list[MeterFault]:
        if self._total.lasted(now):
            watts = self._total.held.value
            if watts == _NO_READING:
                silent = (key for key, value in self._readings.items() if value is None)
                return [MeterFault(tuple(silent), None)]
            return [MeterFault(tuple(self._readings), watts)]
        return [
            MeterFault((entity_id,), watch.held.value)
            for entity_id, watch in self._phases.items()
            if watch.lasted(now) and self._loads(entity_id, watch.held.value)
        ]

    def frozen(self, now: float) -> bool:
        return bool(self.faults(now))
