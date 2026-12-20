from __future__ import annotations

from dataclasses import dataclass, field
from datetime import UTC, datetime
from enum import StrEnum
from typing import Any


class PriceProvider(StrEnum):
    NORD_POOL = "nordpool"
    TIBBER = "tibber"
    SENSOR = "sensor"


@dataclass(frozen=True)
class PriceSource:
    id: str
    provider: PriceProvider
    name: str
    currency: str | None


@dataclass
class ElectricityPriceData:
    start_time: str
    end_time: str
    price: float


@dataclass(frozen=True)
class ForecastPoint:
    time: float
    temperature: float


@dataclass(frozen=True)
class EntityReading:
    entity_id: str
    name: str
    state: str
    value: float | None
    unit: str | None = None


@dataclass(frozen=True)
class TemperatureSensor:
    entity_id: str
    name: str
    state: str
    unit: str | None
    area: str | None


@dataclass(frozen=True)
class PowerSensor:
    entity_id: str
    name: str
    state: str
    unit: str | None
    area: str | None


@dataclass(frozen=True)
class RecordedPower:
    energy: dict[int, float] = field(default_factory=dict)
    peak: dict[int, float] = field(default_factory=dict)
    phases: dict[str, dict[int, float]] = field(default_factory=dict)


@dataclass(frozen=True)
class CompressorSensor:
    entity_id: str
    name: str
    state: str
    unit: str | None
    area: str | None


@dataclass(frozen=True)
class OnOffEntity:
    entity_id: str
    name: str
    state: str
    area: str | None


@dataclass(frozen=True)
class NumberState:
    value: float | None
    minimum: float | None
    maximum: float | None
    step: float | None


class OutputSource(StrEnum):
    PLAN = "plan"
    FALLBACK = "fallback"


@dataclass(frozen=True)
class OutputCommand:
    value: float | None
    source: OutputSource


@dataclass(frozen=True)
class Readings:
    outdoor: float | None = None
    indoor: float | None = None
    cold_rooms: tuple[str, ...] = ()

    @property
    def valid(self) -> bool:
        return self.outdoor is not None and self.indoor is not None


@dataclass(frozen=True)
class Delivery:
    supply: float | None = None
    setpoint: float | None = None
    trusted: bool = True
    hot_water: float | None = None
    covered: float = 0.0
    addon: float | None = None
    compressor: float | None = None

    @property
    def delivered(self) -> float | None:
        return self.setpoint if self.setpoint is not None else self.supply


@dataclass(frozen=True)
class PlanInputs:
    outdoor: float
    indoor: float
    cold_room: bool = False
    told: tuple[float, float] | None = None
    handed_back: bool = False
    prices: tuple[ElectricityPriceData, ...] = ()
    forecast: tuple[ForecastPoint, ...] = ()
    delivery: Delivery = field(default_factory=Delivery)

    @property
    def told_since(self) -> float:
        if self.handed_back or self.told is None:
            return self.outdoor
        return self.told[1]


@dataclass(frozen=True)
class Plan:
    start: float
    step: float
    sent: tuple[float, ...]
    offset: tuple[float, ...]
    indoor: tuple[float, ...]
    emitter: tuple[float, ...]
    supply: tuple[float, ...]
    heat: tuple[float, ...]
    power: tuple[float, ...] | None
    outdoor: tuple[float, ...] | None
    savings: float | None
    priced: bool
    computation_ms: float = 0.0

    @property
    def energy(self) -> float | None:
        if self.power is None:
            return None
        return sum(self.power) * self.step / 3600 / 1000

    def periods(self, values: tuple[float, ...] | None) -> list[dict[str, Any]] | None:
        if values is None:
            return None
        return [
            {
                "start_time": _iso(self.start + index * self.step),
                "end_time": _iso(self.start + (index + 1) * self.step),
                "temperature": value,
            }
            for index, value in enumerate(values)
        ]


def _iso(moment: float) -> str:
    return datetime.fromtimestamp(moment, tz=UTC).isoformat()
