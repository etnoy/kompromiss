"""Check and save what the panel changes: the settings and the sensors.

Saving the options makes Home Assistant tell the controller, which plans
again with them. Saving the sensors does not, so the caller passes them on to
the controller once they are saved.
"""

from __future__ import annotations

from typing import Any

import voluptuous as vol

from ..const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    INDOOR_TEMPERATURE_SENSOR,
    OUTPUT_ENTITY,
    REPORTED_TEMPERATURE_SENSOR,
    SUPPLY_TEMPERATURE_SENSOR,
    WEATHER_ENTITY,
)
from ..contracts import EntityCatalog, EntryStore, WeatherCatalog
from ..error import EntryNotFoundError
from ..models import EntryConfig, SaveResult, TemperatureSensor
from ..settings import current_settings, validate_settings


class SettingsService:
    """Validates the panel's changes and saves them to the config entry."""

    def __init__(
        self, entries: EntryStore, entities: EntityCatalog, weather: WeatherCatalog
    ) -> None:
        self._entries = entries
        self._entities = entities
        self._weather = weather

    def temperature_sensors(self) -> list[TemperatureSensor]:
        """The sensors the panel offers to plan from."""
        return self._entities.temperature_sensors()

    def save_settings(self, entry_id: str, changes: dict[str, Any]) -> SaveResult:
        """Merge these changes into the entry's options if they are all valid.

        Raises EntryNotFoundError when there is no such entry.
        """
        entry = self._entry(entry_id)
        try:
            options = validate_settings(changes, entry.options)
            self._check_entities(changes)
        except vol.Invalid as err:
            return SaveResult(
                False,
                field=str(err.path[0]) if err.path else None,
                error=err.error_message,
            )
        self._entries.save_options(entry_id, options)
        return SaveResult(True, settings=current_settings(options))

    def save_sensors(
        self, entry_id: str, outdoor: str, indoor: list[str]
    ) -> SaveResult:
        """Save the outdoor sensor and the indoor sensors the plan follows.

        Raises EntryNotFoundError when there is no such entry.
        """
        self._entry(entry_id)
        if error := self._sensors_error(outdoor, indoor):
            field, message = error
            return SaveResult(False, field=field, error=message)
        self._entries.save_data(
            entry_id,
            {
                ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: outdoor,
                INDOOR_TEMPERATURE_SENSOR: indoor,
            },
        )
        return SaveResult(True)

    def _entry(self, entry_id: str) -> EntryConfig:
        if (entry := self._entries.get(entry_id)) is None:
            raise EntryNotFoundError(entry_id)
        return entry

    def _check_entities(self, changes: dict[str, Any]) -> None:
        """Raise vol.Invalid when a chosen entity is missing or the wrong kind."""
        temperatures = self._temperature_ids()
        for key in (SUPPLY_TEMPERATURE_SENSOR, REPORTED_TEMPERATURE_SENSOR):
            chosen = changes.get(key)
            if chosen and chosen not in temperatures:
                raise vol.Invalid("not_a_sensor", path=[key])
        output = changes.get(OUTPUT_ENTITY)
        if output and not self._entities.exists(output):
            raise vol.Invalid("no_such_entity", path=[OUTPUT_ENTITY])
        weather = changes.get(WEATHER_ENTITY)
        if weather:
            if not self._entities.exists(weather):
                raise vol.Invalid("no_such_entity", path=[WEATHER_ENTITY])
            if not self._weather.has_hourly_forecast(weather):
                raise vol.Invalid("no_hourly_forecast", path=[WEATHER_ENTITY])

    def _sensors_error(self, outdoor: str, indoor: list[str]) -> tuple[str, str] | None:
        """The field and error that stop these sensors being saved, if any."""
        if not indoor:
            return "indoor", "sensor_required"
        available = self._temperature_ids()
        if outdoor not in available:
            return "outdoor", "not_a_sensor"
        if any(entity_id not in available for entity_id in indoor):
            return "indoor", "not_a_sensor"
        if outdoor in indoor:
            return "indoor", "same_sensor"
        return None

    def _temperature_ids(self) -> set[str]:
        return {sensor.entity_id for sensor in self._entities.temperature_sensors()}
