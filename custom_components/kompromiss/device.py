from typing import ClassVar

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant
from homeassistant.helpers import device_registry as dr
from homeassistant.helpers.entity import DeviceInfo, Entity

from .const import DOMAIN


def entry_unique_id(entry_id: str, key: str) -> str:
    return f"{entry_id}_{key}"


def ensure_device(hass: HomeAssistant, entry: ConfigEntry) -> dr.DeviceEntry:
    dev_reg = dr.async_get(hass)
    device = dev_reg.async_get_or_create(
        config_entry_id=entry.entry_id,
        identifiers={(DOMAIN, entry.entry_id)},
        name=entry.title,
        manufacturer="Kompromiss",
    )
    return device


class EntryEntity(Entity):
    _attr_has_entity_name = True
    _unique_key: ClassVar[str]
    _object_id: ClassVar[str | None] = None

    def __init__(self, config_entry: ConfigEntry) -> None:
        self._config_entry = config_entry
        self._attr_unique_id = entry_unique_id(config_entry.entry_id, self._unique_key)

    @property
    def device_info(self) -> DeviceInfo:
        return DeviceInfo(identifiers={(DOMAIN, self._config_entry.entry_id)})

    @property
    def suggested_object_id(self) -> str | None:
        return self._object_id or self.translation_key
