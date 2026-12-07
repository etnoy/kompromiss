"""Helpers shared by tests on either HA test plugin."""

from importlib.util import find_spec

from custom_components.kompromiss.const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    DOMAIN,
    INDOOR_TEMPERATURE_SENSOR,
)

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import MockConfigEntry
else:
    from pytest_homeassistant_custom_component.common import MockConfigEntry

OUTDOOR = "sensor.outdoor"
INDOOR = "sensor.indoor"


def mock_entry(**options) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: OUTDOOR,
            INDOOR_TEMPERATURE_SENSOR: [INDOOR],
        },
        options=options,
    )


__all__ = ["INDOOR", "OUTDOOR", "MockConfigEntry", "mock_entry"]
