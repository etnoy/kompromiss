from __future__ import annotations

from dataclasses import dataclass, replace
from typing import Any, Final

import numpy as np

from .house import EMITTER, ROOM, HouseModel

DISTURBANCE_STATE: Final = 2
FILTER_STATES: Final = 3


@dataclass(frozen=True)
class FilterNoise:
    room: float = 0.05
    emitter: float = 0.3
    disturbance: float = 0.03
    reading: float = 0.06
    untrusted: float = 10.0

    def process(self, hours: float, trusted: bool) -> np.ndarray:
        scale = hours * (1.0 if trusted else self.untrusted)
        return np.diag([self.room**2, self.emitter**2, self.disturbance**2]) * scale


NOISE: Final = FilterNoise()
_START_SPREAD: Final = np.array([0.1, 3.0, 0.1])


def augmented(model: HouseModel, hours: float) -> tuple[np.ndarray, np.ndarray]:
    ad, bd = model.discretize(hours)
    transition = np.eye(FILTER_STATES)
    transition[:2, :2] = ad
    transition[:2, DISTURBANCE_STATE] = bd[:, 2]
    inputs = np.zeros((FILTER_STATES, 2))
    inputs[:2, :] = bd[:, :2]
    return transition, inputs


def balanced_emitter(model: HouseModel, room: float, supply: float) -> float:
    p = model.parameters
    if supply <= room:
        return room
    return (p.water * supply + p.emitter_room * room) / (p.water + p.emitter_room)


START_DISTURBANCE = 1.0


@dataclass(frozen=True)
class Heating:
    supply: float | None
    outdoor: float
    trusted: bool = True
    hot_water: float = 0.0
    addon: float = 0.0
    running: float = 1.0
    daily: float = 0.0

    @property
    def boost(self) -> float:
        return max(self.addon, 0.0)

    @property
    def share_running(self) -> float:
        return min(max(self.running, 0.0), 1.0)


class HouseFilter:
    def __init__(self, noise: FilterNoise = NOISE) -> None:
        self.noise = noise
        self.mean: np.ndarray | None = None
        self.covariance: np.ndarray | None = None
        self.innovation: float | None = None
        self.innovation_variance: float | None = None

    @property
    def started(self) -> bool:
        return self.mean is not None

    def start(
        self,
        model: HouseModel,
        room: float,
        supply: float,
        outdoor: float | None = None,
    ) -> None:
        emitter = balanced_emitter(model, room, supply)
        disturbance = 0.0
        if outdoor is not None:
            p = model.parameters
            drift = p.room_emitter * (emitter - room) + p.room_outdoor * (
                outdoor - room
            )
            disturbance = min(max(-drift, -START_DISTURBANCE), START_DISTURBANCE)
        self.mean = np.array([room, emitter, disturbance])
        self.covariance = np.diag(_START_SPREAD**2)
        self.innovation = None
        self.innovation_variance = None

    def adopt(self, emitter: float | None, disturbance: float | None) -> None:
        if self.mean is None or emitter is None or disturbance is None:
            return
        self.mean = self.mean.copy()
        self.mean[EMITTER] = emitter
        self.mean[DISTURBANCE_STATE] = disturbance

    def shift_disturbance(self, change: float) -> None:
        if self.mean is None:
            return
        self.mean = self.mean.copy()
        self.mean[DISTURBANCE_STATE] += change

    def loosen(self) -> None:
        if self.covariance is None:
            return
        floor = np.diag(_START_SPREAD**2)
        self.covariance = np.maximum(self.covariance, floor * 0.25)

    def predict(self, model: HouseModel, hours: float, heating: Heating) -> None:
        if self.mean is None or self.covariance is None or hours <= 0:
            return
        share = min(max(heating.hot_water, 0.0), 1.0)
        self._advance(model, hours * share, replace(heating, supply=None))
        self._advance(model, hours * (1 - share), heating)

    def _advance(self, model: HouseModel, hours: float, heating: Heating) -> None:
        if self.mean is None or self.covariance is None or hours <= 0:
            return
        supply, boost, running = heating.supply, heating.boost, heating.share_running
        if supply is None:
            model = HouseModel(replace(model.parameters, water=0.0))
            supply, boost, running = 0.0, 0.0, 1.0
        transition, inputs = augmented(model, hours)
        emitter = float(self.mean[EMITTER])
        effective = emitter + running * max(supply - emitter, 0.0) + boost
        self.mean = transition @ self.mean + inputs @ np.array(
            [effective, heating.outdoor]
        )
        self.mean[:DISTURBANCE_STATE] += (
            transition[:DISTURBANCE_STATE, DISTURBANCE_STATE] * heating.daily
        )
        self.covariance = (
            transition @ self.covariance @ transition.T
            + self.noise.process(hours, heating.trusted)
        )

    def update(self, room: float) -> float:
        if self.mean is None or self.covariance is None:
            raise RuntimeError("The filter has not started")
        innovation = room - float(self.mean[ROOM])
        variance = float(self.covariance[ROOM, ROOM]) + self.noise.reading**2
        gain = self.covariance[:, ROOM] / variance
        self.mean = self.mean + gain * innovation
        keep = np.eye(FILTER_STATES)
        keep[:, ROOM] -= gain
        self.covariance = (
            keep @ self.covariance @ keep.T
            + np.outer(gain, gain) * self.noise.reading**2
        )
        self.innovation = innovation
        self.innovation_variance = variance
        return innovation

    @property
    def room(self) -> float | None:
        return None if self.mean is None else float(self.mean[ROOM])

    @property
    def emitter(self) -> float | None:
        return None if self.mean is None else float(self.mean[EMITTER])

    @property
    def disturbance(self) -> float:
        return 0.0 if self.mean is None else float(self.mean[DISTURBANCE_STATE])

    def spread(self) -> list[float] | None:
        if self.covariance is None:
            return None
        return [float(value) for value in np.sqrt(np.diag(self.covariance))]

    def saved(self) -> dict[str, Any] | None:
        if self.mean is None or self.covariance is None:
            return None
        return {
            "mean": self.mean.tolist(),
            "covariance": self.covariance.tolist(),
        }

    def restore(self, saved: dict[str, Any]) -> None:
        mean = np.array(saved["mean"], dtype=float)
        covariance = np.array(saved["covariance"], dtype=float)
        if mean.shape != (FILTER_STATES,) or covariance.shape != (
            FILTER_STATES,
            FILTER_STATES,
        ):
            raise ValueError("A saved filter of another shape")
        if not (np.all(np.isfinite(mean)) and np.all(np.isfinite(covariance))):
            raise ValueError("A saved filter with values that are not finite")
        self.mean = mean
        self.covariance = covariance
