"""Electricity prices from the official Nord Pool integration."""

from __future__ import annotations

import logging
from datetime import date, timedelta
from typing import Any, Final

from homeassistant.const import CONF_CURRENCY
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util import dt as dt_util

from ..error import PriceError
from ..models import ElectricityPriceData, PriceSource

_LOGGER: Final = logging.getLogger(__name__)

NORD_POOL: Final = "nordpool"
# The key the official Nord Pool integration stores its price areas under.
NORD_POOL_AREAS: Final = "areas"


class PriceRepository:
    """Price areas and prices from Nord Pool's own setup."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def sources(self) -> list[PriceSource]:
        """Every price area the Nord Pool integration is set up for, in setup order."""
        return [
            PriceSource(entry.entry_id, area, entry.data[CONF_CURRENCY])
            for entry in self._hass.config_entries.async_entries(NORD_POOL)
            for area in entry.data.get(NORD_POOL_AREAS, [])
        ]

    def source(self, area: str | None) -> PriceSource | None:
        """The chosen area, or the first one Nord Pool has when none is chosen.

        A chosen area that Nord Pool no longer has also falls back to the
        first, so prices keep coming after the user changes the Nord Pool setup.
        """
        sources = self.sources()
        for source in sources:
            if source.area == area:
                return source
        return sources[0] if sources else None

    async def async_next_24h(
        self, area: str | None = None
    ) -> list[ElectricityPriceData]:
        """Prices for the next 24 hours in 15-minute steps.

        The area and currency come from Nord Pool's own setup; `area` only
        picks between areas when it has several. Raises PriceError when there
        is no area or Nord Pool does not answer.
        """
        source = self.source(area)
        if source is None:
            raise PriceError(
                "No Nord Pool price area found. Set up the official Nord Pool "
                "integration (not the HACS one)."
            )
        _LOGGER.debug(
            "Fetching electricity prices for area=%s, currency=%s",
            source.area,
            source.currency,
        )
        try:
            return await self._async_next_24h(source)
        except (HomeAssistantError, KeyError, TypeError, ValueError) as err:
            raise PriceError(str(err) or type(err).__name__) from err

    async def _async_next_24h(self, source: PriceSource) -> list[ElectricityPriceData]:
        now = dt_util.utcnow()
        end = now + timedelta(hours=24)

        today = await self._async_fetch(source, dt_util.now().date())
        tomorrow = await self._async_fetch(
            source, (dt_util.now() + timedelta(days=1)).date()
        )

        # Response shape is a mapping keyed by area, e.g. {"FI": [{start, end, price}, ...]}
        points = (today.get(source.area) or []) + (tomorrow.get(source.area) or [])

        # Keep only points that start within [now, now+24h)
        out = []
        for point in points:
            start = dt_util.parse_datetime(point["start"])
            if start is None:
                continue
            start_utc = dt_util.as_utc(start)
            if now <= start_utc < end:
                out.append(
                    ElectricityPriceData(
                        start_utc.isoformat(),
                        point.get("end"),
                        # The service gives the price per MWh, as Nord Pool
                        # quotes it. The plan works in kWh.
                        float(point["price"]) / 1000,
                    )
                )

        out.sort(key=lambda price: price.start_time)
        _LOGGER.debug("Fetched electricity prices: %s", out)
        return out

    async def _async_fetch(self, source: PriceSource, day: date) -> dict[str, Any]:
        service_data = {
            "config_entry": source.entry_id,
            "date": str(day),
            "areas": source.area,
            "currency": source.currency,
            # For 15-min markets:
            "resolution": 15,
        }
        _LOGGER.debug("Fetching electricity prices with data: %s", service_data)
        response = await self._hass.services.async_call(
            NORD_POOL,
            "get_price_indices_for_date",
            service_data,
            blocking=True,
            return_response=True,
        )
        return response or {}
