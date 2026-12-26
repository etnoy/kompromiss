from __future__ import annotations

import math
from dataclasses import replace
from typing import Any, Final

from .house import HouseParameters

SHARE_HOURS: Final = 24.0
SHARE_LIMIT: Final = 0.5
RUN_HOURS: Final = 0.5
RUNS: Final = 4
SMALLEST_SHARE: Final = 1e-6


def hot_water_rate(parameters: HouseParameters, share: float, run: float) -> float:
    water, release = parameters.water, parameters.emitter_room
    if share < SMALLEST_SHARE or run <= 0:
        return water
    share = min(share, 0.99)
    heating = run * (1 - share) / share
    settled = water / (water + release)
    cooled = math.exp(-release * run)
    warmed = math.exp(-(water + release) * heating)
    start = settled * (1 - warmed) / (1 - cooled * warmed)
    during_run = start * (1 - cooled) / release
    catching_up = (start * cooled - settled) * (1 - warmed) / (water + release)
    during_heating = settled * heating + catching_up
    mean = (during_run + during_heating) / (run + heating)
    return release * mean / (1 - mean)


class HotWater:
    def __init__(self) -> None:
        self._share = 0.0
        self.run_hours = RUN_HOURS
        self._current = 0.0

    @property
    def share(self) -> float:
        return min(max(self._share, 0.0), SHARE_LIMIT)

    def learn(self, hours: float, share: float) -> None:
        weight = 1 - math.exp(-hours / SHARE_HOURS)
        self._share += weight * (share - self._share)
        if share > 0:
            self._current += share * hours
        elif self._current > 0:
            self.run_hours += (self._current - self.run_hours) / RUNS
            self._current = 0.0

    def expected(self, parameters: HouseParameters) -> HouseParameters:
        if self.share <= 0:
            return parameters
        water = hot_water_rate(parameters, self.share, self.run_hours)
        return replace(parameters, water=water)

    def describe(self) -> dict[str, float]:
        return {"share": self.share, "run_hours": self.run_hours}

    def saved(self) -> dict[str, float]:
        return {"share": self._share, "run_hours": self.run_hours}

    def restore(self, saved: dict[str, Any] | None) -> None:
        saved = saved or {}
        self._share = float(saved.get("share") or 0.0)
        self.run_hours = float(saved.get("run_hours") or RUN_HOURS)
        self._current = 0.0
