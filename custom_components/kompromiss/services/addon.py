from __future__ import annotations

from collections.abc import Iterable
from typing import Final

ON: Final = "on"
OFF: Final = "off"


def stages(states: Iterable[str | None]) -> float | None:
    known = [state for state in states if state in (ON, OFF)]
    if not known:
        return None
    return float(sum(state == ON for state in known))


class AddonMonitor:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self._stages: float | None = None
        self._since: float | None = None
        self._weighted = 0.0
        self._covered = 0.0

    @property
    def stages(self) -> float | None:
        return self._stages

    def update(self, now: float, value: float | None) -> None:
        self._advance(now)
        self._stages = value

    def take_mean(self, now: float) -> float | None:
        self._advance(now)
        weighted, covered = self._weighted, self._covered
        self._weighted = self._covered = 0.0
        if covered <= 0:
            return None
        return weighted / covered

    def _advance(self, now: float) -> None:
        if self._since is not None and self._stages is not None and now > self._since:
            self._weighted += self._stages * (now - self._since)
            self._covered += now - self._since
        self._since = now if self._since is None else max(self._since, now)
