"""Whether a room has stayed below the lowest allowed temperature."""

from __future__ import annotations

from typing import Any

from homeassistant.components.binary_sensor import (
    BinarySensorDeviceClass,
    BinarySensorEntity,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers.entity_platform import AddEntitiesCallback

from .const import DOMAIN
from .controller import ControllerState, TemperatureController
from .device import ensure_device


async def async_setup_entry(
    hass: HomeAssistant,
    config_entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    ensure_device(hass, config_entry)
    controller = hass.data[DOMAIN][config_entry.entry_id]
    async_add_entities([ColdRoomSensor(config_entry, controller)])


class ColdRoomSensor(BinarySensorEntity):
    """On while any indoor sensor has stayed below the lowest allowed.

    The plan then holds back no heat (see indoor.ColdRooms). The `rooms`
    attribute names them, for automations that send a notification.
    """

    _attr_has_entity_name = True
    _attr_name = "Room Below Lowest Allowed"
    _attr_unique_id = "kompromiss_cold_room"
    _attr_translation_key = "cold_room"
    _attr_device_class = BinarySensorDeviceClass.COLD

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
        self._controller.async_subscribe_sensor(self._on_update)

    async def async_will_remove_from_hass(self) -> None:
        self._controller.async_unsubscribe_sensor(self._on_update)
        await super().async_will_remove_from_hass()

    def _on_update(self, _state: ControllerState) -> None:
        self.schedule_update_ha_state()

    @property
    def is_on(self) -> bool:
        return bool(self._controller.planning.state.cold_rooms)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        planning = self._controller.planning
        return {
            "rooms": list(planning.state.cold_rooms),
            "names": planning.cold_room_names(),
            "minimum": planning.minimum_indoor_temperature,
        }
