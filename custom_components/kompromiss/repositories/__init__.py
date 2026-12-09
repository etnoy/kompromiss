"""Repositories: the only code that reads from or writes to Home Assistant.

Each repository wraps one kind of input or output (entity states, electricity
prices, weather forecasts, the device that feeds the heat pump, the stored
learned model, the issues shown in Repairs, the notification of a cold room) and returns plain data, mostly the
types in models.py. Home Assistant errors are turned into the errors in
error.py.

Repositories hold no rules about heating. The code that uses them decides what
to do with the data, so it can be tested with fakes that have the same methods.

Listening for state changes and timers stays with the controller: those decide
when Kompromiss acts, not what it reads or writes.
"""

from __future__ import annotations

from dataclasses import dataclass

from homeassistant.core import HomeAssistant

from .entities import EntityRepository
from .heat_pump import HeatPumpRepository
from .issues import IssueRepository
from .learned_model import LearnedModelRepository
from .notifications import NotificationRepository
from .prices import PriceRepository
from .weather import WeatherRepository


@dataclass(frozen=True)
class Repositories:
    """Every repository, built once per config entry."""

    entities: EntityRepository
    prices: PriceRepository
    heat_pump: HeatPumpRepository
    learned_model: LearnedModelRepository
    weather: WeatherRepository
    issues: IssueRepository
    notifications: NotificationRepository

    @classmethod
    def create(cls, hass: HomeAssistant, entry_id: str) -> Repositories:
        return cls(
            entities=EntityRepository(hass),
            prices=PriceRepository(hass),
            heat_pump=HeatPumpRepository(hass),
            learned_model=LearnedModelRepository(hass, entry_id),
            weather=WeatherRepository(hass),
            issues=IssueRepository(hass, entry_id),
            notifications=NotificationRepository(hass, entry_id),
        )


__all__ = [
    "EntityRepository",
    "HeatPumpRepository",
    "IssueRepository",
    "LearnedModelRepository",
    "NotificationRepository",
    "PriceRepository",
    "Repositories",
    "WeatherRepository",
]
