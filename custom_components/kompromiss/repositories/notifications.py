"""Show a notification in Home Assistant's notification drawer."""

from __future__ import annotations

from homeassistant.components import persistent_notification
from homeassistant.core import HomeAssistant, callback

from ..const import DOMAIN


class NotificationRepository:
    """The one notification of a config entry: a room that is too cold."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._hass = hass
        self._id = f"{DOMAIN}_cold_room_{entry_id}"

    @property
    def language(self) -> str | None:
        """Home Assistant's language, which the text should be in."""
        return self._hass.config.language

    @callback
    def show(self, title: str, message: str) -> None:
        """Show the notification, replacing what it said before."""
        persistent_notification.async_create(self._hass, message, title, self._id)

    @callback
    def dismiss(self) -> None:
        persistent_notification.async_dismiss(self._hass, self._id)
