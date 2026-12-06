"""Run the integration inside a real Home Assistant.

Home Assistant 2026.11 and later ship their own test plugin, pytest-homeassistant.
Older lanes use pytest-homeassistant-custom-component, which it replaced.
"""

from importlib.util import find_spec

import pytest

LEGACY_PLUGIN = find_spec("pytest_homeassistant") is None

# The core plugin registers itself; the legacy plugin has to be named.
pytest_plugins = ["pytest_homeassistant_custom_component"] if LEGACY_PLUGIN else []


@pytest.fixture(autouse=True)
def custom_integrations(request):
    """Let HA discover custom_components/kompromiss from this checkout."""
    # The core plugin's hass fixture already does this.
    if LEGACY_PLUGIN:
        request.getfixturevalue("enable_custom_integrations")
