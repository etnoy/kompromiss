"""Repositories: the only code that reads from or writes to Home Assistant.

Each repository wraps one kind of input or output (entity states, Nord Pool
prices, weather forecasts, the device that feeds the heat pump, config
entries) and returns the plain data in models.py. Home Assistant errors are turned into the errors in error.py.

Repositories hold no rules about heating. The code that uses them decides what
to do with the data, so it can be tested with fakes that have the same methods.

Listening for state changes and timers stays with the controller: those decide
when Kompromiss acts, not what it reads or writes.
"""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.core import HomeAssistant

from .config_entries import ConfigEntryRepository
from .entities import EntityRepository
from .heat_pump import HeatPumpRepository
from .prices import PriceRepository
from .weather import WeatherRepository


@dataclass(frozen=True)
class Repositories:
    """Every repository, built once per config entry."""

    entities: EntityRepository
    prices: PriceRepository
    heat_pump: HeatPumpRepository
    weather: WeatherRepository
    entries: ConfigEntryRepository

    @classmethod
    def create(cls, hass: HomeAssistant) -> Repositories:
        return cls(
            entities=EntityRepository(hass),
            prices=PriceRepository(hass),
            heat_pump=HeatPumpRepository(hass),
            weather=WeatherRepository(hass),
            entries=ConfigEntryRepository(hass),
        )


__all__ = [
    "ConfigEntryRepository",
    "EntityRepository",
    "HeatPumpRepository",
    "PriceRepository",
    "Repositories",
    "WeatherRepository",
]
