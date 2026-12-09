from __future__ import annotations

import logging
from collections.abc import Awaitable, Callable
from datetime import timedelta
from typing import Final

from homeassistant.const import (
    ATTR_FRIENDLY_NAME,
    ATTR_UNIT_OF_MEASUREMENT,
    CONF_CURRENCY,
    STATE_UNAVAILABLE,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from ..error import PriceError
from ..models import ElectricityPriceData, PriceProvider, PriceSource
from ..price_data import (
    PricePoint,
    PriceUnit,
    looks_like_prices,
    parse_unit,
    points_from_attributes,
    points_from_list,
    quarter_hours,
)

_LOGGER: Final = logging.getLogger(__name__)

NORD_POOL: Final = "nordpool"
NORD_POOL_AREAS: Final = "areas"
TIBBER: Final = "tibber"
_PER_MWH: Final = PriceUnit(1 / 1000, None)
_PER_KWH: Final = PriceUnit(1.0, None)


def nord_pool_id(area: str) -> str:
    return f"{NORD_POOL}:{area}"


class PriceRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def sources(self) -> list[PriceSource]:
        return [
            *(source for source, _ in self._nord_pool_areas()),
            *self._tibber(),
            *self._sensors(),
        ]

    def source(self, source_id: str | None) -> PriceSource | None:
        if not source_id:
            return None
        for source in self.sources():
            if source.id == source_id:
                return source
        if source_id.startswith("sensor."):
            return PriceSource(source_id, PriceProvider.SENSOR, source_id, None)
        return None

    async def async_next_24h(
        self, source_id: str | None = None
    ) -> list[ElectricityPriceData]:
        source = self.source(source_id)
        if source is None:
            raise PriceError(
                f"The price source {source_id} is not set up."
                if source_id
                else "No price source is chosen."
            )
        fetch: dict[
            PriceProvider, Callable[[PriceSource], Awaitable[list[PricePoint]]]
        ] = {
            PriceProvider.NORD_POOL: self._async_nord_pool,
            PriceProvider.TIBBER: self._async_tibber,
            PriceProvider.SENSOR: self._async_sensor,
        }
        _LOGGER.debug("Fetching electricity prices from %s", source)
        try:
            points = await fetch[source.provider](source)
        except (HomeAssistantError, KeyError, TypeError, ValueError) as err:
            raise PriceError(str(err) or type(err).__name__) from err
        prices = quarter_hours(points, dt_util.utcnow())
        _LOGGER.debug("Fetched electricity prices: %s", prices)
        return prices

    def _nord_pool_areas(self) -> list[tuple[PriceSource, str]]:
        return [
            (
                PriceSource(
                    nord_pool_id(area),
                    PriceProvider.NORD_POOL,
                    area,
                    entry.data.get(CONF_CURRENCY),
                ),
                entry.entry_id,
            )
            for entry in self._hass.config_entries.async_entries(NORD_POOL)
            for area in entry.data.get(NORD_POOL_AREAS, [])
        ]

    async def _async_nord_pool(self, source: PriceSource) -> list[PricePoint]:
        entry_id = next(
            entry_id
            for area, entry_id in self._nord_pool_areas()
            if area.id == source.id
        )
        today = dt_util.now().date()
        points: list[PricePoint] = []
        for day in (today, today + timedelta(days=1)):
            response = await self._hass.services.async_call(
                NORD_POOL,
                "get_price_indices_for_date",
                {
                    "config_entry": entry_id,
                    "date": str(day),
                    "areas": source.name,
                    "currency": source.currency,
                    "resolution": 15,
                },
                blocking=True,
                return_response=True,
            )
            points += points_from_list(
                (response or {}).get(source.name),
                _PER_MWH,
                dt_util.get_default_time_zone(),
            )
        return points

    def _tibber(self) -> list[PriceSource]:
        if not self._hass.config_entries.async_entries(TIBBER):
            return []
        return [
            PriceSource(TIBBER, PriceProvider.TIBBER, "Tibber", self._tibber_currency())
        ]

    def _tibber_currency(self) -> str | None:
        registry = er.async_get(self._hass)
        for entry in registry.entities.values():
            if entry.platform != TIBBER or entry.domain != "sensor":
                continue
            state = self._hass.states.get(entry.entity_id)
            unit = state.attributes.get(ATTR_UNIT_OF_MEASUREMENT) if state else None
            if isinstance(unit, str) and unit.lower().endswith("/kwh"):
                return parse_unit(unit).currency
        return None

    async def _async_tibber(self, _source: PriceSource) -> list[PricePoint]:
        start = dt_util.start_of_local_day()
        response = await self._hass.services.async_call(
            TIBBER,
            "get_prices",
            {
                "start": start.isoformat(),
                "end": (start + timedelta(days=2)).isoformat(),
            },
            blocking=True,
            return_response=True,
        )
        homes = (response or {}).get("prices") or {}
        for prices in homes.values():
            points = points_from_list(prices, _PER_KWH, dt_util.get_default_time_zone())
            if points:
                return points
        return []

    def _sensors(self) -> list[PriceSource]:
        timezone = dt_util.get_default_time_zone()
        sources = [
            PriceSource(
                state.entity_id,
                PriceProvider.SENSOR,
                str(state.attributes.get(ATTR_FRIENDLY_NAME) or state.entity_id),
                parse_unit(
                    state.attributes.get(ATTR_UNIT_OF_MEASUREMENT),
                    state.attributes.get("currency"),
                ).currency,
            )
            for state in self._hass.states.async_all("sensor")
            if looks_like_prices(state.attributes, timezone)
        ]
        return sorted(sources, key=lambda source: source.name.casefold())

    async def _async_sensor(self, source: PriceSource) -> list[PricePoint]:
        state = self._hass.states.get(source.id)
        if state is None:
            raise PriceError(f"{source.id} does not exist.")
        if state.state == STATE_UNAVAILABLE:
            raise PriceError(f"{source.id} is unavailable.")
        return points_from_attributes(state.attributes, dt_util.get_default_time_zone())
