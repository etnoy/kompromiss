from __future__ import annotations

from collections import deque
from statistics import median
from typing import Final

from .timed import Share

WINDOW: Final = 900.0
RISE: Final = 1.0
QUIET: Final = 600.0
PEAKS: Final = 10
LEAST_PEAKS: Final = 3
HELD_MARGIN: Final = 4.0
HELD_QUIET: Final = 1800.0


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
        self._peaks: deque[float] = deque(maxlen=PEAKS)
        self._peaked: list[float] | None = None

    @property
    def latest(self) -> float | None:
        return self._readings[-1][1] if self._readings else None

    @property
    def usual_top(self) -> float | None:
        if len(self._peaks) < LEAST_PEAKS:
            return None
        return median(self._peaks)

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
        self._note_peak(float(value))

    def heating(self, now: float) -> bool:
        rising = (
            bool(self._runs)
            and self._rose_at is not None
            and self._runs[-1][1] == self._rose_at
            and now - self._rose_at <= self._quiet
        )
        return rising or self._held_until(now) >= now

    def take_share(self, now: float) -> Share | None:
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
        return Share(min(heating / covered, 1.0), covered)

    def _note_peak(self, value: float) -> None:
        run = self._runs[-1]
        if run is self._peaked:
            self._peaks[-1] = max(self._peaks[-1], value)
            return
        self._peaks.append(value)
        self._peaked = run

    def _held_until(self, now: float) -> float:
        usual, latest = self.usual_top, self.latest
        if (
            usual is None
            or latest is None
            or self._rose_at is None
            or latest <= usual + HELD_MARGIN
        ):
            return float("-inf")
        return min(now, self._rose_at + HELD_QUIET)

    def _advance(self, now: float) -> None:
        if self._last is not None and self._readings and now > self._last:
            self._covered += now - self._last
            self._hold(self._last, now)
        self._last = now if self._last is None else max(self._last, now)

    def _hold(self, since: float, now: float) -> None:
        end = self._held_until(now)
        if end <= since:
            return
        if self._runs and self._runs[-1][1] >= since:
            self._runs[-1][1] = max(self._runs[-1][1], end)
        else:
            self._runs.append([since, end])

    def _drop_old(self, now: float) -> None:
        since = now - self._window
        while len(self._readings) > 1 and self._readings[1][0] <= since:
            self._readings.popleft()
