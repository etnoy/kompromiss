"""Fit the house's thermal settings to what was measured.

The defaults describe a typical house, and a house that differs much from them
makes poor plans: the learned unexplained heat removes a steady offset but not
wrong dynamics. This replays the stored history through the same models the
planner uses, with the temperatures the heat pump was told, and searches for
the thermal mass (and, with floor heating, the slab's) whose replay follows
the measured indoor temperature best. It only suggests; nothing is changed.

Each replay starts from the measured indoor temperature at the start of an
unbroken stretch of history. Paused quarters, gaps and quarters without a
reading end a stretch: while paused the heat pump heats on its own curve.
A constant unexplained heat is fitted along with each candidate, so the fit
judges the dynamics rather than a steady offset the estimator removes anyway,
and so is where each stretch starts in states no sensor measures, such as the
slab. The replay is linear in both, so they come from least squares.

The search is a coarse-to-fine grid in log space. It is cheap, needs nothing
beyond NumPy, and cannot wander off into unphysical values.

The resistance is held at its setting. The model's heat is (target - u) / R,
so scaling R up and every capacitance down by the same factor, the slab's
resistance with R, replays exactly the same temperatures: the history fixes
the time constants, not R. Measuring R needs the heat really delivered, which
the history does not have. With R held, the masses are what the fit can find.
"""

from __future__ import annotations

import math
from collections.abc import Callable, Sequence
from dataclasses import dataclass, replace
from datetime import datetime
from typing import Any, Final

import numpy as np

from ..const import (
    DEFAULT_FLOOR_HEATING,
    DEFAULT_FLOOR_THERMAL_CAPACITANCE,
    DEFAULT_FLOOR_THERMAL_RESISTANCE,
)
from .model import DISTURBANCE, HEAT, OUTDOOR, ROOM, floor_heating_model, house_model

# The history's quarter hours, in seconds.
STEP: Final = 900.0
# Least data worth fitting: half a day of quarters the heat pump got the plan.
MINIMUM_HOURS: Final = 12.0
# Least spread, 5th to 95th percentile, of told minus the real outdoor
# temperature. Without it the heat follows the weather and every thermal mass
# replays alike.
MINIMUM_SWING: Final = 2.0
# Shorter stretches are dropped: their start dominates them.
MINIMUM_STRETCH: Final = 4
# Above these the fit counts as confident, given no value at a search limit.
CONFIDENT_HOURS: Final = 24.0
CONFIDENT_SWING: Final = 4.0
CONFIDENT_ERROR: Final = 0.3
# A suggestion has to improve the replay by this much to be worth making.
WORTHWHILE_ERROR: Final = 0.05
WORTHWHILE_RATIO: Final = 0.8

# Where the search looks. Wider than the settings allow, so a house outside
# them shows up as such instead of at a limit.
BOUNDS: Final[dict[str, tuple[float, float]]] = {
    "thermal_capacitance": (1e6, 5e8),
    "floor_thermal_capacitance": (1e6, 5e8),
}
# Grid points per parameter in the first round and in each finer one.
_COARSE: Final = 9
_FINE: Final = 5
_ROUNDS: Final = 6


@dataclass(frozen=True)
class FitParameters:
    """The settings a replay depends on."""

    target_temperature: float
    heater_thermal_power: float
    thermal_resistance: float
    thermal_capacitance: float
    floor_heating: bool = DEFAULT_FLOOR_HEATING
    floor_thermal_resistance: float = DEFAULT_FLOOR_THERMAL_RESISTANCE
    floor_thermal_capacitance: float = DEFAULT_FLOOR_THERMAL_CAPACITANCE


@dataclass(frozen=True)
class _Stretch:
    """Unbroken quarter hours with everything a replay needs."""

    indoor: np.ndarray
    outdoor: np.ndarray
    told: np.ndarray


def _number(value: Any) -> float | None:
    if isinstance(value, (int, float)) and math.isfinite(value):
        return float(value)
    return None


def stretches(rows: Sequence[dict[str, Any]]) -> list[_Stretch]:
    """Split history rows into runs a replay can use.

    A row counts when it covers a whole quarter, has indoor, outdoor and told,
    and was not paused. Anything else, or a missing quarter, ends a run.
    """
    found: list[_Stretch] = []
    run: list[tuple[float, float, float]] = []
    previous: float | None = None

    def close() -> None:
        if len(run) >= MINIMUM_STRETCH:
            indoor, outdoor, told = (np.array(column) for column in zip(*run))
            found.append(_Stretch(indoor, outdoor, told))
        run.clear()

    for row in rows:
        start = datetime.fromisoformat(row["start"]).timestamp()
        end = datetime.fromisoformat(row["end"]).timestamp()
        values = (
            _number(row.get("indoor")),
            _number(row.get("outdoor")),
            _number(row.get("told")),
        )
        usable = (
            end - start == STEP
            and not row.get("paused")
            and all(value is not None for value in values)
        )
        if not usable or (previous is not None and start - previous != STEP):
            close()
        if usable:
            run.append(values)  # type: ignore[arg-type]
            previous = start
        else:
            previous = None
    close()
    return found


