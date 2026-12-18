from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, field
from statistics import median_low
from typing import Final

WEATHER: Final = "weather"
ROUNDING: Final = 1e-6


@dataclass(frozen=True)
class FrozenRule:
    after: float
    moved: float
    weather_moved: float | None = None


INDOOR_FROZEN: Final = FrozenRule(after=24 * 3600, moved=1.0)
OUTDOOR_FROZEN: Final = FrozenRule(after=6 * 3600, moved=2.0, weather_moved=3.0)


@dataclass
class _Held:
    value: float
    since: float
    spans: dict[str, tuple[float, float]] = field(default_factory=dict)


class FrozenCheck:
    def __init__(self, rule: FrozenRule) -> None:
        self._rule = rule
        self._held: dict[str, _Held] = {}
        self.ids: tuple[str, ...] = ()

    def reset(self) -> None:
        self._held.clear()
        self.ids = ()

    def update(
        self,
        now: float,
        readings: Mapping[str, float | None],
        weather: float | None = None,
    ) -> None:
        self._held = {
            entity_id: held
            for entity_id, held in self._held.items()
            if readings.get(entity_id) is not None
        }
        for entity_id, value in readings.items():
            if value is None:
                continue
            held = self._held.get(entity_id)
            if held is None or held.value != value:
                held = self._held[entity_id] = _Held(value, now)
            self._watch(held, self._witnesses(entity_id, readings, weather))
        self.ids = tuple(
            entity_id
            for entity_id, held in self._held.items()
            if now - held.since >= self._rule.after and self._others_moved(held)
        )

    def _witnesses(
        self,
        entity_id: str,
        readings: Mapping[str, float | None],
        weather: float | None,
    ) -> dict[str, float]:
        others = {
            other: value
            for other, value in readings.items()
            if other != entity_id and value is not None
        }
        if not others and weather is not None and self._rule.weather_moved:
            others[WEATHER] = weather
        return others

    @staticmethod
    def _watch(held: _Held, witnesses: Mapping[str, float]) -> None:
        for witness, value in witnesses.items():
            low, high = held.spans.get(witness, (value, value))
            held.spans[witness] = (min(low, value), max(high, value))

    def _others_moved(self, held: _Held) -> bool:
        if not held.spans:
            return False
        shares = [
            (high - low) / self._needed(witness)
            for witness, (low, high) in held.spans.items()
        ]
        return median_low(shares) >= 1.0 - ROUNDING

    def _needed(self, witness: str) -> float:
        if witness == WEATHER and self._rule.weather_moved:
            return self._rule.weather_moved
        return self._rule.moved
