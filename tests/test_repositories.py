"""The repositories turn Home Assistant states and errors into plain data."""

import pytest
from homeassistant.core import ServiceCall
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers import entity_registry as er

from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.error import OutputError
from custom_components.kompromiss.models import (
    EntityReading,
    NumberState,
    TemperatureSensor,
)
from custom_components.kompromiss.repositories import (
    EntityRepository,
    HeatPumpRepository,
)

DEVICE = "number.ohmigo_temperature_set"


@pytest.mark.parametrize(
    ("state", "expected"),
    [
        ("21.5", 21.5),
        ("unknown", None),
        ("unavailable", None),
        ("warm", None),
        ("nan", None),
        ("inf", None),
    ],
)
async def test_readings_are_finite_numbers_or_none(hass, state, expected):
    hass.states.async_set("sensor.indoor", state)

    assert EntityRepository(hass).value("sensor.indoor") == expected


async def test_a_reading_carries_the_name_and_raw_state(hass):
    hass.states.async_set("sensor.indoor", "unknown", {"friendly_name": "Hallway"})
    entities = EntityRepository(hass)

    assert entities.reading("sensor.indoor") == EntityReading(
        "sensor.indoor", "Hallway", "unknown", None
    )
    assert entities.reading("sensor.missing") is None
    assert entities.reading(None) is None
    assert entities.value(None) is None
    assert entities.exists("sensor.indoor")
    assert not entities.exists("sensor.missing")


async def test_temperature_sensors_leave_out_other_sensors_and_our_own(hass):
    hass.states.async_set(
        "sensor.outdoor",
        "-2.0",
        {"friendly_name": "outdoor", "device_class": "temperature"},
    )
    hass.states.async_set(
        "sensor.attic", "12", {"friendly_name": "Attic", "unit_of_measurement": "°C"}
    )
    hass.states.async_set(
        "sensor.humidity",
        "40",
        {"friendly_name": "Humidity", "unit_of_measurement": "%"},
    )
    own = er.async_get(hass).async_get_or_create(
        "sensor", DOMAIN, "simulated", suggested_object_id="kompromiss_simulated"
    )
    hass.states.async_set(own.entity_id, "-5.0", {"device_class": "temperature"})

    assert EntityRepository(hass).temperature_sensors() == [
        TemperatureSensor("sensor.attic", "Attic", "12", "°C", None),
        TemperatureSensor("sensor.outdoor", "outdoor", "-2.0", None, None),
    ]


async def test_the_device_is_read_with_its_range(hass):
    hass.states.async_set(DEVICE, "3.0", {"min": -40, "max": 40, "step": 0.5})
    device = HeatPumpRepository(hass)

    assert device.read(DEVICE) == NumberState(3.0, -40.0, 40.0, 0.5)
    hass.states.async_set(DEVICE, "unavailable")
    assert device.read(DEVICE) is None
    assert device.read("number.missing") is None


async def test_a_refused_value_becomes_an_output_error(hass):
    async def refuse(_call: ServiceCall) -> None:
        raise HomeAssistantError("Device is offline")

    hass.services.async_register("number", "set_value", refuse)

    with pytest.raises(OutputError, match="Device is offline"):
        await HeatPumpRepository(hass).async_set(DEVICE, 1.0)
