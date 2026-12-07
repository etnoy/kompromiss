"""Learn the heat the house model does not explain.

No model of a real house is exact. The estimator compares where the model said
the indoor temperature would be after an hour with where it is, and nudges an
unexplained heat term (sun, people, appliances, model error) to close the gap.

That term is information only: it tells how far off the model is. The plan
does not use it, and neither do the unmeasured temperatures the estimator
hands the planner, which are modelled as if nothing had been learned.

Each window needs to know which heat the heat pump really delivered. With a
supply water sensor the controller can tell: the heat for the temperature
Kompromiss sent, the heat for the real outdoor temperature (the heat pump is
not connected to Kompromiss), or neither, for example while it makes hot
water. Windows where the heat pump followed neither are not learned from, so
a heat pump that ignores its input is not mistaken for a house model error.
"""

from __future__ import annotations

from enum import StrEnum
from typing import Any

import numpy as np

from .model import DISTURBANCE, HEAT, OUTDOOR, ROOM, ThermalModel

# Indoor sensors often report tenths of a degree. Over an hour a typical house
# moves enough that a tenth is a modest error in the unexplained heat.
WINDOW = 3600.0
# Fraction of each window's error taken into the estimate, so it settles over
# a few hours and single noisy readings do not swing the plan.
GAIN = 0.3
# After a longer gap, such as a restart, the held inputs say nothing about the
# gap, so start a fresh window instead of learning from it.
LONGEST_GAP = 3 * WINDOW


class HeatSource(StrEnum):
    """Which heat the heat pump delivered during an interval."""

    SENT = "sent"  # the heat for the temperature Kompromiss sent
    REAL = "real"  # the heat for the real outdoor temperature
    UNKNOWN = "unknown"  # neither: do not learn from this interval


class DisturbanceEstimator:
    """Tracks unexplained heat and the states no sensor measures.

    It runs the model twice: with the unexplained heat, to learn it, and
    without, for the states the planner starts from.
    """

    def __init__(self, window: float = WINDOW, gain: float = GAIN) -> None:
        self._window = window
        self._gain = gain
        self._model: ThermalModel | None = None
        self.disturbance = 0.0
        self.residual: float | None = None
        # Whether the last window was learned from; None before the first.
        self.learned: bool | None = None
        # The most unexplained heat to believe in either direction, in W.
        self.limit = float("inf")
        self._restart()

    def _restart(self) -> None:
        # Window start states: with the unexplained heat and without it.
        self._start_state: np.ndarray | None = None
        self._plan_state: np.ndarray | None = None
        self._start_time: float | None = None
        self._last_time: float | None = None
        self._heat_integral = 0.0
        self._outdoor_integral = 0.0
        self._trusted = True
        # Heat for the sent and for the real outdoor temperature, held from the
        # last update until the next.
        self._held: tuple[float, float] | None = None
        self._held_outdoor: float | None = None

    def reset(self) -> None:
        """Forget everything, for a new model."""
        self.disturbance = 0.0
        self.residual = None
        self.learned = None
        self._restart()

    def saved(self) -> dict[str, Any] | None:
        """What was learned and the model it belongs to, to keep over a restart."""
        if self._model is None:
            return None
        return {
            "a": self._model.a.tolist(),
            "b": self._model.b.tolist(),
            "disturbance": self.disturbance,
        }

    def restore(self, saved: dict[str, Any]) -> None:
        """Continue from `saved`. A different model at the next update drops it."""
        self._model = ThermalModel(np.array(saved["a"]), np.array(saved["b"]))
        self.disturbance = float(saved["disturbance"])

    def hold(self, heat_sent: float, heat_real: float) -> None:
        """Record the heat each source gives from now until the next update."""
        self._held = (heat_sent, heat_real)

    def update(
        self,
        now: float,
        model: ThermalModel,
        indoor: float,
        outdoor: float,
        source: HeatSource,
    ) -> np.ndarray:
        """Account for the time since the last update and return the state now.

        `source` says which heat the heat pump delivered since the last update.
        The returned state has the measured indoor temperature and the
        modelled temperatures of anything unmeasured, such as a floor slab. It
        does not depend on the unexplained heat.
        """
        if not model.same_as(self._model):
            self._model = model
            self.reset()

        gap = None if self._last_time is None else now - self._last_time
        if (
            self._start_state is None
            or self._held is None
            or gap is None
            or gap > LONGEST_GAP
        ):
            return self._start(now, model, indoor, outdoor)

        if gap > 0:
            heat_sent, heat_real = self._held
            heat = heat_real if source is HeatSource.REAL else heat_sent
            self._heat_integral += heat * gap
            self._outdoor_integral += self._held_outdoor * gap
            self._trusted &= source is not HeatSource.UNKNOWN
        self._last_time = now
        self._held_outdoor = outdoor

        elapsed = now - self._start_time
        predicted = self._predict(model, elapsed, self._start_state, self.disturbance)
        planned = self._predict(model, elapsed, self._plan_state, 0.0)
        planned[ROOM] = indoor
        if elapsed < self._window:
            return planned

        residual = indoor - predicted[ROOM]
        self.residual = float(residual)
        self.learned = self._trusted
        if self._trusted:
            _, bd = model.discretize(elapsed)
            sensitivity = bd[ROOM, DISTURBANCE]
            self.disturbance = float(
                np.clip(
                    self.disturbance + self._gain * residual / sensitivity,
                    -self.limit,
                    self.limit,
                )
            )

        predicted[ROOM] = indoor
        self._start_state = predicted
        self._plan_state = planned
        self._start_time = now
        self._heat_integral = 0.0
        self._outdoor_integral = 0.0
        self._trusted = True
        return planned.copy()

    def _predict(
        self,
        model: ThermalModel,
        elapsed: float,
        start: np.ndarray,
        disturbance: float,
    ) -> np.ndarray:
        if elapsed <= 0:
            return start.copy()
        ad, bd = model.discretize(elapsed)
        inputs = np.zeros(3)
        inputs[HEAT] = self._heat_integral / elapsed
        inputs[OUTDOOR] = self._outdoor_integral / elapsed
        inputs[DISTURBANCE] = disturbance
        return ad @ start + bd @ inputs

    def _start(
        self, now: float, model: ThermalModel, indoor: float, outdoor: float
    ) -> np.ndarray:
        """Begin a window and return the state the planner starts from.

        The house is assumed to be in balance at today's readings.

        Unmeasured states start where they would settle if the heat matched
        what the house loses right now. Later windows correct them as the
        model runs alongside the measurements.
        """
        self._restart()
        self._start_state = self._balanced(model, indoor, outdoor, self.disturbance)
        self._plan_state = self._balanced(model, indoor, outdoor, 0.0)
        self._start_time = now
        self._last_time = now
        self._held_outdoor = outdoor
        return self._plan_state.copy()

    def _balanced(
        self, model: ThermalModel, indoor: float, outdoor: float, disturbance: float
    ) -> np.ndarray:
        loss = indoor - outdoor
        inputs = np.zeros(3)
        inputs[OUTDOOR] = outdoor
        # The heat that would hold today's indoor temperature: the steady state
        # of the room is the outdoor temperature plus R times the heat, so
        # solve for a heat that puts the room at the reading.
        unit = np.zeros(3)
        unit[HEAT] = 1.0
        per_watt = (
            model.steady_state(unit)[ROOM] - model.steady_state(np.zeros(3))[ROOM]
        )
        inputs[HEAT] = loss / per_watt - disturbance
        inputs[DISTURBANCE] = disturbance
        state = model.steady_state(inputs)
        state[ROOM] = indoor
        return state
