from __future__ import annotations

FROZEN_AFTER = 3600.0
SUPPLY_RISE = 5.0


class MeterCheck:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.value: float | None = None
        self._since: float | None = None
        self._coldest: float | None = None
        self._ran = False

    def update(
        self, now: float, power: float | None, *, running: bool, water: float | None
    ) -> None:
        if power is None:
            self.reset()
            return
        if power != self.value:
            self.value = power
            self._since = now
            self._coldest = water
            self._ran = running
            return
        if water is not None:
            if self._coldest is None or water < self._coldest:
                self._coldest = water
            self._ran = self._ran or water - self._coldest >= SUPPLY_RISE
        self._ran = self._ran or running

    def frozen(self, now: float) -> bool:
        return (
            self._ran and self._since is not None and now - self._since >= FROZEN_AFTER
        )
