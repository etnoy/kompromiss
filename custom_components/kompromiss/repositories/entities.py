from __future__ import annotations

from collections.abc import Iterable
from dataclasses import replace
from math import isfinite
from typing import Final

from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN, UnitOfTemperature
from homeassistant.core import HomeAssistant, State
from homeassistant.helpers import area_registry as ar
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers import entity_registry as er
from homeassistant.util.unit_conversion import TemperatureConverter

from ..const import DOMAIN
from ..models import (
    CompressorSensor,
    EntityReading,
    OnOffEntity,
    PowerSensor,
    TemperatureSensor,
)

_CONVERTED_UNITS: Final = {UnitOfTemperature.FAHRENHEIT, UnitOfTemperature.KELVIN}
_TEMPERATURE_UNITS: Final = {UnitOfTemperature.CELSIUS, *_CONVERTED_UNITS}
_WATTS: Final = {"W": 1.0, "kW": 1000.0, "MW": 1_000_000.0}
_ON_OFF_DOMAINS: Final = ("binary_sensor", "switch", "input_boolean")
_SPEEDS: Final = {"%": 0.01, "Hz": 1.0, "kHz": 1000.0, "rpm": 1.0, "RPM": 1.0}
_ON_OFF_READINGS: Final = {"on": 1.0, "off": 0.0}
_NOT_SPEEDS: Final = {"battery", "humidity", "moisture", "power_factor"}


def value(state: State | None) -> float | None:
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    try:
        number = float(state.state)
    except ValueError:
        return None
    return number if isfinite(number) else None


def temperature_unit(state: State | None) -> str:
    unit = state.attributes.get("unit_of_measurement") if state else None
    return unit if unit in _CONVERTED_UNITS else UnitOfTemperature.CELSIUS


def celsius(state: State | None) -> float | None:
    number = value(state)
    unit = temperature_unit(state)
    if number is None or unit == UnitOfTemperature.CELSIUS:
        return number
    return round(
        TemperatureConverter.convert(number, unit, UnitOfTemperature.CELSIUS), 2
    )


class EntityRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def value(self, entity_id: str | None) -> float | None:
        return celsius(self._state(entity_id))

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
        return EntityReading(
            state.entity_id,
            state.name,
            state.state,
            celsius(state),
            state.attributes.get("unit_of_measurement"),
        )

    def exists(self, entity_id: str) -> bool:
        return self._state(entity_id) is not None

    def temperature_sensors(self) -> list[TemperatureSensor]:
        return [
            self._in_celsius(TemperatureSensor(*found))
            for found in self._sensors("temperature", _TEMPERATURE_UNITS)
        ]

    def _in_celsius(self, sensor: TemperatureSensor) -> TemperatureSensor:
        number = self.value(sensor.entity_id)
        if number is None or sensor.unit not in _CONVERTED_UNITS:
            return sensor
        return replace(sensor, state=str(number), unit=UnitOfTemperature.CELSIUS)

    def power_sensors(self) -> list[PowerSensor]:
        return [PowerSensor(*found) for found in self._sensors("power", set(_WATTS))]

    def compressor_sensors(self) -> list[CompressorSensor]:
        speeds = self._entities(
            state
            for state in self._hass.states.async_all("sensor")
            if state.attributes.get("device_class") == "frequency"
            or (
                state.attributes.get("unit_of_measurement") in _SPEEDS
                and state.attributes.get("device_class") not in _NOT_SPEEDS
            )
        )
        switches = self._entities(self._hass.states.async_all(_ON_OFF_DOMAINS))
        return [
            CompressorSensor(*found)
            for found in sorted(
                [*speeds, *switches], key=lambda entity: entity[1].casefold()
            )
        ]

    def compressor_reading(self, entity_id: str | None) -> float | None:
        state = self._state(entity_id)
        if state is None:
            return None
        if state.domain in _ON_OFF_DOMAINS:
            return _ON_OFF_READINGS.get(state.state)
        number = value(state)
        scale = _SPEEDS.get(state.attributes.get("unit_of_measurement") or "", 1.0)
        return None if number is None else max(number * scale, 0.0)

    def on_off_entities(self) -> list[OnOffEntity]:
        return [
            OnOffEntity(*found[:3], found[4])
            for found in self._entities(self._hass.states.async_all(_ON_OFF_DOMAINS))
        ]

    def _sensors(
        self, device_class: str, units: set[str]
    ) -> list[tuple[str, str, str, str | None, str | None]]:
        return self._entities(
            state
            for state in self._hass.states.async_all("sensor")
            if state.attributes.get("device_class") == device_class
            or state.attributes.get("unit_of_measurement") in units
        )

    def _entities(
        self, states: Iterable[State]
    ) -> list[tuple[str, str, str, str | None, str | None]]:
        entities = er.async_get(self._hass)
        devices = dr.async_get(self._hass)
        areas = ar.async_get(self._hass)
        found = []
        for state in states:
            entry = entities.async_get(state.entity_id)
            if entry and entry.platform == DOMAIN:
                continue
            area_id = entry.area_id if entry else None
            if area_id is None and entry and entry.device_id:
                device = devices.async_get(entry.device_id)
                area_id = device.area_id if device else None
            area = areas.async_get_area(area_id) if area_id else None
            found.append(
                (
                    state.entity_id,
                    state.name,
                    state.state,
                    state.attributes.get("unit_of_measurement"),
                    area.name if area else None,
                )
            )
        return sorted(found, key=lambda entity: entity[1].casefold())

    def _state(self, entity_id: str | None) -> State | None:
        return self._hass.states.get(entity_id) if entity_id else None
