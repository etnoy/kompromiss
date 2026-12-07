from __future__ import annotations

import logging
from dataclasses import dataclass
from datetime import timedelta
from typing import Final

from homeassistant.const import CONF_CURRENCY
from homeassistant.core import HomeAssistant
from homeassistant.util import dt as dt_util

_LOGGER: Final = logging.getLogger(__name__)

NORD_POOL: Final = "nordpool"
# The key the official Nord Pool integration stores its price areas under.
NORD_POOL_AREAS: Final = "areas"


@dataclass(frozen=True)
class PriceSource:
    """One price area of the official Nord Pool integration."""

    entry_id: str
    area: str
    currency: str


def nord_pool_sources(hass: HomeAssistant) -> list[PriceSource]:
    """Every price area the Nord Pool integration is set up for, in setup order."""
    return [
        PriceSource(entry.entry_id, area, entry.data[CONF_CURRENCY])
        for entry in hass.config_entries.async_entries(NORD_POOL)
        for area in entry.data.get(NORD_POOL_AREAS, [])
    ]


def price_source(hass: HomeAssistant, area: str | None) -> PriceSource | None:
    """The chosen area, or the first one Nord Pool has when none is chosen.

    A chosen area that Nord Pool no longer has also falls back to the first,
    so prices keep coming after the user changes the Nord Pool setup.
    """
    sources = nord_pool_sources(hass)
    for source in sources:
        if source.area == area:
            return source
    return sources[0] if sources else None


class ElectricityPriceData:
    """Class to fetch electricity price data from Nordpool."""

    def __init__(self, start_time: str, end_time: str, price: float):
        self.start_time: str = start_time
        self.end_time: str = end_time
        self.price: float = price

    def __repr__(self):
        return f"Price is {self.price} from {self.start_time} to {self.end_time}"


async def fetch_next_24h_prices_15m(
    hass: HomeAssistant, *, area: str | None = None
) -> list[ElectricityPriceData]:
    """Prices for the next 24 hours from the official Nord Pool integration.

    The area and currency come from Nord Pool's own setup; `area` only picks
    between areas when it has several.
    """
    source = price_source(hass, area)
    if source is None:
        raise RuntimeError(
            "No Nord Pool price area found. Set up the official Nord Pool "
            "integration (not the HACS one)."
        )
    _LOGGER.debug(
        "Fetching electricity prices for area=%s, currency=%s",
        source.area,
        source.currency,
    )

    now = dt_util.utcnow()
    end = now + timedelta(hours=24)

    async def _fetch(date):
        service_data = {
            "config_entry": source.entry_id,
            "date": str(date),
            "areas": source.area,
            "currency": source.currency,
            # For 15-min markets:
            "resolution": 15,
        }

        _LOGGER.debug("Fetching electricity prices with data: %s", service_data)

        return await hass.services.async_call(
            NORD_POOL,
            "get_price_indices_for_date",
            service_data,
            blocking=True,
            return_response=True,
        )

    today_resp = await _fetch(dt_util.now().date())
    tomorrow_resp = await _fetch((dt_util.now() + timedelta(days=1)).date())

    # Response shape is a mapping keyed by area, e.g. {"FI": [{start, end, price}, ...]}
    points = (today_resp.get(source.area) or []) + (
        tomorrow_resp.get(source.area) or []
    )

    # Keep only points that start within [now, now+24h)
    out = []
    for p in points:
        start = dt_util.parse_datetime(p["start"])
        if start is None:
            continue
        start_utc = dt_util.as_utc(start)
        if now <= start_utc < end:
            out.append(
                ElectricityPriceData(
                    start_utc.isoformat(),
                    p.get("end"),
                    # The service gives the price per MWh, as Nord Pool
                    # quotes it. The plan works in kWh.
                    float(p["price"]) / 1000,
                )
            )

    out.sort(key=lambda x: x.start_time)
    _LOGGER.debug("Fetched electricity prices: %s", out)
    return out
