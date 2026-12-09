"""Estimate the room, the emitter and the disturbance with a Kalman filter.

Only the room has a thermometer. The emitter (radiators or a floor slab) and
the disturbance (sun, people, model error) are inferred from how the room
moves compared with what the model expected. The filter keeps a mean and a
covariance for all three: each reading moves every estimate in proportion to
how sure the filter was of it and how strongly it is tied to the room. A room
warmer than expected after a heat boost is then partly a warmer slab and partly
more free heat, in the proportions the model's covariance says.

The disturbance is a random walk: it holds unless the readings say otherwise,
so it removes a steady offset the way the old hourly estimate of unexplained
heat did, but every reading counts and nothing waits for a whole hour.

While the heat pump makes hot water, the emitter gets no water: that share of
the interval is predicted with no heat, whatever the supply sensor before the
diverter valve showed. Predicted with that hot water as heat, the room would
come out warmer than it is after every run, and the disturbance would carry
the difference as heat lost for good. While the heat pump does something else
the model does not describe, such as a long defrost, or hot water whose exact
minutes are unsure, the filter trusts the model less for that interval
instead of throwing it away: its process noise grows tenfold, so the next
readings decide more.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from typing import Any, Final

import numpy as np

from .house import EMITTER, ROOM, HouseModel

DISTURBANCE_STATE: Final = 2
FILTER_STATES: Final = 3


@dataclass(frozen=True)
class FilterNoise:
    """How much the filter distrusts the model and the thermometers."""

    # Standard deviation of each state's random change per square root of an
    # hour: room and emitter in K, disturbance in K/h.
    room: float = 0.05
    emitter: float = 0.3
    disturbance: float = 0.03
    # Standard deviation of an indoor reading, in K: the median of sensors
    # that report tenths, plus rooms that move a little apart.
    reading: float = 0.06
    # How much more the model is distrusted while the heat pump is not
    # heating the way the model assumes.
    untrusted: float = 10.0

    def process(self, hours: float, trusted: bool) -> np.ndarray:
        scale = hours * (1.0 if trusted else self.untrusted)
        return np.diag([self.room**2, self.emitter**2, self.disturbance**2]) * scale


NOISE: Final = FilterNoise()
# How unsure a fresh start is: the room is read, the emitter guessed from the
# supply, and the disturbance unknown.
_START_SPREAD: Final = np.array([0.1, 3.0, 0.1])


def augmented(model: HouseModel, hours: float) -> tuple[np.ndarray, np.ndarray]:
    """The filter's transition: room and emitter with the disturbance held.

    Returns the 3 x 3 state transition and the 3 x 2 input matrix for supply
    and outdoor temperature.
    """
    ad, bd = model.discretize(hours)
    transition = np.eye(FILTER_STATES)
    transition[:2, :2] = ad
    transition[:2, DISTURBANCE_STATE] = bd[:, 2]
    inputs = np.zeros((FILTER_STATES, 2))
    inputs[:2, :] = bd[:, :2]
    return transition, inputs


def balanced_emitter(model: HouseModel, room: float, supply: float) -> float:
    """Where the emitter sits when it has caught up with supply and room."""
    p = model.parameters
    if supply <= room:
        return room
    return (p.water * supply + p.emitter_room * room) / (p.water + p.emitter_room)


# The most unexplained warming a start may assume, in K/h either way.
START_DISTURBANCE = 1.0


class HouseFilter:
    """Tracks room, emitter and disturbance between readings."""

    def __init__(self, noise: FilterNoise = NOISE) -> None:
        self.noise = noise
        self.mean: np.ndarray | None = None
        self.covariance: np.ndarray | None = None
        # The last innovation (measured minus predicted room) and its
        # variance, for diagnostics.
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
        """Begin at a reading, with the emitter caught up with the supply.

        Given the outdoor temperature, the disturbance starts at what holds
        the room where it is: a house the heat pump has been heating on its
        own curve is about in balance, and assuming so plans no change until
        the readings say otherwise.
        """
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
        """Take the emitter and disturbance of a filter that ran over the whole
        history with the model in use, and keep the room.

        While the room holds steady, a warmer emitter and a larger heat loss
        cancel, so the readings cannot tell them apart. An estimate made with
        an older model can then stay wrong for days.
        """
        if self.mean is None or emitter is None or disturbance is None:
            return
        self.mean = self.mean.copy()
        self.mean[EMITTER] = emitter
        self.mean[DISTURBANCE_STATE] = disturbance

    def loosen(self) -> None:
        """Be less sure of the emitter and disturbance, for a changed model."""
        if self.covariance is None:
            return
        floor = np.diag(_START_SPREAD**2)
        self.covariance = np.maximum(self.covariance, floor * 0.25)

    def predict(  # pylint: disable=too-many-arguments
        self,
        model: HouseModel,
        hours: float,
        supply: float,
        outdoor: float,
        *,
        trusted: bool = True,
        hot_water: float = 0.0,
    ) -> None:
        """Move the estimate `hours` ahead with these inputs held.

        A supply colder than the emitter is the heat pump idling: the water
        then neither warms nor cools the emitter. The `hot_water` share of
        the time, first, the heat pump heats the tank and the emitter gets no
        water at all.
        """
        if self.mean is None or self.covariance is None or hours <= 0:
            return
        share = min(max(hot_water, 0.0), 1.0)
        self._advance(model, hours * share, None, outdoor, trusted)
        self._advance(model, hours * (1 - share), supply, outdoor, trusted)

    def _advance(  # pylint: disable=too-many-arguments,too-many-positional-arguments
        self,
        model: HouseModel,
        hours: float,
        supply: float | None,
        outdoor: float,
        trusted: bool,
    ) -> None:
        """predict() for one stretch. Without a supply no water flows through
        the emitter, so it cools towards the room alone."""
        if self.mean is None or self.covariance is None or hours <= 0:
            return
        if supply is None:
            model = HouseModel(replace(model.parameters, water=0.0))
            supply = 0.0
        transition, inputs = augmented(model, hours)
        effective = max(supply, float(self.mean[EMITTER]))
        self.mean = transition @ self.mean + inputs @ np.array([effective, outdoor])
        self.covariance = (
            transition @ self.covariance @ transition.T
            + self.noise.process(hours, trusted)
        )

    def update(self, room: float) -> float:
        """Take an indoor reading. Returns the innovation."""
        if self.mean is None or self.covariance is None:
            raise RuntimeError("The filter has not started")
        innovation = room - float(self.mean[ROOM])
        variance = float(self.covariance[ROOM, ROOM]) + self.noise.reading**2
        gain = self.covariance[:, ROOM] / variance
        self.mean = self.mean + gain * innovation
        # Joseph form keeps the covariance symmetric and positive.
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
        """Standard deviation of each estimate."""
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
