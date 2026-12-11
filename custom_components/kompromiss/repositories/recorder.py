from __future__ import annotations

import logging
from collections.abc import Callable, Sequence
from typing import Final

from homeassistant.components.recorder import get_instance
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

_LOGGER: Final = logging.getLogger(__name__)


def recorder_keep_days(hass: HomeAssistant) -> float | None:
    if "recorder" not in hass.config.components:
        return None
    try:
        days = getattr(get_instance(hass), "keep_days", None)
    except (HomeAssistantError, KeyError):
        return None
    return None if days is None else float(days)


async def async_read_recorder[T](
    hass: HomeAssistant,
    entity_ids: Sequence[str],
    read: Callable[[], T],
    what: str,
) -> T | None:
    if not entity_ids or "recorder" not in hass.config.components:
        return None
    try:
        return await get_instance(hass).async_add_executor_job(read)
    except (HomeAssistantError, KeyError, ValueError) as err:
        _LOGGER.debug("Could not read %s: %s", what, err)
        return None
