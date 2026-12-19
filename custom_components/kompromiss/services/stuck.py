from __future__ import annotations

from collections import deque
from typing import Final

from .held import Held
from .instruments import Instruments
from .sensors import Sensors

WATER_AFTER: Final = 2 * 3600.0
WATER_ABOVE_ROOM: Final = 5.0
CYCLES: Final = 2
RUN_FOR: Final = 30 * 60.0
TANK_AFTER: Final = 24 * 3600.0
TANK_ABOVE_ROOM: Final = 10.0
CURVE_MARGIN: Final = 2.0
CURVE_FOR: Final = 30 * 60.0
SEEN_FOR: Final = 2 * 24 * 3600.0


class WarmCheck:
    def __init__(self, above_room: float, after: float) -> None:
        self._above_room = above_room
        self._after = after
        self.held = Held()
        self._warm: bool | None = None

    def reset(self) -> None:
        self.held.reset()
        self._warm = None

    def update(
        self,
        now: float,
        value: float | None,
        *,
        running: bool | None,
        indoor: float | None,
    ) -> None:
        if self.held.update(now, value, running):
            self._warm = None
        if value is None or indoor is None:
            return
        warm = value - indoor >= self._above_room
        self._warm = warm if self._warm is None else self._warm and warm

    def _held_warm(self, now: float) -> bool:
        return bool(self._warm) and self.held.lasted(now) >= self._after


class WaterCheck(WarmCheck):
    def __init__(self) -> None:
        super().__init__(WATER_ABOVE_ROOM, WATER_AFTER)

    def stuck(self, now: float) -> bool:
        activity = self.held.activity
        return (
            self._held_warm(now)
            and activity.starts >= CYCLES
            and activity.stops >= CYCLES
            and activity.seconds(now) >= RUN_FOR
        )


class TankCheck(WarmCheck):
    def __init__(self) -> None:
        super().__init__(TANK_ABOVE_ROOM, TANK_AFTER)

    def stuck(self, now: float) -> bool:
        return self._held_warm(now) and self.held.activity.ran


def _side(value: float, expected: float | None) -> int:
    if expected is None:
        return 0
    if expected > value + CURVE_MARGIN:
        return 1
    if expected < value - CURVE_MARGIN:
        return -1
    return 0


class SetpointCheck:
    def __init__(self) -> None:
        self.held = Held()
        self._seen: deque[tuple[float, float]] = deque()
        self._followed = False
        self._seconds = {1: 0.0, -1: 0.0}
        self._side = 0
        self._at: float | None = None

    def reset(self) -> None:
        self._seen.clear()
        self._restart()

    def _restart(self) -> None:
        self.held.reset()
        self._followed = False
        self._seconds = {1: 0.0, -1: 0.0}
        self._side = 0
        self._at = None

    def update(
        self, now: float, value: float | None, *, expected: float | None
    ) -> None:
        if value is None:
            self._restart()
            return
        if self.held.update(now, value, None):
            self._followed = expected is not None and _side(value, expected) == 0
            self._seconds = {1: 0.0, -1: 0.0}
            self._seen.append((now, value))
            while self._seen[0][0] < now - SEEN_FOR:
                self._seen.popleft()
        else:
            self._seconds = self._sides(now)
        self._side = _side(value, expected)
        self._at = now

    def _sides(self, now: float) -> dict[int, float]:
        seconds = dict(self._seconds)
        if self._side and self._at is not None:
            seconds[self._side] += max(0.0, now - self._at)
        return seconds

    def stuck(self, now: float) -> bool:
        value = self.held.value
        if not self._followed or value is None:
            return False
        seconds = self._sides(now)
        seen = [earlier for _, earlier in self._seen]
        below_limit = max(seen) >= value + CURVE_MARGIN
        above_limit = min(seen) <= value - CURVE_MARGIN
        return (seconds[1] >= CURVE_FOR and below_limit) or (
            seconds[-1] >= CURVE_FOR and above_limit
        )


class StuckSensors:
    def __init__(self) -> None:
        self.supply = WaterCheck()
        self.return_water = WaterCheck()
        self.tank = TankCheck()
        self.setpoint = SetpointCheck()

    def _checks(self) -> dict[str, WaterCheck | TankCheck | SetpointCheck]:
        return {
            "supply": self.supply,
            "return_water": self.return_water,
            "tank": self.tank,
            "setpoint": self.setpoint,
        }

    def rewire(self, before: Sensors, after: Sensors) -> None:
        evidence = ("compressor", "addon", "power")
        moved = any(getattr(after, name) != getattr(before, name) for name in evidence)
        for name, check in self._checks().items():
            if moved or getattr(after, name) != getattr(before, name):
                check.reset()

    def update(
        self,
        now: float,
        instruments: Instruments,
        *,
        running: bool | None,
        indoor: float | None,
        expected: float | None,
    ) -> None:
        for check, value in (
            (self.supply, instruments.supply),
            (self.return_water, instruments.return_water),
            (self.tank, instruments.tank),
        ):
            check.update(now, value, running=running, indoor=indoor)
        self.setpoint.update(now, instruments.setpoint, expected=expected)

    def found(self, now: float, sensors: Sensors) -> list[str]:
        return [
            entity_id
            for name, check in self._checks().items()
            if (entity_id := getattr(sensors, name)) and check.stuck(now)
        ]
