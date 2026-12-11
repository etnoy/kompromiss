from __future__ import annotations

import math
from collections.abc import Mapping, Sequence
from datetime import UTC, datetime
from typing import Any

from homeassistant.components.recorder.history import get_significant_states
from homeassistant.const import COMPRESSED_STATE_LAST_UPDATED, COMPRESSED_STATE_STATE
from homeassistant.core import HomeAssistant

from .recorder import async_read_recorder


def _value(state: Any) -> float | str | None:
    if state is None:
        return None
    try:
        number = float(state)
    except (TypeError, ValueError):
        return str(state)
    return number if math.isfinite(number) else None


def state_columns(
    rows: Mapping[str, Sequence[Mapping[str, Any]]], start: float
) -> dict[str, dict[str, list[Any]]]:
    columns: dict[str, dict[str, list[Any]]] = {}
    for entity_id, states in rows.items():
        seconds: list[int] = []
        values: list[float | str | None] = []
        for state in states:
            updated = state.get(COMPRESSED_STATE_LAST_UPDATED)
            if updated is None:
                continue
            seconds.append(max(round(float(updated) - start), 0))
            values.append(_value(state.get(COMPRESSED_STATE_STATE)))
        if seconds:
            columns[entity_id] = {"t": seconds, "v": values}
    return columns


class RecordedStatesRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def async_state_columns(
        self, entity_ids: Sequence[str], start: float, end: float
    ) -> dict[str, dict[str, list[Any]]]:
        rows = await async_read_recorder(
            self._hass,
            entity_ids,
            lambda: get_significant_states(
                self._hass,
                datetime.fromtimestamp(start, UTC),
                datetime.fromtimestamp(end, UTC),
                list(entity_ids),
                significant_changes_only=False,
                minimal_response=True,
                no_attributes=True,
                compressed_state_format=True,
            ),
            "recorded states",
        )
        return {} if rows is None else state_columns(rows, start)
