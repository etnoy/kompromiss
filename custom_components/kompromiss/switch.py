from __future__ import annotations

from typing import Any

from homeassistant.components.switch import SwitchEntity
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import STATE_OFF
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback
from homeassistant.helpers.restore_state import RestoreEntity

from .const import DOMAIN
from .controller import TemperatureController
from .device import EntryEntity, ensure_device


async def async_setup_entry(
    hass: HomeAssistant,
    config_entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    ensure_device(hass, config_entry)
    controller = hass.data[DOMAIN][config_entry.entry_id]
    async_add_entities([EnabledSwitch(config_entry, controller)])


class EnabledSwitch(SwitchEntity, RestoreEntity, EntryEntity):
    _attr_name = "Enabled"
    _unique_key = "kompromiss_enabled"
    _attr_translation_key = "enabled"

    def __init__(
        self, config_entry: ConfigEntry, controller: TemperatureController
    ) -> None:
        super().__init__(config_entry)
        self._controller = controller

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        last = await self.async_get_last_state()
        if last is not None and last.state == STATE_OFF:
            await self._controller.async_set_enabled(False)

    @property
    def is_on(self) -> bool:
        return self._controller.planning.enabled

    async def async_turn_on(self, **kwargs: Any) -> None:
        await self._controller.async_set_enabled(True)
        self.async_write_ha_state()

    async def async_turn_off(self, **kwargs: Any) -> None:
        await self._controller.async_set_enabled(False)
        self.async_write_ha_state()
