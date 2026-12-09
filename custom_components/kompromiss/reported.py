from __future__ import annotations

from enum import StrEnum

TOLERANCE = 1.0
PERSIST = 600.0


class ReportedStatus(StrEnum):
    NO_SENSOR = "no_sensor"
    UNAVAILABLE = "unavailable"
    WAITING = "waiting"
    MATCHING = "matching"
    DIFFERS = "differs"


class ReportedCheck:
    def __init__(self) -> None:
        self.entity_id: str | None = None
        self.reset()

    def reset(self) -> None:
        self.value: float | None = None
        self.expected: float | None = None
        self._differs_since: float | None = None
        self._matched = False

    def update(self, now: float, value: float | None, expected: float | None) -> None:
        if value is None or expected is None:
            self.reset()
        elif abs(value - expected) <= TOLERANCE:
            self._differs_since = None
            self._matched = True
        elif self._differs_since is None:
            self._differs_since = now
        self.value = value
        self.expected = expected

    def status(self, now: float) -> ReportedStatus:
        if self.entity_id is None:
            return ReportedStatus.NO_SENSOR
        if self.value is None:
            return ReportedStatus.UNAVAILABLE
        if self._differs_since is not None and now - self._differs_since >= PERSIST:
            return ReportedStatus.DIFFERS
        return ReportedStatus.MATCHING if self._matched else ReportedStatus.WAITING
