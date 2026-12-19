from __future__ import annotations

from typing import Final

POWER_START: Final = 500.0
POWER_STOP: Final = 250.0


class Activity:
    def __init__(self) -> None:
        self.restart(None, None)

    def restart(self, now: float | None, running: bool | None) -> None:
        self.running = running
        self.starts = 0
        self.stops = 0
        self._seconds = 0.0
        self._at = now

    def update(self, now: float, running: bool | None) -> None:
        self._seconds = self.seconds(now)
        if None not in (running, self.running) and running != self.running:
            if running:
                self.starts += 1
            else:
                self.stops += 1
        self.running = running
        self._at = now

    def seconds(self, now: float) -> float:
        if self.running and self._at is not None:
            return self._seconds + max(0.0, now - self._at)
        return self._seconds

    @property
    def ran(self) -> bool:
        return bool(self.running) or self._seconds > 0


class Held:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self.value: float | None = None
        self.since: float | None = None
        self.activity = Activity()

    def update(self, now: float, value: float | None, running: bool | None) -> bool:
        if value is None:
            self.reset()
            return False
        if value != self.value:
            self.value = value
            self.since = now
            self.activity.restart(now, running)
            return True
        self.activity.update(now, running)
        return False

    def lasted(self, now: float) -> float:
        return 0.0 if self.since is None else now - self.since


class PowerRunning:
    def __init__(self) -> None:
        self.reset()

    def reset(self) -> None:
        self._lowest: float | None = None
        self.running: bool | None = None

    def update(self, power: float | None) -> bool | None:
        if power is None:
            self.running = None
            return None
        if self._lowest is None or power < self._lowest:
            self._lowest = power
        rise = power - self._lowest
        if rise >= POWER_START:
            self.running = True
        elif rise <= POWER_STOP:
            self.running = False
        return self.running
