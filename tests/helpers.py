import asyncio
from dataclasses import dataclass
from datetime import timedelta
from importlib.util import find_spec
from typing import Any

from homeassistant.helpers import issue_registry as ir
from homeassistant.util import dt as dt_util

from custom_components.kompromiss.const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    DOMAIN,
    INDOOR_TEMPERATURE_SENSOR,
    REPLAN_INTERVAL,
)
from custom_components.kompromiss.controller import SENSOR_COOLDOWN

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import MockConfigEntry, async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import (
        MockConfigEntry,
        async_fire_time_changed,
    )

OUTDOOR = "sensor.outdoor"
INDOOR = "sensor.indoor"
DEVICE = "number.ohmigo_temperature_set"
ATTRIBUTES = {"min": -40.0, "max": 40.0, "step": 0.1, "unit_of_measurement": "°C"}


@dataclass
class FakeSources:
    entities: Any
    prices: Any = None
    weather: Any = None
    learned_model: Any = None


def mock_entry(outdoor=(OUTDOOR,), indoor=(INDOOR,), **options) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: [*outdoor],
            INDOOR_TEMPERATURE_SENSOR: [*indoor],
        },
        options=options,
    )


async def start_entry(hass, entry):
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return hass.data[DOMAIN][entry.entry_id]


async def end_sensor_cooldown(hass, now: float | None = None) -> None:
    later = (now if now is not None else dt_util.utcnow().timestamp()) + (
        SENSOR_COOLDOWN + 1
    )
    async_fire_time_changed(hass, dt_util.utc_from_timestamp(later))
    await hass.async_block_till_done(wait_background_tasks=True)


async def next_plan(hass) -> None:
    later = dt_util.utcnow().timestamp() + REPLAN_INTERVAL + 1
    async_fire_time_changed(hass, dt_util.utc_from_timestamp(later))
    await hass.async_block_till_done(wait_background_tasks=True)


async def wait(hass, freezer, minutes):
    freezer.tick(timedelta(minutes=minutes))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


def issue(hass, entry, key):
    return ir.async_get(hass).async_get_issue(DOMAIN, f"{key}_{entry.entry_id}")


async def receive(client):
    async with asyncio.timeout(30):
        return await client.receive_json()


async def receive_result(client, message_id):
    while True:
        response = await receive(client)
        if response.get("id") == message_id and "result" in response:
            return response["result"]


async def subscribe(client, entry, message_id=1):
    await client.send_json(
        {"id": message_id, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]
    return (await receive(client))["event"]


async def save_settings(client, entry, message_id, settings):
    await client.send_json(
        {
            "id": message_id,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": settings,
        }
    )
    return (await receive(client))["result"]
