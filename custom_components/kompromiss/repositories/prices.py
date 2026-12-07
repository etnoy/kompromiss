"""Electricity prices from Nord Pool, Tibber or a price sensor.

Three kinds of source, all chosen by the user:

- The official Nord Pool integration, one source per price area it is set up
  for. Prices are spot prices per MWh, read through its action.
- The official Tibber integration. Prices are what the home pays per kWh,
  with taxes, read through its action.
- Any sensor that keeps timed prices in its attributes, such as Nordpool from
  HACS, Energi Data Service or ENTSO-e. Its unit says how to scale them.

Each source's prices go through price_data.quarter_hours, so the plan gets
the same unbroken row of quarter-hour prices per kWh whatever the provider.
"""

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
# The key the official Nord Pool integration stores its price areas under.
NORD_POOL_AREAS: Final = "areas"
TIBBER: Final = "tibber"
# Nord Pool quotes per MWh; the plan works in kWh.
_PER_MWH: Final = PriceUnit(1 / 1000, None)
_PER_KWH: Final = PriceUnit(1.0, None)


def nord_pool_id(area: str) -> str:
    """The setting value for one Nord Pool area."""
    return f"{NORD_POOL}:{area}"


class PriceRepository:
    """The price sources there are, and the prices of the chosen one."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def sources(self) -> list[PriceSource]:
        """Every source the user can choose: Nord Pool areas, Tibber, price sensors."""
        return [
            *(source for source, _ in self._nord_pool_areas()),
            *self._tibber(),
            *self._sensors(),
        ]

    def source(self, source_id: str | None) -> PriceSource | None:
        """The chosen source, or None when nothing is chosen or it is gone.

        A chosen sensor is returned even before it exists, so the panel and
        the error say which one is missing; sensors often load after
        Kompromiss.
        """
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
        """Prices for the next 24 hours in 15-minute steps, per kWh.

        The row starts at the quarter hour that is going on now and stops at
        the first one the source has no price for. Raises PriceError when no
        source is chosen or it does not answer.
        """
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

    # Nord Pool

    def _nord_pool_areas(self) -> list[tuple[PriceSource, str]]:
        """Each area with the config entry that has it."""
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
            # A mapping keyed by area: {"SE3": [{start, end, price}, ...]}.
            points += points_from_list(
                (response or {}).get(source.name),
                _PER_MWH,
                dt_util.get_default_time_zone(),
            )
        return points

    # Tibber

    def _tibber(self) -> list[PriceSource]:
        if not self._hass.config_entries.async_entries(TIBBER):
            return []
        return [
            PriceSource(TIBBER, PriceProvider.TIBBER, "Tibber", self._tibber_currency())
        ]

    def _tibber_currency(self) -> str | None:
        """The currency of Tibber's price sensor, such as SEK from "SEK/kWh"."""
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
        # {"prices": {"<home>": [{start_time, price}, ...]}}, with the price
        # per kWh. Kompromiss heats one home, so it takes the first with
        # prices.
        homes = (response or {}).get("prices") or {}
        for prices in homes.values():
            points = points_from_list(prices, _PER_KWH, dt_util.get_default_time_zone())
            if points:
                return points
        return []

    # Price sensors

    def _sensors(self) -> list[PriceSource]:
        """Sensors with timed prices in their attributes, by name."""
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
