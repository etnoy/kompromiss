from __future__ import annotations

from homeassistant.components import persistent_notification
from homeassistant.core import HomeAssistant, callback

from ..const import DOMAIN


class NotificationRepository:
    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._hass = hass
        self._id = f"{DOMAIN}_cold_room_{entry_id}"

    @property
    def language(self) -> str | None:
        return self._hass.config.language

    @callback
    def show(self, title: str, message: str) -> None:
        persistent_notification.async_create(self._hass, message, title, self._id)

    @callback
    def dismiss(self) -> None:
        persistent_notification.async_dismiss(self._hass, self._id)
