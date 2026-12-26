from __future__ import annotations

import voluptuous as vol
from homeassistant.components.number import NumberEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.exceptions import ServiceValidationError
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .api.settings import SETTINGS_BY_KEY, Setting, validate_settings
from .const import (
    DOMAIN,
    MAXIMUM_INDOOR_TEMPERATURE,
    MINIMUM_INDOOR_TEMPERATURE,
    TARGET_TEMPERATURE,
)
from .device import EntryEntity


async def async_setup_entry(
    _hass: HomeAssistant,
    config_entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
):
    async_add_entities(
        KompromissNumber(config_entry, SETTINGS_BY_KEY[key])
        for key in (
            TARGET_TEMPERATURE,
            MINIMUM_INDOOR_TEMPERATURE,
            MAXIMUM_INDOOR_TEMPERATURE,
        )
    )


class KompromissNumber(NumberEntity, EntryEntity):
    def __init__(self, config_entry: ConfigEntry, setting: Setting):
        self._unique_key = f"kompromiss_{setting.key}"
        super().__init__(config_entry)
        self._setting = setting
        self._attr_translation_key = setting.key
        self._attr_native_min_value = setting.minimum
        self._attr_native_max_value = setting.maximum
        self._attr_native_step = setting.step
        self._attr_native_unit_of_measurement = setting.unit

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
        return self._config_entry.options.get(self._setting.key, self._setting.default)

    async def async_set_native_value(self, value: float) -> None:
        try:
            new_options = validate_settings(
                {self._setting.key: value}, dict(self._config_entry.options)
            )
        except vol.Invalid as err:
            raise ServiceValidationError(
                translation_domain=DOMAIN, translation_key=err.error_message
            ) from err

        self.hass.config_entries.async_update_entry(
            self._config_entry, options=new_options
        )
