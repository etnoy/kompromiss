"""Check the outdoor temperature the heat pump says it reads.

The device that stands in for the outdoor sensor can accept a value without the
heat pump ever seeing it: a loose wire, the wrong sensor type or a device that
has gone back to its safe default. A sensor with the heat pump's own reading
shows that directly. The heat pump takes a while to pick up a new value, so a
difference only counts once it has lasted.
"""

from __future__ import annotations

from enum import StrEnum

# How far the heat pump's reading may be from what was sent, in °C. The device
# has coarse resistance steps and the heat pump rounds.
TOLERANCE = 1.0
# How long a difference must last before it is reported, in seconds.
PERSIST = 600.0


class ReportedStatus(StrEnum):
    NO_SENSOR = "no_sensor"
    UNAVAILABLE = "unavailable"
    # Nothing to compare with yet, or a difference too recent to judge.
    WAITING = "waiting"
    MATCHING = "matching"
    DIFFERS = "differs"


class ReportedCheck:
    """Compares the heat pump's outdoor reading with the temperature sent."""

    def __init__(self) -> None:
        # The sensor with the heat pump's reading, or None for no check.
        self.entity_id: str | None = None
        self.reset()

    def reset(self) -> None:
        self.value: float | None = None
        self.expected: float | None = None
        self._differs_since: float | None = None
        self._matched = False

    def update(self, now: float, value: float | None, expected: float | None) -> None:
        """Hold the latest readings until the next update."""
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
