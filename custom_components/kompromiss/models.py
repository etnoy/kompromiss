from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum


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


@dataclass(frozen=True)
class TemperatureSensor:
    entity_id: str
    name: str
    state: str
    unit: str | None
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
class TrackedEntities:
    planning: tuple[str, ...]
    supply: str | None
    reported: str | None
    weather: str | None = None
    setpoint: str | None = None
