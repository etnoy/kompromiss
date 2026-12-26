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
from .device import ControllerEntity


async def async_setup_entry(
    hass: HomeAssistant,
    config_entry: ConfigEntry,
    async_add_entities: AddEntitiesCallback,
) -> None:
    controller = hass.data[DOMAIN][config_entry.entry_id]
    async_add_entities([ColdRoomSensor(config_entry, controller)])


class ColdRoomSensor(BinarySensorEntity, ControllerEntity):
    _object_id = "room_below_lowest_allowed"
    _unique_key = "kompromiss_cold_room"
    _attr_translation_key = "cold_room"
    _attr_device_class = BinarySensorDeviceClass.COLD

    @property
    def is_on(self) -> bool:
        return bool(self._controller.planning.readings.cold_rooms)

    @property
    def extra_state_attributes(self) -> dict[str, Any]:
        planning = self._controller.planning
        return {
            "rooms": list(planning.readings.cold_rooms),
            "names": planning.thermometers.cold_room_names(),
            "minimum": planning.minimum_indoor_temperature,
        }
