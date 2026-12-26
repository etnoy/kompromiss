from importlib.util import find_spec

import pytest
from homeassistant.core import ServiceCall
from homeassistant.setup import async_setup_component

from tests.helpers import ATTRIBUTES, DEVICE

LEGACY_PLUGIN = find_spec("pytest_homeassistant") is None

pytest_plugins = ["pytest_homeassistant_custom_component"] if LEGACY_PLUGIN else []


@pytest.fixture(autouse=True)
def custom_integrations(request):
    if LEGACY_PLUGIN:
        if "recorder_mock" in request.fixturenames:
            request.getfixturevalue("recorder_mock")
        request.getfixturevalue("enable_custom_integrations")


@pytest.fixture
async def device(hass):
    calls: list[float] = []
    assert await async_setup_component(hass, "number", {})

    async def set_value(call: ServiceCall) -> None:
        value = float(call.data["value"])
        calls.append(value)
        hass.states.async_set(call.data["entity_id"], str(value), ATTRIBUTES)

    hass.services.async_register("number", "set_value", set_value)
    hass.states.async_set(DEVICE, "10.0", ATTRIBUTES)
    return calls
