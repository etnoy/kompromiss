from __future__ import annotations

from dataclasses import dataclass

import voluptuous as vol
from homeassistant.components.number import NumberEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .api.settings import SETTINGS_BY_KEY, validate_settings
from .const import (
    DEFAULT_MAXIMUM_INDOOR_TEMPERATURE,
    DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
    DEFAULT_TARGET_TEMPERATURE,
    DOMAIN,
)
from .device import EntryEntity


@dataclass
class NumberConfig:
    unique_id: str
    storage_key: str
    default_value: float
    step: float
    translation_key: str
    unit_of_measurement: str | None = None
    mode: str = "auto"


NUMBER_ENTITIES = [
    NumberConfig(
        unique_id="kompromiss_target_temperature",
        storage_key="target_temperature",
        default_value=DEFAULT_TARGET_TEMPERATURE,
        step=0.1,
        translation_key="target_temperature",
        unit_of_measurement="°C",
    ),
    NumberConfig(
        unique_id="kompromiss_minimum_indoor_temperature",
        storage_key="minimum_indoor_temperature",
        default_value=DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
        step=0.1,
        translation_key="minimum_indoor_temperature",
        unit_of_measurement="°C",
    ),
    NumberConfig(
        unique_id="kompromiss_maximum_indoor_temperature",
        storage_key="maximum_indoor_temperature",
        default_value=DEFAULT_MAXIMUM_INDOOR_TEMPERATURE,
        step=0.1,
        translation_key="maximum_indoor_temperature",
        unit_of_measurement="°C",
    ),
]


async def async_setup_entry(
    _hass: HomeAssistant,
    config_entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
):
    async_add_entities(
        [KompromissNumber(config_entry, config) for config in NUMBER_ENTITIES]
    )


class KompromissNumber(NumberEntity, EntryEntity):
    def __init__(self, config_entry: ConfigEntry, config: NumberConfig):
        self._unique_key = config.unique_id
        super().__init__(config_entry)
        self._config = config
        self._attr_translation_key = config.translation_key
        limits = SETTINGS_BY_KEY[config.storage_key]
        self._attr_native_min_value = limits.minimum
        self._attr_native_max_value = limits.maximum
        self._attr_native_step = config.step
        self._attr_mode = config.mode
        if config.unit_of_measurement:
            self._attr_native_unit_of_measurement = config.unit_of_measurement

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()

        self.async_on_remove(
            self._config_entry.add_update_listener(self._async_update_listener)
        )

    @callback
    async def _async_update_listener(
        self,
        _hass: HomeAssistant,
        _config_entry: ConfigEntry,
    ) -> None:
        self.async_write_ha_state()

    @property
    def native_value(self) -> float:
        return self._config_entry.options.get(
            self._config.storage_key, self._config.default_value
        )

    async def async_set_native_value(self, value: float) -> None:
        try:
            new_options = validate_settings(
                {self._config.storage_key: value}, dict(self._config_entry.options)
            )
        except vol.Invalid as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key=err.error_message
            ) from err

        self.hass.config_entries.async_update_entry(
            self._config_entry, options=new_options
        )
        self.async_write_ha_state()
