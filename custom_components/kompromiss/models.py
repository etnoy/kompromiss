from __future__ import annotations

from dataclasses import dataclass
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
class TrackedEntities:
    planning: tuple[str, ...]
    supply: str | None
    reported: str | None
    weather: str | None = None
    return_water: str | None = None
    setpoint: str | None = None
    power: tuple[str, ...] = ()
    tank: str | None = None
    addon: tuple[str, ...] = ()
    compressor: str | None = None


class ControllerState:
    def __init__(self):
        self.timestamps: list[str] = []
        self.simulated_outdoor_temperatures: list[dict[str, Any]] | None = None
        self.actual_outdoor_temperature: float | None = None
        self.indoor_temperature: float | None = None
        self.cold_rooms: tuple[str, ...] = ()
        self.projected_indoor_temperature: list[dict[str, Any]] | None = None
        self.projected_heat: list[dict[str, Any]] | None = None
        self.outdoor_temperature_offsets: list[dict[str, Any]] | None = None
        self.computation_time: float | None = None
        self.projected_emitter_temperature: list[dict[str, Any]] | None = None
        self.projected_supply_temperature: list[dict[str, Any]] | None = None
        self.supply_status: str | None = None
        self.delivered_supply: float | None = None
        self.delivered_setpoint: float | None = None
        self.supply_trusted: bool = True
        self.hot_water: float | None = None
        self.addon: float | None = None
        self.compressor: float | None = None
        self.learning: dict[str, Any] | None = None
        self.plan_savings: float | None = None
        self.plan_energy: float | None = None
        self.projected_power: list[dict[str, Any]] | None = None
        self.electricity_price: list[ElectricityPriceData] = []
        self.priced: bool | None = None
        self.paused: bool = False
        self.handed_back: bool = False
        self.outdoor_forecast: list[ForecastPoint] = []
        self.projected_outdoor_temperature: list[dict[str, Any]] | None = None

    def is_valid(self) -> bool:
        return (
            self.actual_outdoor_temperature is not None
            and self.indoor_temperature is not None
        )
