"""A simulated house and heat pump to test learning and planning against.

The house follows the same two-mass structure as house.py, but the heat pump
around it behaves like a real one: its supply water lags the heat curve,
falls short when it runs at its capacity, idles when the curve asks for water
colder than the emitter, and makes hot water now and then. The sun warms the
house by day, the outdoor temperature swings, and the thermometer reads in
tenths. None of that is in the model the code learns, which is the point.
"""

from __future__ import annotations

import math
from dataclasses import dataclass, field
from typing import Any

import numpy as np

from custom_components.kompromiss.regulator.house import (
    HouseModel,
    HouseParameters,
)

MINUTE = 1 / 60


@dataclass
class HeatPump:
    """Told an outdoor temperature, it aims for intercept + slope * told."""

    slope: float = -0.7
    intercept: float = 35.0
    maximum_supply: float = 55.0
    # Most the water may warm the emitter, in K/h: the compressor's capacity.
    capacity: float = 40.0
    # How fast the supply follows its setpoint, per hour.
    response: float = 6.0
    # Hours between hot water runs, and how long each takes.
    hot_water_every: float | None = None
    hot_water_for: float = 0.5

    def setpoint(self, told: float) -> float:
        return min(self.intercept + self.slope * told, self.maximum_supply)


@dataclass
class SimulatedHouse:  # pylint: disable=too-many-instance-attributes
    parameters: HouseParameters
    pump: HeatPump = field(default_factory=HeatPump)
    # Mean and daily swing of the outdoor temperature, in °C.
    outdoor_mean: float = 0.0
    outdoor_swing: float = 4.0
    # Peak warming from the sun at midday, in K/h.
    sun: float = 0.0
    # A steady heat the model has to learn, in K/h.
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

    def settle(self, told: float, hours: float = 48.0) -> None:
        """Run on one told temperature until the house has settled."""
        for _ in range(int(hours * 60)):
            self.step(told)

    def step(self, told: float) -> None:
        """One minute with the heat pump told `told`."""
        pump = self.pump
        target = pump.setpoint(told)
        if self.hot_water():
            # The radiators get nothing; the supply pipe cools with them.
            target = self.emitter
        self.supply += (target - self.supply) * (1 - math.exp(-pump.response * MINUTE))
        effective = max(self.supply, self.emitter)
        # At capacity the water cannot warm the emitter faster.
        most = self.emitter + pump.capacity / self.parameters.water
        effective = min(effective, most)
        state = np.array([self.room, self.emitter])
        inputs = np.array([effective, self.outdoor(), self.disturbance()])
        self.room, self.emitter = self._ad @ state + self._bd @ inputs
        self.hours += MINUTE

    def reading(self) -> float:
        """What a thermometer reading tenths shows."""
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


def run(
    house: SimulatedHouse,
    told_at,
    quarters: int,
    *,
    supply_sensor: bool = True,
    setpoint_sensor: bool = False,
) -> list[dict[str, Any]]:
    """Run the house for `quarters` quarter hours and return history rows.

    `told_at(house)` gives what the heat pump is told for the next minute.
    The rows look like PlanHistory.rows: means over each quarter.
    """
    rows = []
    for _ in range(quarters):
        sums = {
            "indoor": 0.0,
            "outdoor": 0.0,
            "told": 0.0,
            "supply": 0.0,
            "setpoint": 0.0,
        }
        for _ in range(15):
            told = told_at(house)
            house.step(told)
            sums["indoor"] += house.reading()
            sums["outdoor"] += house.outdoor()
            sums["told"] += told
            sums["supply"] += house.measured_supply()
            sums["setpoint"] += house.pump.setpoint(told)
        row = {name: value / 15 for name, value in sums.items()}
        if not supply_sensor:
            row["supply"] = None
        if not setpoint_sensor:
            row["setpoint"] = None
        row["paused"] = False
        rows.append(row)
    return rows


def stepped(amplitude: float, hours: float, seed: int = 2):
    """Told the outdoor temperature plus a random offset held `hours` at a time."""
    rng = np.random.default_rng(seed)
    state = {"until": -1.0, "offset": 0.0}

    def told_at(house: SimulatedHouse) -> float:
        if house.hours >= state["until"]:
            state["offset"] = float(rng.choice([-amplitude, 0.0, amplitude]))
            state["until"] = house.hours + hours
        return house.outdoor() + state["offset"]

    return told_at