def _heat(parameters: FitParameters, told: np.ndarray) -> np.ndarray:
    """The heat the planner expects for `told`, as MPCRegulator.heat_for."""
    return np.clip(
        (parameters.target_temperature - told) / parameters.thermal_resistance,
        0.0,
        parameters.heater_thermal_power,
    )


def _model(parameters: FitParameters):
    if parameters.floor_heating:
        return floor_heating_model(
            parameters.thermal_resistance,
            parameters.thermal_capacitance,
            parameters.floor_thermal_resistance,
            parameters.floor_thermal_capacitance,
        )
    return house_model(parameters.thermal_resistance, parameters.thermal_capacitance)


def _replay(
    candidates: Sequence[FitParameters], stretch: _Stretch
) -> tuple[np.ndarray, np.ndarray]:
    """Indoor temperature each candidate predicts, after the first quarter.

    Returns the replay and how the unknowns move it, shaped (candidates,
    quarters - 1) and (candidates, quarters - 1, states). The unknowns are
    one watt of unexplained heat and then one degree more in each unmeasured
    state at the start, such as the slab. The prediction is the replay plus
    the second times the unknowns.
    """
    models = [_model(candidate) for candidate in candidates]
    discrete = [model.discretize(STEP) for model in models]
    ad = np.stack([pair[0] for pair in discrete])
    bd = np.stack([pair[1] for pair in discrete])
    heat = np.stack([_heat(candidate, stretch.told) for candidate in candidates])
    states = ad.shape[1]

    # Each quarter's means stand for its middle, so between two middles the
    # inputs are half of each quarter's.
    heat_step = (heat[:, :-1] + heat[:, 1:]) / 2
    outdoor_step = (stretch.outdoor[:-1] + stretch.outdoor[1:]) / 2

    # Unmeasured states start where the first quarter's inputs would settle
    # them, as the estimator assumes after a gap; the fit corrects that guess.
    start = []
    for index, model in enumerate(models):
        inputs = np.zeros(3)
        inputs[HEAT] = heat[index, 0]
        inputs[OUTDOOR] = stretch.outdoor[0]
        guess = model.steady_state(inputs)
        guess[ROOM] = stretch.indoor[0]
        start.append(guess)
    state = np.stack(start)
    # Column 0 follows one watt of unexplained heat from a start where it has
    # settled in the unmeasured states; the others follow each unit start.
    unknown = np.zeros((len(candidates), states, states))
    for index, model in enumerate(models):
        unit = np.zeros(3)
        unit[DISTURBANCE] = 1.0
        unknown[index, :, 0] = model.steady_state(unit)
        unknown[index, ROOM, 0] = 0.0
        unknown[index, 1:, 1:] = np.eye(states - 1)

    quarters = len(stretch.indoor)
    replay = np.empty((len(candidates), quarters - 1))
    moves = np.empty((len(candidates), quarters - 1, states))
    for step in range(quarters - 1):
        state = (
            np.einsum("kij,kj->ki", ad, state)
            + bd[:, :, HEAT] * heat_step[:, step, None]
            + bd[:, :, OUTDOOR] * outdoor_step[step]
        )
        unknown = np.einsum("kij,kjm->kim", ad, unknown)
        unknown[:, :, 0] += bd[:, :, DISTURBANCE]
        replay[:, step] = state[:, ROOM]
        moves[:, step] = unknown[:, ROOM]
    return replay, moves


def replay_errors(
    candidates: Sequence[FitParameters], runs: Sequence[_Stretch]
) -> tuple[np.ndarray, np.ndarray]:
    """RMS replay error of each candidate and the unexplained heat it needs.

    One unexplained heat holds for all of the history; the unmeasured states'
    start is fitted per stretch. Both by linear least squares.
    """
    replays = [_replay(candidates, run) for run in runs]
    residual = np.concatenate(
        [run.indoor[None, 1:] - replay for run, (replay, _) in zip(runs, replays)],
        axis=1,
    )
    states = replays[0][1].shape[2]
    rows = residual.shape[1]
    columns = 1 + (states - 1) * len(runs)
    errors = np.empty(len(candidates))
    heat = np.empty(len(candidates))
    for index in range(len(candidates)):
        design = np.zeros((rows, columns))
        row = 0
        for number, (_, moves) in enumerate(replays):
            span = slice(row, row + moves.shape[1])
            design[span, 0] = moves[index, :, 0]
            first = 1 + (states - 1) * number
            design[span, first : first + states - 1] = moves[index, :, 1:]
            row = span.stop
        unknowns = np.linalg.lstsq(design, residual[index], rcond=None)[0]
        error = residual[index] - design @ unknowns
        errors[index] = math.sqrt(float(np.mean(error**2)))
        heat[index] = unknowns[0]
    return errors, heat


