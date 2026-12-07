"""Switch that pauses Kompromiss and hands the heat pump back to its heat curve."""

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
from .device import ensure_device


async def async_setup_entry(
    hass: HomeAssistant,
    config_entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    ensure_device(hass, config_entry)
    controller = hass.data[DOMAIN][config_entry.entry_id]
    async_add_entities([EnabledSwitch(config_entry, controller)])


class EnabledSwitch(SwitchEntity, RestoreEntity):
    """On sends the plan to the heat pump. Off pauses Kompromiss.

    While paused Kompromiss keeps planning and learning, and the heat pump gets
    the real outdoor temperature. The switch remembers its position across
    restarts; the controller starts after the switch has restored it.
    """

    _attr_has_entity_name = True
    _attr_name = "Enabled"
    _attr_unique_id = "kompromiss_enabled"
    _attr_translation_key = "enabled"

    def __init__(
        self, config_entry: ConfigEntry, controller: TemperatureController
    ) -> None:
        self._config_entry = config_entry
        self._controller = controller

    @property
    def device_info(self):
        return {"identifiers": {(DOMAIN, self._config_entry.entry_id)}}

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
