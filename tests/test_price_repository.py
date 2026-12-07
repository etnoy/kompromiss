"""PriceRepository reads prices from the official Nord Pool integration's own setup."""

from datetime import timedelta

import pytest
from homeassistant.core import SupportsResponse
from homeassistant.util import dt as dt_util

from custom_components.kompromiss.error import PriceError
from custom_components.kompromiss.models import PriceSource
from custom_components.kompromiss.repositories import PriceRepository
from tests.helpers import MockConfigEntry


def _nord_pool(hass, areas, currency="SEK") -> MockConfigEntry:
    entry = MockConfigEntry(
        domain="nordpool", data={"areas": areas, "currency": currency}
    )
    entry.add_to_hass(hass)
    return entry


async def test_areas_and_currency_come_from_nord_pool(hass):
    first = _nord_pool(hass, ["SE3", "SE4"])
    second = _nord_pool(hass, ["FI"], currency="EUR")

    prices = PriceRepository(hass)
    assert prices.sources() == [
        PriceSource(first.entry_id, "SE3", "SEK"),
        PriceSource(first.entry_id, "SE4", "SEK"),
        PriceSource(second.entry_id, "FI", "EUR"),
    ]
    assert prices.source("FI") == PriceSource(second.entry_id, "FI", "EUR")
    # No choice, or one Nord Pool no longer has, falls back to the first area.
    assert prices.source("").area == "SE3"
    assert prices.source("DK1").area == "SE3"


async def test_no_nord_pool_means_no_source(hass):
    prices = PriceRepository(hass)
    assert prices.source("SE3") is None
    with pytest.raises(PriceError, match="Nord Pool"):
        await prices.async_next_24h("SE3")


async def test_prices_are_read_per_kwh(hass):
    entry = _nord_pool(hass, ["SE3"])
    start = dt_util.utcnow().replace(second=0, microsecond=0) + timedelta(minutes=15)
    calls = []

    async def prices(call):
        calls.append(dict(call.data))
        if len(calls) > 1:
            return {"SE3": []}
        return {
            "SE3": [
                {
                    "start": (start + timedelta(minutes=15 * step)).isoformat(),
                    "end": (start + timedelta(minutes=15 * (step + 1))).isoformat(),
                    # Nord Pool quotes per MWh.
                    "price": 1500.0 + 100 * step,
                }
                for step in range(2)
            ]
        }

    hass.services.async_register(
        "nordpool",
        "get_price_indices_for_date",
        prices,
        supports_response=SupportsResponse.ONLY,
    )

    result = await PriceRepository(hass).async_next_24h()

    assert [point.price for point in result] == [1.5, 1.6]
    assert calls[0]["config_entry"] == entry.entry_id
    assert calls[0]["areas"] == "SE3"
    assert calls[0]["currency"] == "SEK"


async def test_nord_pool_failures_become_price_errors(hass):
    _nord_pool(hass, ["SE3"])
    start = dt_util.utcnow() + timedelta(minutes=15)

    async def broken(_call):
        return {"SE3": [{"start": start.isoformat()}]}

    hass.services.async_register(
        "nordpool",
        "get_price_indices_for_date",
        broken,
        supports_response=SupportsResponse.ONLY,
    )

    # A point without a price is Nord Pool's problem, reported as a PriceError.
    with pytest.raises(PriceError):
        await PriceRepository(hass).async_next_24h("SE3")


async def test_a_missing_nord_pool_action_becomes_a_price_error(hass):
    _nord_pool(hass, ["SE3"])

    with pytest.raises(PriceError):
        await PriceRepository(hass).async_next_24h("SE3")
