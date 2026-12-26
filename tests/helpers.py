from dataclasses import dataclass
from importlib.util import find_spec
from typing import Any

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


def mock_entry(**options) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: [OUTDOOR],
            INDOOR_TEMPERATURE_SENSOR: [INDOOR],
        },
        options=options,
    )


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


__all__ = [
    "ATTRIBUTES",
    "DEVICE",
    "INDOOR",
    "OUTDOOR",
    "MockConfigEntry",
    "async_fire_time_changed",
    "end_sensor_cooldown",
    "mock_entry",
    "next_plan",
]
