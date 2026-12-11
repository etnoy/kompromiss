from __future__ import annotations

import logging
from datetime import UTC, datetime
from typing import Final

from ..const import ELECTRICITY_PRICE_UPDATE_INTERVAL
from ..contracts import PriceReader
from ..error import PriceError
from ..models import ElectricityPriceData, PriceSource
from ..price_data import ended

_LOGGER: Final = logging.getLogger(__name__)


class PriceFeed:
    def __init__(self, reader: PriceReader) -> None:
        self._reader = reader
        self.enabled = False
        self.source_id = ""
        self.points: list[ElectricityPriceData] = []
        self.updated_at: float | None = None
        self.error: str | None = None

    def configure(self, enabled: bool, source_id: str) -> None:
        if source_id != self.source_id:
            self.points = []
            self.updated_at = None
            self.error = None
        self.enabled = enabled
        self.source_id = source_id

    def source(self) -> PriceSource | None:
        return self._reader.source(self.source_id)

    def sources(self) -> list[PriceSource]:
        return self._reader.sources()

    def at(self, now: float) -> float | None:
        for point in self.points:
            try:
                start = datetime.fromisoformat(point.start_time).timestamp()
                end = datetime.fromisoformat(point.end_time).timestamp()
            except (TypeError, ValueError):
                continue
            if start <= now < end:
                return float(point.price)
        return None

    def status(self) -> str:
        if self.points:
            return "done"
        return "failed" if self.updated_at is not None else "waiting"

    def _due(self, now: float) -> bool:
        return self.enabled and (
            not self.points
            or self.updated_at is None
            or now - self.updated_at >= ELECTRICITY_PRICE_UPDATE_INTERVAL
        )

    async def async_refresh(self, now: float) -> list[ElectricityPriceData]:
        if self._due(now):
            await self._async_fetch(now)
        moment = datetime.fromtimestamp(now, UTC)
        self.points = [point for point in self.points if not ended(point, moment)]
        return self.points

    async def _async_fetch(self, now: float) -> None:
        try:
            self.points = await self._reader.async_next_24h(self.source_id)
            if not self.points:
                _LOGGER.error("No electricity price data was fetched")
            self.error = None
        except PriceError as err:
            _LOGGER.error("Failed to fetch electricity price data: %s", err)
            self.points = []
            self.error = str(err)
        self.updated_at = now
