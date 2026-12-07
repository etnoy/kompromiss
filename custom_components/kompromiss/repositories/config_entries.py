"""Read and save Kompromiss's config entries."""

from __future__ import annotations

from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant

from ..const import DOMAIN
from ..error import EntryNotFoundError
from ..models import EntryConfig


class ConfigEntryRepository:
    """Kompromiss's config entries: sensors in data, settings in options."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def get(self, entry_id: str) -> EntryConfig | None:
        entry = self._entry(entry_id)
        if entry is None:
            return None
        return EntryConfig(
            entry.entry_id, entry.title, dict(entry.data), dict(entry.options)
        )

    def save_options(self, entry_id: str, options: dict) -> None:
        """Replace the options, which reloads the settings."""
        self._hass.config_entries.async_update_entry(
            self._require(entry_id), options=options
        )

    def save_data(self, entry_id: str, changes: dict) -> None:
        """Merge these keys into the entry's data."""
        entry = self._require(entry_id)
        self._hass.config_entries.async_update_entry(
            entry, data={**entry.data, **changes}
        )

    def _entry(self, entry_id: str) -> ConfigEntry | None:
        entry = self._hass.config_entries.async_get_entry(entry_id)
        return entry if entry is not None and entry.domain == DOMAIN else None

    def _require(self, entry_id: str) -> ConfigEntry:
        if (entry := self._entry(entry_id)) is None:
            raise EntryNotFoundError(entry_id)
        return entry
