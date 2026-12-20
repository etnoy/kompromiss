from __future__ import annotations

import math
from collections.abc import Callable, Mapping, Sequence
from typing import Final

from .models import RecordedPower
from .services.meter import FROZEN_AFTER, LOADED_WATTS

QUARTER: Final = 900
RECORDER_LAG: Final = 3 * QUARTER
LOOKBACK: Final = 30 * 24 * 3600
SAME_WATTS: Final = 1e-6

Watts = Callable[[int, Mapping[int, float] | None], float | None]
Ran = Callable[[Sequence[int]], bool]


def _same(value: float | None, level: float | None) -> bool:
    if value is None or level is None:
        return value is level
    return math.isclose(value, level, rel_tol=0.0, abs_tol=SAME_WATTS)


def _runs(
    starts: Sequence[int], values: Sequence[float | None]
) -> list[tuple[list[int], float | None]]:
    found: list[tuple[list[int], float | None]] = []
    for start, value in zip(starts, values, strict=True):
        if found and _same(value, found[-1][1]):
            found[-1][0].append(start)
        else:
            found.append(([start], value))
    return found


def _padded(run: Sequence[int]) -> range:
    return range(run[0] - QUARTER, run[-1] + 2 * QUARTER, QUARTER)


class MeterLog:
    def __init__(self, watts: Watts, ran: Ran) -> None:
        self._watts = watts
        self._ran = ran
        self.meters: tuple[str, ...] = ()
        self.recorded: Mapping[int, float] = {}
        self.phases: Mapping[str, Mapping[int, float]] = {}

    def use(self, meters: Sequence[str], recorded: RecordedPower) -> None:
        self.meters = tuple(meters)
        self.recorded = recorded.energy
        self.phases = recorded.phases if len(self.meters) > 1 else {}

    def loaded(self, entity_id: str) -> bool:
        return max(self.phases.get(entity_id, {}).values(), default=0.0) >= LOADED_WATTS

    def stuck(
        self, first: int, last: int, recorded: Mapping[int, float] | None
    ) -> set[int]:
        starts = range(first, last + QUARTER, QUARTER)
        total = [self._watts(start, recorded) for start in starts]
        stuck: set[int] = set()
        for run, level in _runs(starts, total):
            if level is None:
                gap = run[0] > first and (run[-1] < last or bool(self.meters))
                if gap and self._ran(run):
                    stuck.update(_padded(run))
            elif len(run) * QUARTER >= FROZEN_AFTER and self._ran(run):
                stuck.update(_padded(run))
        for entity_id, watts in self.phases.items():
            loaded = self.loaded(entity_id)
            for run, level in _runs(starts, [watts.get(start) for start in starts]):
                if level is None or (level == 0 and not loaded):
                    continue
                if len(run) * QUARTER >= FROZEN_AFTER and self._ran(run):
                    stuck.update(_padded(run))
        return stuck

    def held_since(
        self, entity_id: str | None, watts: float | None, now: float
    ) -> tuple[float, bool] | None:
        current = int(now // QUARTER * QUARTER)
        if entity_id is None:

            def value(start: int) -> float | None:
                return self._watts(start, self.recorded)

        else:
            value = self.phases.get(entity_id, {}).get
        start = current
        if watts is not None:
            while value(start) is None and current - start < RECORDER_LAG:
                start -= QUARTER
        oldest = current - LOOKBACK
        run = []
        while start > oldest and _same(value(start), watts):
            run.append(start)
            start -= QUARTER
        if not run or (watts is None and start <= oldest):
            return None
        return float(run[-1]), self._ran(run[::-1])
