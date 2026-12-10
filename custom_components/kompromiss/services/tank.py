from __future__ import annotations

from collections import deque
from typing import Final

WINDOW: Final = 900.0
RISE: Final = 1.0
QUIET: Final = 600.0


class TankMonitor:
    def __init__(
        self, window: float = WINDOW, rise: float = RISE, quiet: float = QUIET
    ) -> None:
        self._window = window
        self._rise = rise
        self._quiet = quiet
        self.reset()

    def reset(self) -> None:
        self._readings: deque[tuple[float, float]] = deque()
        self._runs: list[list[float]] = []
        self._rose_at: float | None = None
        self._last: float | None = None
        self._taken_at: float | None = None
        self._covered = 0.0

    @property
    def latest(self) -> float | None:
        return self._readings[-1][1] if self._readings else None

    def update(self, now: float, value: float | None) -> None:
        self._advance(now)
        if value is None:
            self._readings.clear()
            self._rose_at = None
            return
        latest = self.latest
        if latest is not None and value == latest:
            return
        self._readings.append((now, float(value)))
        self._drop_old(now)
        if latest is None or value < latest:
            return
        self._rose_at = now
        lowest_at, lowest = min(self._readings, key=lambda reading: reading[1])
        if value - lowest < self._rise:
            return
        if self._runs and self._runs[-1][1] >= lowest_at:
            self._runs[-1][1] = now
        else:
            self._runs.append([lowest_at, now])

    def heating(self, now: float) -> bool:
        return (
            bool(self._runs)
            and self._rose_at is not None
            and self._runs[-1][1] == self._rose_at
            and now - self._rose_at <= self._quiet
        )

    def take_share(self, now: float) -> float | None:
        self._advance(now)
        since = self._taken_at if self._taken_at is not None else now - self._covered
        heating = sum(
            max(min(end, now) - max(start, since), 0.0) for start, end in self._runs
        )
        covered = self._covered
        self._taken_at = now
        self._covered = 0.0
        self._runs = [run for run in self._runs if run[1] >= now - self._window]
        if covered <= 0:
            return None
        return min(heating / covered, 1.0)

    def _advance(self, now: float) -> None:
        if self._last is not None and self._readings and now > self._last:
            self._covered += now - self._last
        self._last = now if self._last is None else max(self._last, now)

    def _drop_old(self, now: float) -> None:
        since = now - self._window
        while len(self._readings) > 1 and self._readings[1][0] <= since:
            self._readings.popleft()
