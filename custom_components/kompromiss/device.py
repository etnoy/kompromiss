from typing import ClassVar

from homeassistant.config_entries import ConfigEntry
from homeassistant.helpers.entity import DeviceInfo, Entity

from .const import DOMAIN
from .controller import TemperatureController


def entry_unique_id(entry_id: str, key: str) -> str:
    return f"{entry_id}_{key}"


class EntryEntity(Entity):
    _attr_has_entity_name = True
    _unique_key: ClassVar[str]
    _object_id: ClassVar[str | None] = None

    def __init__(self, config_entry: ConfigEntry) -> None:
        self._config_entry = config_entry
        self._attr_unique_id = entry_unique_id(config_entry.entry_id, self._unique_key)

    @property
    def device_info(self) -> DeviceInfo:
        return DeviceInfo(
            identifiers={(DOMAIN, self._config_entry.entry_id)},
            name=self._config_entry.title,
            manufacturer="Kompromiss",
        )

    @property
    def suggested_object_id(self) -> str | None:
        return self._object_id or self.translation_key


class ControllerEntity(EntryEntity):
    def __init__(
        self, config_entry: ConfigEntry, controller: TemperatureController
    ) -> None:
        super().__init__(config_entry)
        self._controller = controller

    async def async_added_to_hass(self) -> None:
        await super().async_added_to_hass()
        self._controller.async_subscribe_sensor(self._on_update)

    async def async_will_remove_from_hass(self) -> None:
        self._controller.async_unsubscribe_sensor(self._on_update)
        await super().async_will_remove_from_hass()

    def _on_update(self) -> None:
        self.schedule_update_ha_state()
