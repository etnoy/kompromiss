from __future__ import annotations

import logging
from collections.abc import Mapping
from datetime import UTC, datetime, timedelta
from typing import Any, Final

from homeassistant.components.recorder import get_instance
from homeassistant.components.recorder.models import (
    StatisticData,
    StatisticMeanType,
    StatisticMetaData,
)
from homeassistant.components.recorder.statistics import (
    async_add_external_statistics,
    get_last_statistics,
    statistics_during_period,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError

from ..const import DOMAIN
from .recorder import async_read_recorder

_LOGGER: Final = logging.getLogger(__name__)

HOUR: Final = 3600
LOOK_BACK: Final = timedelta(days=40)


def saving_statistic_id(entry_id: str) -> str:
    return f"{DOMAIN}:price_timing_saving_{entry_id.lower()}"


def saving_rows(
    hours: Mapping[int, float], start: float, until: float, base: float
) -> list[StatisticData]:
    rows: list[StatisticData] = []
    total = base
    for hour in range(int(start // HOUR * HOUR), int(until // HOUR * HOUR) + 1, HOUR):
        total += hours.get(hour, 0.0)
        rounded = round(total, 4)
        rows.append(
            StatisticData(
                start=datetime.fromtimestamp(hour, UTC), state=rounded, sum=rounded
            )
        )
    return rows


class SavingStatisticsRepository:
    def __init__(self, hass: HomeAssistant, entry_id: str) -> None:
        self._hass = hass
        self._entry_id = entry_id
        self.statistic_id = saving_statistic_id(entry_id)

    def _name(self) -> str:
        entry = self._hass.config_entries.async_get_entry(self._entry_id)
        title = entry.title if entry else "Kompromiss"
        return f"{title} price timing saving"

    async def _read(self, read, what: str) -> list[Any] | None:
        rows = await async_read_recorder(self._hass, [self.statistic_id], read, what)
        return None if rows is None else rows.get(self.statistic_id, [])

    async def _start(
        self, backfill_from: float, refresh_from: float
    ) -> tuple[float, float] | None:
        last = await self._read(
            lambda: get_last_statistics(
                self._hass, 1, self.statistic_id, False, {"sum"}
            ),
            "the last price timing saving",
        )
        if last is None:
            return None
        if not last:
            return backfill_from, 0.0
        if last[0]["start"] < refresh_from:
            return refresh_from, last[0].get("sum") or 0.0
        moment = datetime.fromtimestamp(refresh_from, UTC)
        before = await self._read(
            lambda: statistics_during_period(
                self._hass,
                moment - LOOK_BACK,
                moment,
                {self.statistic_id},
                "hour",
                None,
                {"sum"},
            ),
            "the price timing saving",
        )
        if before is None:
            return None
        return refresh_from, (before[-1].get("sum") or 0.0) if before else 0.0

    async def async_write(
        self,
        currency: str,
        hours: Mapping[int, float],
        *,
        backfill_from: float,
        refresh_from: float,
        until: float,
    ) -> None:
        if "recorder" not in self._hass.config.components:
            return
        begin = await self._start(backfill_from, refresh_from)
        if begin is None:
            return
        rows = saving_rows(hours, begin[0], until, begin[1])
        if not rows:
            return
        metadata = StatisticMetaData(
            mean_type=StatisticMeanType.NONE,
            has_sum=True,
            name=self._name(),
            source=DOMAIN,
            statistic_id=self.statistic_id,
            unit_class=None,
            unit_of_measurement=currency,
        )
        async_add_external_statistics(self._hass, metadata, rows)

    def async_remove(self) -> None:
        if "recorder" not in self._hass.config.components:
            return
        try:
            get_instance(self._hass).async_clear_statistics([self.statistic_id])
        except (HomeAssistantError, KeyError) as err:
            _LOGGER.debug("Could not remove the price timing saving: %s", err)