def _search(
    error: Callable[[np.ndarray], np.ndarray], keys: Sequence[str]
) -> np.ndarray:
    """Coarse-to-fine grid search over log-spaced values within BOUNDS."""
    limits = np.log([BOUNDS[key] for key in keys])
    low, high = limits[:, 0].copy(), limits[:, 1].copy()
    best: np.ndarray | None = None
    best_error = math.inf
    points = _COARSE
    for _ in range(_ROUNDS):
        axes = [np.linspace(lo, hi, points) for lo, hi in zip(low, high)]
        grid = np.stack(np.meshgrid(*axes, indexing="ij"), axis=-1).reshape(
            -1, len(keys)
        )
        errors = error(np.exp(grid))
        index = int(np.argmin(errors))
        if best is None or errors[index] < best_error:
            best_error = float(errors[index])
            best = grid[index]
        spacing = (high - low) / (points - 1)
        low = np.maximum(best - spacing, limits[:, 0])
        high = np.minimum(best + spacing, limits[:, 1])
        points = _FINE
    return np.exp(best)


def _at_limit(value: float, key: str) -> bool:
    low, high = BOUNDS[key]
    return value <= low * 1.05 or value >= high / 1.05


def _swing(runs: Sequence[_Stretch]) -> float:
    offsets = np.concatenate([run.told - run.outdoor for run in runs])
    low, high = np.percentile(offsets, [5, 95])
    return float(high - low)


def _values(parameters: FitParameters, keys: Sequence[str]) -> dict[str, float]:
    return {key: float(getattr(parameters, key)) for key in keys}


def fit(rows: Sequence[dict[str, Any]], current: FitParameters) -> dict[str, Any]:
    """Suggest thermal settings that replay the history best.

    The result is plain data for the diagnostics and the panel. `status` is
    "not_enough_data" until there is enough history with enough variation in
    what the heat pump was told, else "ok"; `confidence` is "high" or "low".
    """
    runs = stretches(rows)
    quarters = sum(len(run.indoor) for run in runs)
    hours = quarters * STEP / 3600
    swing = _swing(runs) if runs else 0.0
    keys = ["thermal_resistance", "thermal_capacitance"]
    if current.floor_heating:
        keys += ["floor_thermal_resistance", "floor_thermal_capacitance"]
    result: dict[str, Any] = {
        "status": "not_enough_data",
        "reason": None,
        "confidence": None,
        "hours_used": hours,
        "stretches": len(runs),
        "offset_swing": swing,
        "required": {"hours": MINIMUM_HOURS, "offset_swing": MINIMUM_SWING},
        "current": _values(current, keys),
        "current_error": None,
        "current_unexplained_heat": None,
        "suggested": None,
        "suggested_error": None,
        "suggested_unexplained_heat": None,
        "at_search_limit": [],
        "worth_changing": False,
    }
    if runs:
        errors, heat = replay_errors([current], runs)
        result["current_error"] = float(errors[0])
        result["current_unexplained_heat"] = float(heat[0])
    if hours < MINIMUM_HOURS:
        result["reason"] = "too_little_data"
        return result
    if swing < MINIMUM_SWING:
        result["reason"] = "too_little_variation"
        return result

    masses = ["thermal_capacitance"]
    if current.floor_heating:
        masses.append("floor_thermal_capacitance")

    def error(grid: np.ndarray) -> np.ndarray:
        candidates = [
            replace(current, **dict(zip(masses, map(float, row)))) for row in grid
        ]
        return replay_errors(candidates, runs)[0]

    # Three significant digits are as many as the data can tell apart.
    best = [float(f"{value:.3g}") for value in _search(error, masses)]
    suggested = replace(current, **dict(zip(masses, best)))
    errors, heat = replay_errors([suggested], runs)
    error_after = float(errors[0])
    limited = [key for key in masses if _at_limit(getattr(suggested, key), key)]
    current_error = result["current_error"]
    confident = (
        hours >= CONFIDENT_HOURS
        and swing >= CONFIDENT_SWING
        and error_after <= CONFIDENT_ERROR
        and not limited
    )
    result |= {
        "status": "ok",
        "confidence": "high" if confident else "low",
        "suggested": _values(suggested, keys),
        "suggested_error": error_after,
        "suggested_unexplained_heat": float(heat[0]),
        "at_search_limit": limited,
        "worth_changing": current_error - error_after >= WORTHWHILE_ERROR
        and error_after <= current_error * WORTHWHILE_RATIO,
    }
    return result
