from __future__ import annotations

from typing import NamedTuple


class Share(NamedTuple):
    share: float
    covered: float


class TimeWeightedMean:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self._value: float | None = None
        self._since: float | None = None
        self._weighted = 0.0
        self._covered = 0.0

    def update(self, now: float, value: float | None) -> None:
        self._advance(now)
        self._value = value

    def take(self, now: float) -> Share | None:
        self._advance(now)
        weighted, covered = self._weighted, self._covered
        self._weighted = self._covered = 0.0
        if covered <= 0:
            return None
        return Share(weighted / covered, covered)

    def take_mean(self, now: float) -> float | None:
        taken = self.take(now)
        return None if taken is None else taken.share

    def _advance(self, now: float) -> None:
        if self._since is not None and self._value is not None and now > self._since:
            self._weighted += self._value * (now - self._since)
            self._covered += now - self._since
        self._since = now if self._since is None else max(self._since, now)
