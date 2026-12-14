from importlib.util import find_spec

import pytest

LEGACY_PLUGIN = find_spec("pytest_homeassistant") is None

pytest_plugins = ["pytest_homeassistant_custom_component"] if LEGACY_PLUGIN else []


@pytest.fixture(autouse=True)
def custom_integrations(request):
    if LEGACY_PLUGIN:
        if "recorder_mock" in request.fixturenames:
            request.getfixturevalue("recorder_mock")
        request.getfixturevalue("enable_custom_integrations")
