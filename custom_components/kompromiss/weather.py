"""Outdoor temperature forecasts from a Home Assistant weather entity.

The forecast itself comes from the WeatherRepository. This module keeps track
of which entity to follow and when to ask again, and turns the hourly points
into one outdoor temperature per step of the plan.

The plan then knows when it will get colder or warmer and can heat ahead of a
cold night or hold back before a mild afternoon. Without a forecast it assumes
the outdoor temperature stays where the sensor reads now.
"""

from __future__ import annotations

import logging
from typing import Any, Final

import numpy as np

from .const import WEATHER_UPDATE_INTERVAL
from .error import WeatherError
from .models import ForecastPoint
from .repositories import WeatherRepository

_LOGGER: Final = logging.getLogger(__name__)

# How fast the plan moves from the outdoor sensor to the forecast, in seconds.
# The forecast is for a grid cell, the sensor for one wall of the house, so
# the two rarely agree now. Their difference now is carried into the plan
# and fades with this time constant: right away the plan trusts the sensor,
# a few hours out mostly the forecast.
FORECAST_BLEND_TIME: Final = 3 * 3600


class WeatherForecast:
    """The weather entity the plan follows and its last forecast."""

    def __init__(self, repository: WeatherRepository) -> None:
        self._repository = repository
        self.entity_id: str | None = None
        self.points: list[ForecastPoint] = []
        # Unix time of the last forecast fetched; None fetches on the next plan.
        self.fetched_at: float | None = None
        # Why the last fetch failed, or None.
        self.error: str | None = None

    def set_entity(self, entity_id: str | None) -> bool:
        """Follow another weather entity; return whether it changed."""
        if entity_id == self.entity_id:
            return False
        self.entity_id = entity_id
        self.points = []
        self.fetched_at = None
        self.error = None
        return True

    def invalidate(self) -> None:
        """Fetch again on the next plan, for when the entity has updated."""
        self.fetched_at = None

    def due(self, now: float) -> bool:
        return self.entity_id is not None and (
            self.fetched_at is None or now - self.fetched_at >= WEATHER_UPDATE_INTERVAL
        )

    async def async_refresh(self, now: float) -> None:
        """Fetch the forecast.

        The forecast is optional, so a failure only leaves the plan holding
        the current outdoor reading. It is tried again on the next plan.
        """
        if self.entity_id is None:
            return
        try:
            self.points = await self._repository.async_hourly(self.entity_id)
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
        self.fetched_at = now
        self.error = None

    def status(self) -> dict[str, Any]:
        """The entity, when the forecast in use was fetched, and any error."""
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
    """The outdoor temperature for each step of the plan, or None.

    Each step gets the forecast at its middle, interpolated between the hourly
    points; the model holds the outdoor temperature constant through a step,
    and the middle is the best constant. After the last point the forecast
    holds its last value.

    The difference between the sensor and the forecast now is added in full
    to the first step and fades over FORECAST_BLEND_TIME, so the plan starts
    from the sensor and does not jump when the forecast takes over.

    None when the forecast has nothing from now on, for example when the
    weather integration has stopped updating.
    """
    if not points or points[-1].time < start:
        return None
    times = np.array([point.time for point in points], dtype=float)
    temperatures = np.array([point.temperature for point in points], dtype=float)
    middles = start + (np.arange(horizon) + 0.5) * time_step
    forecast = np.interp(middles, times, temperatures)
    bias = measured - float(np.interp(start, times, temperatures))
    fade = np.exp(-np.arange(horizon) * time_step / FORECAST_BLEND_TIME)
    return forecast + bias * fade
