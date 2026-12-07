"""Read entity states and look up sensors in Home Assistant's registries."""

from __future__ import annotations

from math import isfinite
from typing import Final

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from ..const import DOMAIN
from ..models import EntityReading, TemperatureSensor

_TEMPERATURE_UNITS: Final = {"°C", "°F", "K"}


def value(state: State | None) -> float | None:
    """Return a state as a finite number, or None."""
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    try:
        number = float(state.state)
    except ValueError:
        return None
    return number if isfinite(number) else None


class EntityRepository:
    """Current states of Home Assistant entities."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def value(self, entity_id: str | None) -> float | None:
        """The entity's state as a finite number, or None."""
        return value(self._state(entity_id))

    def reading(self, entity_id: str | None) -> EntityReading | None:
        """The entity's name and state, or None when it does not exist."""
        state = self._state(entity_id)
        if state is None:
            return None
        return EntityReading(state.entity_id, state.name, state.state, value(state))

    def exists(self, entity_id: str) -> bool:
        return self._state(entity_id) is not None

    def temperature_sensors(self) -> list[TemperatureSensor]:
        """Sensors that report a temperature, sorted by name.

        Kompromiss's own sensors are left out: they are what it sends, not
        readings to plan from.
        """
        entities = er.async_get(self._hass)
        devices = dr.async_get(self._hass)
        areas = ar.async_get(self._hass)
        sensors = []
        for state in self._hass.states.async_all("sensor"):
            unit = state.attributes.get("unit_of_measurement")
            if (
                state.attributes.get("device_class") != "temperature"
                and unit not in _TEMPERATURE_UNITS
            ):
                continue
            entry = entities.async_get(state.entity_id)
            if entry and entry.platform == DOMAIN:
                continue
            area_id = entry.area_id if entry else None
            if area_id is None and entry and entry.device_id:
                device = devices.async_get(entry.device_id)
                area_id = device.area_id if device else None
            area = areas.async_get_area(area_id) if area_id else None
            sensors.append(
                TemperatureSensor(
                    entity_id=state.entity_id,
                    name=state.name,
                    state=state.state,
                    unit=unit,
                    area=area.name if area else None,
                )
            )
        return sorted(sensors, key=lambda sensor: sensor.name.casefold())

    def _state(self, entity_id: str | None) -> State | None:
        return self._hass.states.get(entity_id) if entity_id else None
