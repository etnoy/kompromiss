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

LOWEST_RATE: Final = 1e-4
HIGHEST_RATE: Final = 20.0


@dataclass(frozen=True)
class HouseParameters:
    water: float
    emitter_room: float
    room_emitter: float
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


PRIORS: Final[dict[str, HouseParameters]] = {
    "radiators": HouseParameters(
        water=3.0, emitter_room=0.9, room_emitter=0.045, room_outdoor=0.036
    ),
    "floor": HouseParameters(
        water=0.08, emitter_room=0.16, room_emitter=0.58, room_outdoor=0.072
    ),
}
HEATING: Final = tuple(PRIORS)
DEFAULT_HEATING: Final = "radiators"
PRIOR_SPREAD: Final = 0.7


def prior(heating: str | None) -> HouseParameters:
    return PRIORS.get(heating or DEFAULT_HEATING, PRIORS[DEFAULT_HEATING])


def prior_penalty(log_rates: np.ndarray) -> float:
    squared = np.array(
        [
            0.5
            * float(np.sum(((log_rates - np.log(p.as_array())) / PRIOR_SPREAD) ** 2))
            for p in PRIORS.values()
        ]
    )
    least = float(squared.min())
    return least - math.log(float(np.mean(np.exp(least - squared))))


def nearest_heating(parameters: HouseParameters) -> str:
    return min(PRIORS, key=lambda name: log_distance(parameters, PRIORS[name]))


@dataclass(frozen=True, eq=False)
class HouseModel:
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
        return np.linalg.solve(
            self.a, -self.b @ np.array([supply, outdoor, disturbance])
        )

    def supply_gain(self) -> float:
        p = self.parameters
        share = p.water / (p.water + p.emitter_room)
        drive = p.room_emitter * share
        return drive / (drive + p.room_outdoor)

    def disturbance_gain(self) -> float:
        return float(self.steady_state(0.0, 0.0, 1.0)[ROOM])

    def time_constants(self) -> tuple[float, float]:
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
        return self.parameters.water * max(supply - emitter, 0.0)


def log_distance(a: HouseParameters, b: HouseParameters) -> float:
    return float(
        math.sqrt(np.sum((np.log(a.as_array()) - np.log(b.as_array())) ** 2))
        / PRIOR_SPREAD
    )
