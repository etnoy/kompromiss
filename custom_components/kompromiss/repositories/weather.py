"""Hourly outdoor temperature forecasts from a Home Assistant weather entity.

Any weather integration works (Met.no, SMHI, OpenWeatherMap, ...) as long as
its entity offers an hourly forecast. The forecast comes from the
weather.get_forecasts action, the same one dashboards and automations use, so
the weather integration does the fetching, caching and unit handling.
"""

from __future__ import annotations

import logging
from math import isfinite
from typing import Final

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

from ..error import WeatherError
from ..models import ForecastPoint

_LOGGER: Final = logging.getLogger(__name__)


def _supports_hourly(state: State) -> bool:
    try:
        features = int(state.attributes.get(ATTR_SUPPORTED_FEATURES) or 0)
    except (TypeError, ValueError):
        return False
    return bool(features & WeatherEntityFeature.FORECAST_HOURLY)


class WeatherRepository:
    """Forecasts from weather entities."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def has_hourly_forecast(self, entity_id: str) -> bool:
        """Whether the entity exists and offers an hourly forecast."""
        state = self._hass.states.get(entity_id)
        return state is not None and _supports_hourly(state)

    async def async_hourly(self, entity_id: str) -> list[ForecastPoint]:
        """The entity's hourly temperature forecast in °C, oldest first.

        Raises WeatherError when the entity is missing, has no hourly
        forecast, or the weather integration does not answer.
        """
        state = self._hass.states.get(entity_id)
        if state is None:
            raise WeatherError(f"{entity_id} does not exist")
        if not _supports_hourly(state):
            raise WeatherError(f"{entity_id} has no hourly forecast")

        try:
            response = await self._hass.services.async_call(
                WEATHER_DOMAIN,
                SERVICE_GET_FORECASTS,
                {"entity_id": entity_id, "type": "hourly"},
                blocking=True,
                return_response=True,
            )
        except (HomeAssistantError, KeyError, TypeError, ValueError) as err:
            raise WeatherError(str(err) or type(err).__name__) from err

        forecast = ((response or {}).get(entity_id) or {}).get("forecast") or []
        # The action converts to the unit the entity shows, which follows the
        # user's unit system unless they changed it for this entity.
        unit = (
            state.attributes.get(ATTR_WEATHER_TEMPERATURE_UNIT)
            or self._hass.config.units.temperature_unit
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
