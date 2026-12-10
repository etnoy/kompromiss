from __future__ import annotations

import logging
import math
from collections.abc import Iterable, Mapping, Sequence
from datetime import UTC, datetime
from typing import Any, Final

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.statistics import statistics_during_period
from homeassistant.const import UnitOfPower
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

_LOGGER: Final = logging.getLogger(__name__)

QUARTER: Final = 900
FIVE_MINUTES: Final = 300
ROWS_PER_QUARTER: Final = QUARTER // FIVE_MINUTES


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


class RecordedPowerRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    async def async_quarter_energy(
        self, entity_ids: Sequence[str], start: float, end: float
    ) -> dict[int, float]:
        if not entity_ids or "recorder" not in self._hass.config.components:
            return {}
        try:
            rows = await get_instance(self._hass).async_add_executor_job(
                statistics_during_period,
                self._hass,
                datetime.fromtimestamp(start, UTC),
                datetime.fromtimestamp(end, UTC),
                set(entity_ids),
                "5minute",
                {"power": UnitOfPower.KILO_WATT},
                {"mean"},
            )
        except (HomeAssistantError, KeyError, ValueError) as err:
            _LOGGER.debug("Could not read recorded power: %s", err)
            return {}
        return quarter_energy(rows, entity_ids)
