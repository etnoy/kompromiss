from __future__ import annotations

from dataclasses import replace
from typing import Final

from ..models import Delivery
from .sensors import Sensors
from .supply import SupplyMonitor, SupplyReading, SupplyStatus
from .tank import TankMonitor
from .timed import TimeWeightedMean

SUPPLY_NEWS: Final = 0.5


class WaterMonitor:
    def __init__(self) -> None:
        self.supply = SupplyMonitor()
        self.tank = TankMonitor()
        self.addon = TimeWeightedMean()
        self.compressor = TimeWeightedMean()
        self.status: SupplyStatus | None = None
        self._has_water = False
        self._has_tank = False
        self._notified: tuple[SupplyStatus, float | None] | None = None

    def rewire(
        self, before: Sensors, after: Sensors, curve: tuple[float, float]
    ) -> None:
        watched = (after.supply, after.return_water, after.setpoint, curve)
        known = (before.supply, before.return_water, before.setpoint, self.supply.curve)
        if watched != known:
            self.supply.reset()
            self._notified = None
        self.supply.curve = curve
        if after.tank != before.tank:
            self.tank.reset()
        if after.addon != before.addon:
            self.addon.reset()
        if after.compressor != before.compressor:
            self.compressor.reset()
        self._has_water = after.water is not None
        self._has_tank = after.tank is not None

    def supply_status(self, now: float) -> SupplyStatus:
        return self.supply.status(now, self._has_water)

    def tank_heating(self, now: float) -> bool | None:
        return self.tank.heating(now) if self._has_tank else None

    def update_tank(self, now: float, temperature: float | None) -> bool:
        if not self._has_tank:
            return False
        before = self.tank.heating(now)
        self.tank.update(now, temperature)
        return self.tank.heating(now) != before

    def observe(
        self, now: float, reading: SupplyReading, tank: float | None
    ) -> SupplyStatus:
        if self._has_tank:
            self.tank.update(now, tank)
        heating = self._has_tank and self.tank.heating(now)
        self.supply.update(now, replace(reading, tank_heating=heating))
        self.status = self.supply.status(now, self._has_water)
        return self.status

    def news(self, status: SupplyStatus) -> bool:
        reading = self.supply.latest
        if self._notified is not None:
            last_status, last_reading = self._notified
            if (
                status is last_status
                and reading is not None
                and last_reading is not None
                and abs(reading - last_reading) < SUPPLY_NEWS
            ):
                return False
        self._notified = (status, reading)
        return True

    def take(self, now: float) -> Delivery:
        interval = self.supply.take_interval()
        hot_water = interval.hot_water
        tank_share = self.tank.take_share(now) if self._has_tank else None
        if tank_share is not None:
            hot_water = tank_share if hot_water is None else max(hot_water, tank_share)
        return Delivery(
            supply=interval.supply,
            setpoint=None if self.status is SupplyStatus.COLDER else interval.setpoint,
            trusted=interval.plausible and not tank_share,
            hot_water=hot_water,
            addon=self.addon.take_mean(now),
            compressor=self.compressor.take_mean(now),
        )
