from __future__ import annotations

from dataclasses import dataclass

from homeassistant.core import HomeAssistant

from .entities import EntityRepository
from .heat_pump import HeatPumpRepository
from .issues import IssueRepository
from .learned_model import LearnedModelRepository
from .notifications import NotificationRepository
from .prices import PriceRepository
from .recorded_power import RecordedPowerRepository
from .saving import SavingStatisticsRepository
from .weather import WeatherRepository


@dataclass(frozen=True)
class Repositories:
    entities: EntityRepository
    prices: PriceRepository
    heat_pump: HeatPumpRepository
    learned_model: LearnedModelRepository
    weather: WeatherRepository
    issues: IssueRepository
    notifications: NotificationRepository
    recorded_power: RecordedPowerRepository
    saving: SavingStatisticsRepository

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
            recorded_power=RecordedPowerRepository(hass),
            saving=SavingStatisticsRepository(hass, entry_id),
        )


__all__ = [
    "EntityRepository",
    "HeatPumpRepository",
    "IssueRepository",
    "LearnedModelRepository",
    "NotificationRepository",
    "PriceRepository",
    "RecordedPowerRepository",
    "Repositories",
    "SavingStatisticsRepository",
    "WeatherRepository",
]
