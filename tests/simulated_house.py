from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any

import numpy as np

from custom_components.kompromiss.regulator.house import (
    HouseModel,
    HouseParameters,
)
from custom_components.kompromiss.regulator.kalman import Heating, HouseFilter

MINUTE = 1 / 60


@dataclass
class HeatPump:
    slope: float = -0.7
    intercept: float = 35.0
    maximum_supply: float = 55.0
    capacity: float = 40.0
    response: float = 6.0
    hot_water_every: float | None = None
    hot_water_for: float = 0.5
    addon_every: float | None = None
    addon_for: float = 2.0
    addon_boost: float = 0.0
    stop_every: float | None = None
    stop_for: float = 1.0

    def setpoint(self, told: float) -> float:
        return min(self.intercept + self.slope * told, self.maximum_supply)


@dataclass
class SimulatedHouse:
    parameters: HouseParameters
    pump: HeatPump = field(default_factory=HeatPump)
    outdoor_mean: float = 0.0
    outdoor_swing: float = 4.0
    sun: float = 0.0
    extra: float = 0.0
    seed: int = 1
    room: float = 21.0
    emitter: float = 30.0
    supply: float = 30.0
    hours: float = 0.0

    def __post_init__(self) -> None:
        self._rng = np.random.default_rng(self.seed)
        self._model = HouseModel(self.parameters)
        self._ad, self._bd = self._model.discretize(MINUTE)

    def outdoor(self, hours: float | None = None) -> float:
        at = self.hours if hours is None else hours
        return self.outdoor_mean - self.outdoor_swing * math.cos(
            2 * math.pi * (at - 3) / 24
        )

    def disturbance(self) -> float:
        daylight = math.sin(2 * math.pi * (self.hours % 24 - 6) / 24)
        return self.extra + self.sun * max(daylight, 0.0)

    def hot_water(self) -> bool:
        every = self.pump.hot_water_every
        return every is not None and (self.hours % every) < self.pump.hot_water_for

    def addon(self) -> float:
        every = self.pump.addon_every
        running = every is not None and (self.hours % every) < self.pump.addon_for
        return 1.0 if running and not self.hot_water() else 0.0

    def compressor(self) -> float:
        every = self.pump.stop_every
        stopped = every is not None and (self.hours % every) < self.pump.stop_for
        return 0.0 if stopped else 1.0

    def settle(self, told: float, hours: float = 48.0) -> None:
        for _ in range(int(hours * 60)):
            self.step(told)

    def step(self, told: float) -> None:
        pump = self.pump
        target = pump.setpoint(told) + pump.addon_boost * self.addon()
        if self.hot_water() or not self.compressor():
            target = self.emitter
        self.supply += (target - self.supply) * (1 - math.exp(-pump.response * MINUTE))
        effective = max(self.supply, self.emitter)
        most = self.emitter + pump.capacity / self.parameters.water
        effective = min(effective, most)
        state = np.array([self.room, self.emitter])
        inputs = np.array([effective, self.outdoor(), self.disturbance()])
        self.room, self.emitter = self._ad @ state + self._bd @ inputs
        self.hours += MINUTE

    def reading(self) -> float:
        noisy = self.room + self._rng.normal(0.0, 0.03)
        return round(noisy, 1)

    def measured_supply(self) -> float:
        if self.hot_water():
            return self.pump.maximum_supply
        return (
            min(self.supply, self.emitter + self.pump.capacity / self.parameters.water)
            if self.supply > self.emitter
            else self.supply
        )


@dataclass
class LivedInHouse(SimulatedHouse):
    def __post_init__(self) -> None:
        super().__post_init__()
        rng = np.random.default_rng(self.seed + 50)
        kept = math.exp(-0.25 / 2.3)
        self._gusts = [0.0]
        for _ in range(96 * 14):
            shock = math.sqrt(1 - kept**2) * rng.normal(0.0, 0.1)
            self._gusts.append(kept * self._gusts[-1] + shock)
        self._phases = rng.uniform(0, 24, 2)

    def disturbance(self) -> float:
        day, half_day = (self.hours - phase for phase in self._phases)
        habits = math.sin(2 * math.pi * day / 24) + math.sin(
            4 * math.pi * half_day / 24
        )
        return self._gusts[int(self.hours * 4)] + 0.06 * habits

    def reading(self) -> float:
        return round((self.room + self._rng.normal(0.0, 0.03)) * 20) / 20


def held_at(target: float, strength: float):
    def told_at(house: SimulatedHouse) -> float:
        wanted = strength * (house.room - target)
        return house.outdoor() + min(max(wanted, -10.0), 10.0)

    return told_at


def run(
    house: SimulatedHouse,
    told_at,
    quarters: int,
    *,
    supply_sensor: bool = True,
    setpoint_sensor: bool = False,
) -> list[dict[str, Any]]:
    rows = []
    for _ in range(quarters):
        sums = {
            "indoor": 0.0,
            "outdoor": 0.0,
            "told": 0.0,
            "supply": 0.0,
            "setpoint": 0.0,
            "addon": 0.0,
            "compressor": 0.0,
        }
        for _ in range(15):
            told = told_at(house)
            house.step(told)
            sums["indoor"] += house.reading()
            sums["outdoor"] += house.outdoor()
            sums["told"] += told
            sums["supply"] += house.measured_supply()
            sums["setpoint"] += house.pump.setpoint(told)
            sums["addon"] += house.addon()
            sums["compressor"] += house.compressor()
        row = {name: value / 15 for name, value in sums.items()}
        if house.pump.addon_every is None:
            del row["addon"]
        if house.pump.stop_every is None:
            del row["compressor"]
        if not supply_sensor:
            row["supply"] = None
        if not setpoint_sensor:
            row["setpoint"] = None
        row["paused"] = False
        rows.append(row)
    return rows


def live_states(model, data, also=lambda _previous: {}):
    live = HouseFilter()
    states = np.full((data.length, 3), np.nan)
    for index in range(data.length):
        if np.isnan(data.outdoor[index]):
            live = HouseFilter()
            continue
        room = data.indoor[index]
        if not live.started:
            live.start(model, room, data.supply[index])
        else:
            previous = index - 1
            live.predict(
                model,
                0.25,
                Heating(
                    data.supply[previous],
                    data.outdoor[previous],
                    trusted=not data.hot_water[previous],
                    hot_water=float(data.hot_water[previous]),
                    **also(previous),
                ),
            )
            if not np.isnan(room):
                live.update(room)
        states[index] = live.mean
    return states


def stepped(amplitude: float, hours: float, seed: int = 2):
    rng = np.random.default_rng(seed)
    state = {"until": -1.0, "offset": 0.0}

    def told_at(house: SimulatedHouse) -> float:
        if house.hours >= state["until"]:
            state["offset"] = float(rng.choice([-amplitude, 0.0, amplitude]))
            state["until"] = house.hours + hours
        return house.outdoor() + state["offset"]

    return told_at
