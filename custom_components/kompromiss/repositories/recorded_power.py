from __future__ import annotations

import math
from collections.abc import Mapping, Sequence
from datetime import UTC, datetime
from typing import Any, Final

from homeassistant.components.recorder.statistics import statistics_during_period
from homeassistant.const import UnitOfPower
from homeassistant.core import HomeAssistant

from ..models import RecordedPower
from .recorder import async_read_recorder

QUARTER: Final = 900
FIVE_MINUTES: Final = 300
ROWS_PER_QUARTER: Final = QUARTER // FIVE_MINUTES
WATTS_PER_KILOWATT: Final = 1000.0


type Rows = Mapping[str, Sequence[Mapping[str, Any]]]


def _quarters(rows: Rows, entity_ids: Sequence[str]) -> dict[int, list[float]]:
    slots: dict[int, list[float]] = {}
    for entity_id in entity_ids:
        for row in rows.get(entity_id, ()):
            mean, start = row.get("mean"), row.get("start")
            if mean is None or start is None or not math.isfinite(mean):
                continue
            slot = int(start // FIVE_MINUTES * FIVE_MINUTES)
            slots.setdefault(slot, []).append(float(mean))
    quarters: dict[int, list[float]] = {}
    for slot, means in slots.items():
        if len(means) == len(entity_ids):
            quarters.setdefault(slot // QUARTER * QUARTER, []).append(sum(means))
    return {
        quarter: powers
        for quarter, powers in quarters.items()
        if len(powers) == ROWS_PER_QUARTER
    }


def quarter_energy(rows: Rows, entity_ids: Sequence[str]) -> dict[int, float]:
    return {
        quarter: sum(powers) * FIVE_MINUTES / 3600
        for quarter, powers in _quarters(rows, entity_ids).items()
    }


def quarter_watts(rows: Rows, entity_ids: Sequence[str]) -> dict[str, dict[int, float]]:
    return {
        entity_id: {
            quarter: sum(powers) / ROWS_PER_QUARTER * WATTS_PER_KILOWATT
            for quarter, powers in _quarters(rows, [entity_id]).items()
        }
        for entity_id in entity_ids
    }


def quarter_peak(rows: Rows, entity_ids: Sequence[str]) -> dict[int, float]:
    return {
        quarter: max(powers) * WATTS_PER_KILOWATT
        for quarter, powers in _quarters(rows, entity_ids).items()
    }


class RecordedPowerRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def async_quarter_power(
        self, entity_ids: Sequence[str], start: float, end: float
    ) -> RecordedPower:
        rows = await async_read_recorder(
            self._hass,
            entity_ids,
            lambda: statistics_during_period(
                self._hass,
                datetime.fromtimestamp(start, UTC),
                datetime.fromtimestamp(end, UTC),
                set(entity_ids),
                "5minute",
                {"power": UnitOfPower.KILO_WATT},
                {"mean"},
            ),
            "recorded power",
        )
        if rows is None:
            return RecordedPower()
        return RecordedPower(
            energy=quarter_energy(rows, entity_ids),
            peak=quarter_peak(rows, entity_ids),
            phases=quarter_watts(rows, entity_ids),
        )
