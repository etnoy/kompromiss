"""Outdoor temperature forecasts from a Home Assistant weather entity.

Any weather integration works (Met.no, SMHI, OpenWeatherMap, ...) as long as
its entity offers an hourly forecast. Kompromiss asks for it with the
weather.get_forecasts action, the same one dashboards and automations use, so
the weather integration does the fetching, caching and unit handling.

The plan then knows when it will get colder or warmer and can heat ahead of a
cold night or hold back before a mild afternoon. Without a forecast it assumes
the outdoor temperature stays where the sensor reads now.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from math import isfinite
from typing import Any, Final

import numpy as np
from homeassistant.components.weather import (
    ATTR_FORECAST_TEMP,
    ATTR_FORECAST_TIME,
    ATTR_WEATHER_TEMPERATURE_UNIT,
    SERVICE_GET_FORECASTS,
    WeatherEntityFeature,
)
from homeassistant.components.weather import DOMAIN as WEATHER_DOMAIN
from homeassistant.const import ATTR_SUPPORTED_FEATURES, UnitOfTemperature
from homeassistant.core import HomeAssistant, State
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util
from homeassistant.util.unit_conversion import TemperatureConverter

from .const import WEATHER_UPDATE_INTERVAL

_LOGGER: Final = logging.getLogger(__name__)

# How fast the plan moves from the outdoor sensor to the forecast, in seconds.
# The forecast is for a grid cell, the sensor for one wall of the house, so
# the two rarely agree now. Their difference now is carried into the plan
# and fades with this time constant: right away the plan trusts the sensor,
# a few hours out mostly the forecast.
FORECAST_BLEND_TIME: Final = 3 * 3600


class WeatherError(HomeAssistantError):
    """The weather entity cannot give an hourly forecast."""


@dataclass(frozen=True)
class ForecastPoint:
    """The forecast outdoor temperature at one moment."""

    # Unix time
    time: float
    # °C
    temperature: float


def supports_hourly(state: State | None) -> bool:
    """Whether a weather entity offers an hourly forecast."""
    if state is None:
        return False
    features = state.attributes.get(ATTR_SUPPORTED_FEATURES) or 0
    return bool(int(features) & WeatherEntityFeature.FORECAST_HOURLY)


async def fetch_hourly_forecast(
    hass: HomeAssistant, entity_id: str
) -> list[ForecastPoint]:
    """The entity's hourly temperature forecast in °C, oldest first."""
    state = hass.states.get(entity_id)
    if state is None:
        raise WeatherError(f"{entity_id} does not exist")
    if not supports_hourly(state):
        raise WeatherError(f"{entity_id} has no hourly forecast")

    response = await hass.services.async_call(
        WEATHER_DOMAIN,
        SERVICE_GET_FORECASTS,
        {"entity_id": entity_id, "type": "hourly"},
        blocking=True,
        return_response=True,
    )
    forecast = ((response or {}).get(entity_id) or {}).get("forecast") or []
    # The action converts to the unit the entity shows, which follows the
    # user's unit system unless they changed it for this entity.
    unit = (
        state.attributes.get(ATTR_WEATHER_TEMPERATURE_UNIT)
        or hass.config.units.temperature_unit
    )

    points = []
    for item in forecast:
        when = dt_util.parse_datetime(str(item.get(ATTR_FORECAST_TIME, "")))
        value = item.get(ATTR_FORECAST_TEMP)
        if when is None or value is None:
            continue
        try:
            celsius = TemperatureConverter.convert(
                float(value), unit, UnitOfTemperature.CELSIUS
            )
        except (TypeError, ValueError, HomeAssistantError):
            continue
        if isfinite(celsius):
            points.append(ForecastPoint(dt_util.as_utc(when).timestamp(), celsius))

    points.sort(key=lambda point: point.time)
    _LOGGER.debug("Fetched %d forecast points from %s", len(points), entity_id)
    return points


class WeatherForecast:
    """The weather entity the plan follows and its last forecast."""

    def __init__(self) -> None:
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

    async def async_refresh(self, hass: HomeAssistant, now: float) -> None:
        """Fetch the forecast.

        The forecast is optional, so a failure only leaves the plan holding
        the current outdoor reading. It is tried again on the next plan.
        """
        if self.entity_id is None:
            return
        try:
            self.points = await fetch_hourly_forecast(hass, self.entity_id)
        except (HomeAssistantError, KeyError, TypeError, ValueError) as err:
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
