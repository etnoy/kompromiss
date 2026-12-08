"""Learn the heat the house model does not explain (offset-free MPC).

No model of a real house is exact. Without correction, a model that loses heat
a little too slowly makes the plan settle a little too cold, forever. The
estimator compares where the model said the indoor temperature would be after
an hour with where it is, and nudges an unexplained heat term (sun, people,
appliances, model error) to close the gap. The plan includes that term, which
removes the steady offset.

Each window needs to know which heat the heat pump really delivered. With a
supply water sensor the controller can tell: the heat for the temperature
Kompromiss sent, the heat for the real outdoor temperature (the heat pump is
not connected to Kompromiss), the heat the measured supply water stands for,
or none of these, for example while it makes hot water.

The measured heat covers a heat pump that heats but does not reach the heat
curve: one at its limit falls a few degrees short when the plan asks for a lot,
which is exactly when there is most to learn. Throwing those hours away left
the model blind on cold nights. The supply monitor (see supply.py) only gives a
measured heat while the supply stays near the heat curve, between the curves
for the temperature sent and the real outdoor temperature, so hot water,
defrosts and a heat curve setting that does not match still give none. Windows
with any interval like that are not learned from, so a heat pump doing
something else is not mistaken for a house model error.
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
    # The heat the measured supply water stands for, when the heat pump heats
    # but does not follow the heat curve exactly. Without one it is UNKNOWN.
    MEASURED = "measured"
    UNKNOWN = "unknown"  # neither: do not learn from this interval


class DisturbanceEstimator:
    """Tracks unexplained heat and the states no sensor measures."""

    def __init__(self, window: float = WINDOW, gain: float = GAIN) -> None:
        self._window = window
        self._gain = gain
        self._model: ThermalModel | None = None
        self.disturbance = 0.0
        self.residual: float | None = None
        # Whether the last window was learned from; None before the first.
        self.learned: bool | None = None
        # Start and end of the last window that closed, learned from or not.
        self.window: tuple[float, float] | None = None
        # The most unexplained heat to believe in either direction, in W.
        self.limit = float("inf")
        self._restart()

    def _restart(self) -> None:
        self._start_state: np.ndarray | None = None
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
        """Forget everything, for a new model or when asked to."""
        self.disturbance = 0.0
        self.residual = None
        self.learned = None
        self.window = None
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

    def update(  # pylint: disable=too-many-arguments
        self,
        now: float,
        model: ThermalModel,
        indoor: float,
        outdoor: float,
        source: HeatSource,
        *,
        measured: float | None = None,
    ) -> np.ndarray:
        """Account for the time since the last update and return the state now.

        `source` says which heat the heat pump delivered since the last update,
        and `measured` is that heat in W when the supply water shows it.
        The returned state has the measured indoor temperature and the
        estimated temperatures of anything unmeasured, such as a floor slab.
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
            if source is HeatSource.MEASURED and measured is None:
                source = HeatSource.UNKNOWN
            heat_sent, heat_real = self._held
            if source is HeatSource.REAL:
                heat = heat_real
            elif source is HeatSource.MEASURED:
                heat = measured
            else:
                heat = heat_sent
            self._heat_integral += heat * gap
            self._outdoor_integral += self._held_outdoor * gap
            self._trusted &= source is not HeatSource.UNKNOWN
        self._last_time = now
        self._held_outdoor = outdoor

        elapsed = now - self._start_time
        predicted = self._predict(model, elapsed)
        if elapsed < self._window:
            predicted[ROOM] = indoor
            return predicted

        residual = indoor - predicted[ROOM]
        self.residual = float(residual)
        self.learned = self._trusted
        self.window = (self._start_time, now)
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
        self._start_time = now
        self._heat_integral = 0.0
        self._outdoor_integral = 0.0
        self._trusted = True
        return predicted.copy()

    def _predict(self, model: ThermalModel, elapsed: float) -> np.ndarray:
        if elapsed <= 0:
            return self._start_state.copy()
        ad, bd = model.discretize(elapsed)
        inputs = np.zeros(3)
        inputs[HEAT] = self._heat_integral / elapsed
        inputs[OUTDOOR] = self._outdoor_integral / elapsed
        inputs[DISTURBANCE] = self.disturbance
        return ad @ self._start_state + bd @ inputs

    def _start(
        self, now: float, model: ThermalModel, indoor: float, outdoor: float
    ) -> np.ndarray:
        """Begin a window, assuming the house is in balance at today's readings.

        Unmeasured states start where they would settle if the heat matched
        what the house loses right now. Later windows correct them as the
        model runs alongside the measurements.
        """
        self._restart()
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
        inputs[HEAT] = loss / per_watt - self.disturbance
        inputs[DISTURBANCE] = self.disturbance
        state = model.steady_state(inputs)
        state[ROOM] = indoor
        self._start_state = state
        self._start_time = now
        self._last_time = now
        self._held_outdoor = outdoor
        return state.copy()
