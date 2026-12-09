"""The house as two thermal masses driven by temperatures alone.

    d emitter / dt = water (supply - emitter) + emitter_room (room - emitter)
    d room / dt    = room_emitter (emitter - room)
                     + room_outdoor (outdoor - room) + disturbance

The emitter is what the heating water warms first: the radiators and the water
in them, or the concrete slab with floor heating. The room is the air and
everything that follows it within the hour: furniture, inner walls. Supply is
the water temperature the heat pump sends out, outdoor the real outdoor
temperature, and the disturbance (K/h) what the model does not explain: sun,
people, cooking, model error.

Every parameter is a rate, per hour. Nothing here is in watts, because a house
with only thermometers cannot tell watts apart: the history fixes how fast and
how far temperatures move, not the heat behind them. The four rates come from a
prior for the kind of emitter and are then fitted to the house's own history
(see identify.py).

The heat pump cannot cool. When the supply falls below the emitter the
compressor stops and the water only circulates, so the water's pull on the
emitter is never negative. The filter and the plan both keep to that.

While the heat pump heats its hot water tank, no water reaches the emitter at
all, and the emitter cools towards the room. The plan cannot know when that
will happen, so it uses the water rate that gives the emitter the same heat on
average (see hot_water.py).
"""

from __future__ import annotations

import math
from dataclasses import asdict, dataclass, field
from typing import Any, Final

import numpy as np

from .model import expm

ROOM, EMITTER = 0, 1
STATES: Final = 2
SUPPLY, OUTDOOR, DISTURBANCE = 0, 1, 2
INPUTS: Final = 3

# Rates the fit may choose from, per hour. Wider than any house, narrow enough
# that a fit on poor data cannot run off to something unphysical.
LOWEST_RATE: Final = 1e-4
HIGHEST_RATE: Final = 20.0


@dataclass(frozen=True)
class HouseParameters:
    """The four rates of the model, per hour."""

    # How fast the heating water moves the emitter towards the supply.
    water: float
    # How fast the room moves the emitter towards it.
    emitter_room: float
    # How fast the emitter moves the room towards it.
    room_emitter: float
    # How fast the outdoors moves the room towards it.
    room_outdoor: float

    def as_array(self) -> np.ndarray:
        return np.array(
            [self.water, self.emitter_room, self.room_emitter, self.room_outdoor]
        )

    @classmethod
    def from_array(cls, values: np.ndarray) -> HouseParameters:
        clipped = np.clip(np.asarray(values, dtype=float), LOWEST_RATE, HIGHEST_RATE)
        return cls(*(float(value) for value in clipped))

    def as_dict(self) -> dict[str, float]:
        return asdict(self)

    @classmethod
    def from_dict(cls, values: dict[str, Any]) -> HouseParameters:
        return cls.from_array(
            np.array(
                [
                    float(values["water"]),
                    float(values["emitter_room"]),
                    float(values["room_emitter"]),
                    float(values["room_outdoor"]),
                ]
            )
        )


# What a house with each kind of emitter typically looks like.
#
# Radiators: about 1 MJ/K of water and steel, warmed by some 800 W/K of flow
# and giving off about 250 W/K; a house of 20 MJ/K losing 200 W/K. One degree
# of supply then moves the room about half a degree in the long run.
#
# Floor heating: a slab of about 35 MJ/K (10 cm of concrete over 150 m²),
# warmed by some 800 W/K from its pipes, giving 1600 W/K to a room of 10 MJ/K
# that loses 200 W/K. The slab takes many hours to follow, and moves the room
# about three quarters of a degree per degree.
PRIORS: Final[dict[str, HouseParameters]] = {
    "radiators": HouseParameters(
        water=3.0, emitter_room=0.9, room_emitter=0.045, room_outdoor=0.036
    ),
    "floor": HouseParameters(
        water=0.08, emitter_room=0.16, room_emitter=0.58, room_outdoor=0.072
    ),
}
# How far from the prior a house is expected to be: a standard deviation of
# the natural logarithm of each rate, so 0.7 is about a factor of two.
PRIOR_SPREAD: Final = 0.7


def prior(floor_heating: bool) -> HouseParameters:
    return PRIORS["floor" if floor_heating else "radiators"]


@dataclass(frozen=True, eq=False)
class HouseModel:
    """The continuous model and its exact discretizations."""

    parameters: HouseParameters
    _discrete: dict[float, tuple[np.ndarray, np.ndarray]] = field(
        default_factory=dict, repr=False
    )

    @property
    def a(self) -> np.ndarray:
        p = self.parameters
        return np.array(
            [
                [-(p.room_emitter + p.room_outdoor), p.room_emitter],
                [p.emitter_room, -(p.water + p.emitter_room)],
            ]
        )

    @property
    def b(self) -> np.ndarray:
        p = self.parameters
        return np.array(
            [
                [0.0, p.room_outdoor, 1.0],
                [p.water, 0.0, 0.0],
            ]
        )

    def discretize(self, hours: float) -> tuple[np.ndarray, np.ndarray]:
        """Exact zero-order-hold discretization: x+ = ad x + bd v."""
        key = round(float(hours), 6)
        if key not in self._discrete:
            augmented = np.zeros((STATES + INPUTS, STATES + INPUTS))
            augmented[:STATES, :STATES] = self.a
            augmented[:STATES, STATES:] = self.b
            exponential = expm(augmented * float(hours))
            self._discrete[key] = (
                exponential[:STATES, :STATES],
                exponential[:STATES, STATES:],
            )
        return self._discrete[key]

    def steady_state(self, supply: float, outdoor: float, disturbance: float):
        """Where room and emitter settle with these inputs held."""
        return np.linalg.solve(
            self.a, -self.b @ np.array([supply, outdoor, disturbance])
        )

    def supply_gain(self) -> float:
        """How far the room settles per degree of supply, between 0 and 1.

        The rest of each degree of difference between supply and outdoors
        goes to the outdoors, so the room settles at
        outdoor + gain * (supply - outdoor) + disturbance / loss.
        """
        p = self.parameters
        share = p.water / (p.water + p.emitter_room)
        drive = p.room_emitter * share
        return drive / (drive + p.room_outdoor)

    def disturbance_gain(self) -> float:
        """How far the room settles per K/h of disturbance, in K."""
        return float(self.steady_state(0.0, 0.0, 1.0)[ROOM])

    def time_constants(self) -> tuple[float, float]:
        """The fast and the slow time constant, in hours.

        The fast one is mostly the emitter catching up with the water, the
        slow one the whole house following the outdoors.
        """
        rates = sorted(-np.linalg.eigvals(self.a).real, reverse=True)
        return 1.0 / rates[0], 1.0 / rates[1]

    def describe(self) -> dict[str, float]:
        fast, slow = self.time_constants()
        return {
            "supply_gain": self.supply_gain(),
            "fast_hours": fast,
            "slow_hours": slow,
            "disturbance_gain": self.disturbance_gain(),
        }

    def flow(self, supply: float, emitter: float) -> float:
        """How fast the water warms the emitter, in K/h. Never negative."""
        return self.parameters.water * max(supply - emitter, 0.0)


def log_distance(a: HouseParameters, b: HouseParameters) -> float:
    """How far apart two houses are, in prior spreads."""
    return float(
        math.sqrt(np.sum((np.log(a.as_array()) - np.log(b.as_array())) ** 2))
        / PRIOR_SPREAD
    )
