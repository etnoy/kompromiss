"""What services need from repositories, as Protocols.

A Protocol lists methods without an implementation. Any class that has them
fits, without inheriting from it, much like an interface in TypeScript. The
repositories fit these, and so do the small fakes in the tests, so services
never import a repository or Home Assistant.
"""

from __future__ import annotations

from typing import Any, Protocol

from .models import ElectricityPriceData, EntityReading, ForecastPoint, PriceSource


class EntityReader(Protocol):
    def value(self, entity_id: str | None) -> float | None:
        """The entity's state as a finite number, or None."""
        ...

    def reading(self, entity_id: str | None) -> EntityReading | None:
        """The entity's name and state, or None when it does not exist."""
        ...


class PriceReader(Protocol):
    def sources(self) -> list[PriceSource]:
        """Every price source the user can choose."""
        ...

    def source(self, source_id: str | None) -> PriceSource | None:
        """The chosen source, or None when none is chosen or it is gone."""
        ...

    async def async_next_24h(
        self, source_id: str | None = None
    ) -> list[ElectricityPriceData]:
        """Prices for the next 24 hours, raising PriceError on failure."""
        ...


class WeatherReader(Protocol):
    async def async_hourly(self, entity_id: str) -> list[ForecastPoint]:
        """The entity's hourly forecast, raising WeatherError on failure."""
        ...


class LearnedModelStore(Protocol):
    async def async_load(self) -> dict[str, Any] | None:
        """What was saved, or None."""
        ...

    async def async_save(self, learned: dict[str, Any]) -> None: ...
