from __future__ import annotations

import math
from collections.abc import Iterable, Mapping, Sequence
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


def quarter_energy(
    rows: Mapping[str, Sequence[Mapping[str, Any]]], entity_ids: Iterable[str]
) -> dict[int, float]:
    sensors = tuple(entity_ids)
    if not sensors:
        return {}
    counted: dict[int, list[float]] = {}
    for entity_id in sensors:
        seen: dict[int, list[float]] = {}
        for row in rows.get(entity_id, ()):
            mean = row.get("mean")
            start = row.get("start")
            if mean is None or start is None or not math.isfinite(mean):
                continue
            quarter = int(start // QUARTER * QUARTER)
            seen.setdefault(quarter, []).append(float(mean))
        for quarter, means in seen.items():
            if len(means) != ROWS_PER_QUARTER:
                continue
            totals = counted.setdefault(quarter, [0.0, 0.0])
            totals[0] += sum(means) * FIVE_MINUTES / 3600
            totals[1] += 1
    return {
        quarter: energy
        for quarter, (energy, count) in counted.items()
        if count == len(sensors)
    }


def quarter_watts(
    rows: Mapping[str, Sequence[Mapping[str, Any]]], entity_ids: Iterable[str]
) -> dict[str, dict[int, float]]:
    found: dict[str, dict[int, float]] = {}
    for entity_id in entity_ids:
        seen: dict[int, list[float]] = {}
        for row in rows.get(entity_id, ()):
            mean = row.get("mean")
            start = row.get("start")
            if mean is None or start is None or not math.isfinite(mean):
                continue
            seen.setdefault(int(start // QUARTER * QUARTER), []).append(float(mean))
        found[entity_id] = {
            quarter: sum(means) / ROWS_PER_QUARTER * WATTS_PER_KILOWATT
            for quarter, means in seen.items()
            if len(means) == ROWS_PER_QUARTER
        }
    return found


def quarter_peak(
    rows: Mapping[str, Sequence[Mapping[str, Any]]], entity_ids: Iterable[str]
) -> dict[int, float]:
    sensors = tuple(entity_ids)
    if not sensors:
        return {}
    slots: dict[int, list[float]] = {}
    for entity_id in sensors:
        for row in rows.get(entity_id, ()):
            mean = row.get("mean")
            start = row.get("start")
            if mean is None or start is None or not math.isfinite(mean):
                continue
            slot = int(start // FIVE_MINUTES * FIVE_MINUTES)
            totals = slots.setdefault(slot, [0.0, 0.0])
            totals[0] += float(mean)
            totals[1] += 1
    quarters: dict[int, list[float]] = {}
    for slot, (power, count) in slots.items():
        if count == len(sensors):
            quarters.setdefault(slot // QUARTER * QUARTER, []).append(power)
    return {
        quarter: max(powers) * WATTS_PER_KILOWATT
        for quarter, powers in quarters.items()
        if len(powers) == ROWS_PER_QUARTER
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
