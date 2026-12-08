"""Keep what Kompromiss has learned in Home Assistant's storage."""

from __future__ import annotations

from typing import Any

from homeassistant.core import HomeAssistant
from homeassistant.helpers.storage import Store

from ..const import DOMAIN


class LearnedModelRepository:
    """What one config entry has learned about its house."""

    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._hass = hass
        self._entry_id = entry_id
        self._store: Store[dict[str, Any]] = Store(
            hass, 1, f"{DOMAIN}.{entry_id}.learned_model"
        )

    async def async_load(self) -> dict[str, Any] | None:
        return await self._store.async_load()

    async def async_save(self, learned: dict[str, Any]) -> None:
        await self._store.async_save(learned)

    async def async_remove(self) -> None:
        await self._store.async_remove()
        # What versions before the learned model kept.
        await Store(
            self._hass, 1, f"{DOMAIN}.{self._entry_id}.learned_heat"
        ).async_remove()
