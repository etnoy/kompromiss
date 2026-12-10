from __future__ import annotations

from math import isfinite
from typing import Final

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er

from ..const import DOMAIN
from ..models import EntityReading, PowerSensor, TemperatureSensor

_TEMPERATURE_UNITS: Final = {"°C", "°F", "K"}
_WATTS: Final = {"W": 1.0, "kW": 1000.0, "MW": 1_000_000.0}


def value(state: State | None) -> float | None:
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    try:
        number = float(state.state)
    except ValueError:
        return None
    return number if isfinite(number) else None


class EntityRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def value(self, entity_id: str | None) -> float | None:
        return value(self._state(entity_id))

    def watts(self, entity_id: str | None) -> float | None:
        number = value(self._state(entity_id))
        scale = self.watt_scale(entity_id) if entity_id else None
        return None if number is None or scale is None else number * scale

    def watt_scale(self, entity_id: str) -> float | None:
        state = self._state(entity_id)
        if state is None:
            return None
        return _WATTS.get(state.attributes.get("unit_of_measurement") or "W")

    def reading(self, entity_id: str | None) -> EntityReading | None:
        state = self._state(entity_id)
        if state is None:
            return None
        return EntityReading(state.entity_id, state.name, state.state, value(state))

    def exists(self, entity_id: str) -> bool:
        return self._state(entity_id) is not None

    def temperature_sensors(self) -> list[TemperatureSensor]:
        return [
            TemperatureSensor(*found)
            for found in self._sensors("temperature", _TEMPERATURE_UNITS)
        ]

    def power_sensors(self) -> list[PowerSensor]:
        return [PowerSensor(*found) for found in self._sensors("power", set(_WATTS))]

    def _sensors(
        self, device_class: str, units: set[str]
    ) -> list[tuple[str, str, str, str | None, str | None]]:
        entities = er.async_get(self._hass)
        devices = dr.async_get(self._hass)
        areas = ar.async_get(self._hass)
        sensors = []
        for state in self._hass.states.async_all("sensor"):
            unit = state.attributes.get("unit_of_measurement")
            if state.attributes.get("device_class") != device_class and (
                unit not in units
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
                (
                    state.entity_id,
                    state.name,
                    state.state,
                    unit,
                    area.name if area else None,
                )
            )
        return sorted(sensors, key=lambda sensor: sensor[1].casefold())

    def _state(self, entity_id: str | None) -> State | None:
        return self._hass.states.get(entity_id) if entity_id else None
