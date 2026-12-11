from __future__ import annotations

from typing import Any, Protocol

from .models import ElectricityPriceData, EntityReading, ForecastPoint, PriceSource


class EntityReader(Protocol):
    def value(self, entity_id: str | None) -> float | None: ...

    def watts(self, entity_id: str | None) -> float | None: ...

    def reading(self, entity_id: str | None) -> EntityReading | None: ...

    def compressor_reading(self, entity_id: str | None) -> float | None: ...


class PriceReader(Protocol):
    def sources(self) -> list[PriceSource]: ...

    def source(self, source_id: str | None) -> PriceSource | None: ...

    async def async_next_24h(
        self, source_id: str | None = None
    ) -> list[ElectricityPriceData]: ...


class WeatherReader(Protocol):
    async def async_hourly(self, entity_id: str) -> list[ForecastPoint]: ...


class LearnedModelStore(Protocol):
    async def async_load(self) -> dict[str, Any] | None: ...

    async def async_save(self, learned: dict[str, Any]) -> None: ...
