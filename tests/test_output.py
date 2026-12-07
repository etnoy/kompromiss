"""Kompromiss sets a number entity, such as an Ohmigo, to the planned temperature."""

import asyncio

import pytest
from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.core import ServiceCall
from homeassistant.setup import async_setup_component

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.output import OutputSource, fit
from tests.helpers import INDOOR, OUTDOOR, mock_entry

DEVICE = "number.ohmigo_temperature_set"
ATTRIBUTES = {"min": -40.0, "max": 40.0, "step": 0.1, "unit_of_measurement": "°C"}
OPTIONS = {const.PREDICTION_HORIZON: 8, const.OUTPUT_ENTITY: DEVICE}


@pytest.fixture
async def device(hass):
    """A number entity whose set_value records the call and takes the value."""
    calls: list[float] = []
    # Kompromiss loads the number component for its own entities; load it
    # first so the fake action below replaces the real one.
    assert await async_setup_component(hass, "number", {})

    async def set_value(call: ServiceCall) -> None:
        value = float(call.data["value"])
        calls.append(value)
        hass.states.async_set(call.data["entity_id"], str(value), ATTRIBUTES)

    hass.services.async_register("number", "set_value", set_value)
    hass.states.async_set(DEVICE, "10.0", ATTRIBUTES)
    return calls


async def setup(hass, indoor="20.5", **options):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, indoor)
    entry = mock_entry(**(OPTIONS | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry, hass.data[DOMAIN][entry.entry_id]


def test_values_fit_the_entity():
    class State:
        attributes = ATTRIBUTES

    assert fit(State(), 3.14159) == 3.1
    assert fit(State(), -55.0) == -40.0
    assert fit(State(), 41.0) == 40.0


async def test_the_plan_is_sent_to_the_device(hass, device):
    _, controller = await setup(hass)

    planned = controller.state.simulated_outdoor_temperatures[0]["temperature"]
    assert device
    assert device[-1] == pytest.approx(round(planned, 1))
    assert controller.output.source is OutputSource.PLAN
    assert controller.output.sent == device[-1]
    assert float(hass.states.get(DEVICE).state) == device[-1]


async def test_without_a_plan_the_device_gets_the_real_temperature(hass, device):
    _, controller = await setup(hass, indoor=STATE_UNAVAILABLE)

    assert device == [-2.0]
    assert controller.output.source is OutputSource.FALLBACK


async def test_an_unchanged_value_is_not_sent_again(hass, device):
    _, controller = await setup(hass)
    sent = len(device)

    # Within half a step of what the device shows already.
    await controller.output.async_send(device[-1] + 0.04, OutputSource.PLAN)
    assert len(device) == sent


async def test_unloading_hands_the_heat_pump_back(hass, device):
    entry, _ = await setup(hass)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert device[-1] == -2.0


async def test_shutdown_hands_the_heat_pump_back(hass, device):
    _, controller = await setup(hass)

    await controller.async_release()
    assert device[-1] == -2.0


async def test_the_device_is_set_again_when_it_comes_back(hass, device):
    _, controller = await setup(hass)
    planned = device[-1]

    hass.states.async_set(DEVICE, STATE_UNAVAILABLE, ATTRIBUTES)
    await hass.async_block_till_done()
    assert controller.output.error == "unavailable"

    # The device restarts with its own default.
    hass.states.async_set(DEVICE, "15.0", ATTRIBUTES)
    await hass.async_block_till_done()
    await asyncio.sleep(0)
    assert device[-1] == planned
    assert hass.states.get(DEVICE).state == str(planned)


async def test_without_a_device_nothing_is_sent(hass, device):
    _, controller = await setup(hass, **{const.OUTPUT_ENTITY: ""})

    assert device == []
    assert controller.output.entity_id is None
