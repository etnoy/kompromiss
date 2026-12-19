from __future__ import annotations

from dataclasses import dataclass
from enum import StrEnum
from typing import Final

from ..regulator.efficiency import Electricity

STUCK_AFTER: Final = 2 * 3600.0
IDLE_SHARE: Final = 0.2
BUSY_SHARE: Final = 0.5
APART: Final = 2.0


class Stuck(StrEnum):
    OFF = "off"
    ON = "on"


@dataclass(frozen=True)
class Levels:
    standby: float
    running: float
    addon: float | None

    def idle(self, share: float) -> float:
        return self.standby + IDLE_SHARE * share * (self.running - self.standby)

    @property
    def busy(self) -> float:
        return self.standby + BUSY_SHARE * (self.running - self.standby)


def levels(electricity: Electricity, heaters: bool) -> Levels | None:
    standby, running = electricity.standby, electricity.running
    if electricity.watts is None or standby is None or running is None:
        return None
    if running <= 0 or running < APART * max(standby, 0.0):
        return None
    addon = None
    if not heaters and electricity.addon_levels:
        addon = min(electricity.addon_levels)
    return Levels(standby, running, addon)


@dataclass(frozen=True)
class Sample:
    reading: float | None
    share: float | None
    power: float | None
    addon: float | None
    heaters: bool


def _disagrees(sample: Sample, known: Levels) -> Stuck | None:
    power = sample.power
    if power is None or sample.reading is None:
        return None
    if sample.reading > 0:
        share = 1.0 if sample.share is None else sample.share
        return Stuck.ON if power <= known.idle(share) else None
    if power < known.busy:
        return None
    if sample.heaters:
        return Stuck.OFF if sample.addon == 0 else None
    if known.addon is not None and power < known.addon:
        return Stuck.OFF
    return None


class CompressorCheck:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.reading: float | None = None
        self._at: float | None = None
        self._last: Stuck | None = None
        self._against = 0.0
        self._power: float | None = None
        self._moved = False

    def update(
        self, now: float, sample: Sample, known: Levels | None, *, frozen: bool
    ) -> None:
        if sample.reading is None:
            self.reset()
            return
        if sample.reading != self.reading:
            self.reset()
            self.reading = sample.reading
        elif self._last is not None and self._at is not None:
            self._against += max(now - self._at, 0.0)
        if frozen:
            self._against = 0.0
            self._power = None
            self._moved = False
        self._at = now
        self._last = None if known is None or frozen else _disagrees(sample, known)
        if self._last is not None:
            if self._power is not None and sample.power != self._power:
                self._moved = True
            self._power = sample.power

    def stuck(self) -> Stuck | None:
        if self.reading is None or not self._moved or self._against < STUCK_AFTER:
            return None
        return Stuck.ON if self.reading > 0 else Stuck.OFF
