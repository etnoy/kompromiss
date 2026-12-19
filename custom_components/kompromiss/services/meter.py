from __future__ import annotations

from .held import Held

FROZEN_AFTER = 3600.0
SUPPLY_RISE = 5.0


class MeterCheck:
    def __init__(self) -> None:
        self.held = Held()
        self.reset()

    def reset(self) -> None:
        self.held.reset()
        self._coldest: float | None = None
        self._warmed = False

    @property
    def value(self) -> float | None:
        return self.held.value

    def update(
        self, now: float, power: float | None, *, running: bool, water: float | None
    ) -> None:
        if power is None:
            self.reset()
            return
        if self.held.update(now, power, running):
            self._coldest = water
            self._warmed = False
            return
        if water is not None:
            if self._coldest is None or water < self._coldest:
                self._coldest = water
            self._warmed = self._warmed or water - self._coldest >= SUPPLY_RISE

    def frozen(self, now: float) -> bool:
        ran = self.held.activity.ran or self._warmed
        return ran and self.held.lasted(now) >= FROZEN_AFTER
