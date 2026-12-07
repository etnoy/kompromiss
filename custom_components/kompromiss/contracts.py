"""What services need from repositories, as Protocols.

A Protocol lists methods without an implementation. Any class that has them
fits, without inheriting from it, much like an interface in TypeScript. The
repositories fit these, and so do the small fakes in the tests, so services
never import a repository or Home Assistant.
"""

from __future__ import annotations

from typing import Protocol

from .models import (
    ElectricityPriceData,
    EntityReading,
    EntryConfig,
    ForecastPoint,
    PriceSource,
    TemperatureSensor,
)


class EntityReader(Protocol):
    def value(self, entity_id: str | None) -> float | None:
        """The entity's state as a finite number, or None."""
        ...

    def reading(self, entity_id: str | None) -> EntityReading | None:
        """The entity's name and state, or None when it does not exist."""
        ...


class PriceReader(Protocol):
    def sources(self) -> list[PriceSource]:
        """Every price area there is."""
        ...

    def source(self, area: str | None) -> PriceSource | None:
        """The chosen area, or the first when it is missing."""
        ...

    async def async_next_24h(
        self, area: str | None = None
    ) -> list[ElectricityPriceData]:
        """Prices for the next 24 hours, raising PriceError on failure."""
        ...


class WeatherReader(Protocol):
    async def async_hourly(self, entity_id: str) -> list[ForecastPoint]:
        """The entity's hourly forecast, raising WeatherError on failure."""
        ...


class EntityCatalog(Protocol):
    def temperature_sensors(self) -> list[TemperatureSensor]:
        """Sensors that report a temperature, sorted by name."""
        ...

    def exists(self, entity_id: str) -> bool: ...


class WeatherCatalog(Protocol):
    def has_hourly_forecast(self, entity_id: str) -> bool:
        """Whether the entity exists and offers an hourly forecast."""
        ...


class EntryStore(Protocol):
    def get(self, entry_id: str) -> EntryConfig | None:
        """The Kompromiss config entry, or None."""
        ...

    def save_options(self, entry_id: str, options: dict) -> None: ...

    def save_data(self, entry_id: str, changes: dict) -> None:
        """Merge these keys into the entry's data."""
        ...
