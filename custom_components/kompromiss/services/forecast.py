from __future__ import annotations

import logging
from typing import Any, Final

import numpy as np

from ..const import WEATHER_UPDATE_INTERVAL
from ..contracts import WeatherReader
from ..error import WeatherError
from ..models import ForecastPoint

_LOGGER: Final = logging.getLogger(__name__)

FORECAST_BLEND_TIME: Final = 3 * 3600
STALE_AFTER: Final = 24 * 3600


class WeatherForecast:
    def __init__(self, repository: WeatherReader) -> None:
        self._repository = repository
        self.entity_id: str | None = None
        self.points: list[ForecastPoint] = []
        self.fetched_at: float | None = None
        self.renewed_at: float | None = None
        self.error: str | None = None
        self._latest: list[ForecastPoint] = []
        self._refetch = False

    def set_entity(self, entity_id: str | None) -> bool:
        if entity_id == self.entity_id:
            return False
        self.entity_id = entity_id
        self.points = []
        self.fetched_at = None
        self.renewed_at = None
        self.error = None
        self._latest = []
        self._refetch = False
        return True

    def invalidate(self) -> None:
        self._refetch = True

    def due(self, now: float) -> bool:
        return self.entity_id is not None and (
            self._refetch
            or self.fetched_at is None
            or now - self.fetched_at >= WEATHER_UPDATE_INTERVAL
        )

    async def async_refresh(self, now: float) -> None:
        if self.entity_id is None:
            return
        self._refetch = False
        try:
            points = await self._repository.async_hourly(self.entity_id)
        except WeatherError as err:
            _LOGGER.warning(
                "Could not get a forecast from %s, planning without it: %s",
                self.entity_id,
                err,
            )
            self.points = []
            self.fetched_at = None
            self.error = str(err) or type(err).__name__
            return
        if self._renewed(points):
            self.renewed_at = now
        self.points = self._latest = points
        self.fetched_at = now
        self.error = None

    def _renewed(self, points: list[ForecastPoint]) -> bool:
        if not self._latest:
            return True
        if points[-1].time > self._latest[-1].time:
            return True
        known = {point.time: point.temperature for point in self._latest}
        return any(
            known.get(point.time, point.temperature) != point.temperature
            for point in points
        )

    def stale(self) -> bool:
        return (
            self.error is None
            and self.fetched_at is not None
            and self.renewed_at is not None
            and self.fetched_at - self.renewed_at >= STALE_AFTER
        )

    def at(self, moment: float) -> float | None:
        if not self.points or not (
            self.points[0].time <= moment <= self.points[-1].time
        ):
            return None
        return float(
            np.interp(
                moment,
                [point.time for point in self.points],
                [point.temperature for point in self.points],
            )
        )

    def current(self, moment: float) -> float | None:
        return None if self.stale() else self.at(moment)

    def status(self) -> dict[str, Any]:
        return {
            "entity_id": self.entity_id,
            "updated_at": self.fetched_at if self.points else None,
            "error": self.error,
        }


def outdoor_forecast(
    points: list[ForecastPoint],
    start: float,
    time_step: float,
    horizon: int,
    measured: float,
) -> np.ndarray | None:
    if not points or points[-1].time < start:
        return None
    times = np.array([point.time for point in points], dtype=float)
    temperatures = np.array([point.temperature for point in points], dtype=float)
    middles = start + (np.arange(horizon) + 0.5) * time_step
    forecast = np.interp(middles, times, temperatures)
    bias = measured - float(np.interp(start, times, temperatures))
    fade = np.exp(-np.arange(horizon) * time_step / FORECAST_BLEND_TIME)
    return forecast + bias * fade
