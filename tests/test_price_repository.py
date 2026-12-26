from datetime import timedelta

import pytest
from homeassistant.core import SupportsResponse
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from custom_components.kompromiss.error import PriceError
from custom_components.kompromiss.models import PriceProvider, PriceSource
from custom_components.kompromiss.repositories import PriceRepository
from tests.helpers import MockConfigEntry

QUARTER = timedelta(minutes=15)


def _now_quarter():
    now = dt_util.utcnow()
    return now.replace(minute=now.minute - now.minute % 15, second=0, microsecond=0)


def _nord_pool(hass, areas, currency="SEK") -> MockConfigEntry:
    entry = MockConfigEntry(
        domain="nordpool", data={"areas": areas, "currency": currency}
    )
    entry.add_to_hass(hass)
    return entry


def _price_sensor(hass, entity_id="sensor.nordpool_kwh_se3", **attributes):
    start = _now_quarter()
    hass.states.async_set(
        entity_id,
        "1.5",
        {
            "friendly_name": "Nordpool SE3",
            "unit_of_measurement": "öre/kWh",
            "currency": "SEK",
            "raw_today": [
                {
                    "start": (start + step * QUARTER).isoformat(),
                    "end": (start + (step + 1) * QUARTER).isoformat(),
                    "value": 150.0 + 10 * step,
                }
                for step in range(2)
            ],
            **attributes,
        },
    )


async def test_every_source_is_listed_but_none_is_chosen(hass):
    _nord_pool(hass, ["SE3", "SE4"])
    MockConfigEntry(domain="tibber", data={}).add_to_hass(hass)
    _price_sensor(hass)
    hass.states.async_set(
        "sensor.forecast",
        "3",
        {"unit_of_measurement": "°C", "data": [{"time": "2026-12-07", "value": 3}]},
    )

    prices = PriceRepository(hass)
    assert prices.sources() == [
        PriceSource("nordpool:SE3", PriceProvider.NORD_POOL, "SE3", "SEK"),
        PriceSource("nordpool:SE4", PriceProvider.NORD_POOL, "SE4", "SEK"),
        PriceSource("tibber", PriceProvider.TIBBER, "Tibber", None),
        PriceSource(
            "sensor.nordpool_kwh_se3", PriceProvider.SENSOR, "Nordpool SE3", "SEK"
        ),
    ]
    assert prices.source("nordpool:SE4").name == "SE4"
    assert prices.source("") is None
    assert prices.source("nordpool:DK1") is None


async def test_without_a_chosen_source_there_are_no_prices(hass):
    _nord_pool(hass, ["SE3"])

    with pytest.raises(PriceError, match="No price source"):
        await PriceRepository(hass).async_next_24h("")
    with pytest.raises(PriceError, match="nordpool:DK1"):
        await PriceRepository(hass).async_next_24h("nordpool:DK1")


async def test_nord_pool_prices_are_read_per_kwh(hass, freezer):
    freezer.move_to("2027-01-15T20:00:00+00:00")
    entry = _nord_pool(hass, ["SE3"])
    start = _now_quarter()
    today = dt_util.now().date()
    days = [str(today), str(today + timedelta(days=1))]
    calls = []

    async def prices(call):
        calls.append(dict(call.data))
        step = days.index(call.data["date"])
        return {
            "SE3": [
                {
                    "start": (start + step * QUARTER).isoformat(),
                    "end": (start + (step + 1) * QUARTER).isoformat(),
                    "price": 1500.0 + 100 * step,
                }
            ]
        }

    hass.services.async_register(
        "nordpool",
        "get_price_indices_for_date",
        prices,
        supports_response=SupportsResponse.ONLY,
    )

    result = await PriceRepository(hass).async_next_24h("nordpool:SE3")

    assert [point.price for point in result] == [1.5, 1.6]
    assert result[0].start_time == start.isoformat()
    assert [call["date"] for call in calls] == days
    assert calls[0]["config_entry"] == entry.entry_id
    assert calls[0]["areas"] == "SE3"
    assert calls[0]["currency"] == "SEK"


async def test_nord_pool_failures_become_price_errors(hass):
    _nord_pool(hass, ["SE3"])

    with pytest.raises(PriceError):
        await PriceRepository(hass).async_next_24h("nordpool:SE3")


async def test_tibber_prices_and_currency(hass):
    entry = MockConfigEntry(domain="tibber", data={})
    entry.add_to_hass(hass)
    registry = er.async_get(hass)
    price_sensor = registry.async_get_or_create(
        "sensor", "tibber", "home-price", config_entry=entry
    )
    hass.states.async_set(
        price_sensor.entity_id, "1.2", {"unit_of_measurement": "NOK/kWh"}
    )
    start = _now_quarter().replace(minute=0)
    calls = []

    async def prices(call):
        calls.append(dict(call.data))
        return {
            "prices": {
                "Cabin": [],
                "Home": [
                    {"start_time": start + timedelta(hours=hour), "price": price}
                    for hour, price in enumerate([1.0, 2.0])
                ],
            }
        }

    hass.services.async_register(
        "tibber", "get_prices", prices, supports_response=SupportsResponse.ONLY
    )

    repository = PriceRepository(hass)
    assert repository.source("tibber").currency == "NOK"
    result = await repository.async_next_24h("tibber")

    expected = [1.0] * 4 + [2.0] * 4
    assert [point.price for point in result] == expected[-len(result) :]
    assert len(result) >= 5
    assert "start" in calls[0]
    assert "end" in calls[0]


async def test_a_price_sensor_is_read_in_its_unit(hass):
    _price_sensor(hass)

    result = await PriceRepository(hass).async_next_24h("sensor.nordpool_kwh_se3")

    assert [point.price for point in result] == [1.5, 1.6]


async def test_a_chosen_sensor_that_is_missing_or_unavailable_is_an_error(hass):
    prices = PriceRepository(hass)

    assert prices.source("sensor.later").provider == PriceProvider.SENSOR
    with pytest.raises(PriceError, match="does not exist"):
        await prices.async_next_24h("sensor.later")

    hass.states.async_set("sensor.later", "unavailable")
    with pytest.raises(PriceError, match="unavailable"):
        await prices.async_next_24h("sensor.later")
