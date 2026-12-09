"""Learn the house from its own history.

Two things are fitted to the quarter-hour history, in this order:

1. The supply curve: which supply water the heat pump gives for each
   temperature it is told. With a supply sensor this is fitted to what the
   sensor measured, so a heat curve setting that does not match the heat pump,
   or a sensor on the return pipe, is learned rather than configured. With
   only a setpoint sensor it is fitted to the setpoint. Without either it is
   the heat curve from the settings.

2. The house: the four rates of house.py. The history is run through the
   Kalman filter (kalman.py) with candidate rates, and the rates that make the
   readings most likely are kept, with the prior for the kind of emitter
   holding them in place where the data says little. This is maximum a
   posteriori estimation over the filter's innovations: each reading's
   surprise, weighed by how sure the filter was.

The fit also replays forecasts 1, 3 and 6 hours ahead from every quarter, the
same way the plan forecasts, and compares them with assuming nothing changes.
That comparison, not the fit's own error, decides whether the result is used.
"""

from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass, replace
from typing import Any, Final

import numpy as np

from .house import (
    PRIOR_SPREAD,
    HouseModel,
    HouseParameters,
    log_distance,
)
from .kalman import NOISE, FilterNoise, augmented, balanced_emitter

STEP_HOURS: Final = 0.25
# Quarter hours after a restart of the filter whose surprises do not count:
# the emitter starts as a guess.
BURN_IN: Final = 8
# Least data worth fitting, in hours of quarters with readings.
MINIMUM_HOURS: Final = 24.0
# Hours and offset spread for a fit to count as confident.
CONFIDENT_HOURS: Final = 72.0
CONFIDENT_SWING: Final = 4.0
MINIMUM_SWING: Final = 1.5
LEADS: Final = (1, 3, 6)
# A quarter's supply this far above the supply curve is not space heating: hot
# water, most likely, through a sensor before the diverter valve. The
# radiators got no water then, so the quarter counts as one without heat.
HOT_WATER_MARGIN: Final = 8.0
# A supply curve fitted to measurements needs this many quarters, spanning
# this many degrees of told.
CURVE_ROWS: Final = 16
CURVE_SPAN: Final = 3.0
# How many evaluations the search may spend.
SEARCH_BUDGET: Final = 400


@dataclass(frozen=True)
class SupplyCurve:
    """Supply water = intercept + slope * told."""

    slope: float
    intercept: float
    # "measured", "setpoint" or "settings": what it was fitted to.
    source: str
    count: int = 0
    residual: float | None = None

    def __call__(self, told):
        return self.intercept + self.slope * told

    def told_for(self, supply: float) -> float | None:
        """The told temperature that gives this supply, or None on a flat curve."""
        if self.slope >= 0:
            return None
        return (supply - self.intercept) / self.slope

    def as_dict(self) -> dict[str, Any]:
        return {
            "slope": self.slope,
            "intercept": self.intercept,
            "source": self.source,
            "count": self.count,
            "residual": self.residual,
        }

    @classmethod
    def from_dict(cls, values: dict[str, Any]) -> SupplyCurve:
        return cls(
            slope=float(values["slope"]),
            intercept=float(values["intercept"]),
            source=str(values["source"]),
            count=int(values.get("count") or 0),
            residual=(
                None if values.get("residual") is None else float(values["residual"])
            ),
        )


def _line(points: list[tuple[float, float]]) -> tuple[float, float, float] | None:
    """Least squares slope, intercept and residual, or None when degenerate."""
    told = np.array([x for x, _ in points])
    supply = np.array([y for _, y in points])
    spread = float(np.sum((told - told.mean()) ** 2))
    if spread == 0:
        return None
    slope = float(np.sum((told - told.mean()) * (supply - supply.mean())) / spread)
    intercept = float(supply.mean() - slope * told.mean())
    residual = float(np.sqrt(np.mean((supply - intercept - slope * told) ** 2)))
    return slope, intercept, residual


def _trimmed_line(points: list[tuple[float, float]]):
    """A line through the points, refitted without the ones far off it.

    Hot water and defrosts put a few readings far from the curve, and a
    plain least squares line would tilt towards them.

    The first line is that tilted one: a few hot water readings at 55 °C
    lift it, so every ordinary reading sits below it by about the same
    amount. Which readings are far off is therefore judged from the median
    error, where the ordinary readings are, not from the line itself;
    judged from the line, most of them would go and the hot water stay.
    """
    fitted = _line(points)
    if fitted is None:
        return None
    for _ in range(2):
        slope, intercept, _ = fitted
        errors = np.array([y - intercept - slope * x for x, y in points])
        middle = float(np.median(errors))
        spread = float(np.median(np.abs(errors - middle))) * 1.4826
        limit = max(3.0 * spread, 1.0)
        kept = [
            p for p, e in zip(points, errors, strict=True) if abs(e - middle) <= limit
        ]
        if len(kept) < CURVE_ROWS or len(kept) == len(points):
            break
        points = kept
        fitted = _line(points)
        if fitted is None:
            return None
    return (*fitted, len(points))


def fit_supply_curve(
    rows: Sequence[dict[str, Any]], settings: SupplyCurve
) -> SupplyCurve:
    """The supply curve the history shows, or `settings` without enough of it.

    Only quarters where what the heat pump was told held steady for the half
    hour before count, so the supply had time to settle, and only while it
    heated: a supply close to the room is a heat pump that idles.
    """
    measured: list[tuple[float, float]] = []
    setpoints: list[tuple[float, float]] = []
    for index, row in enumerate(rows):
        told = row.get("told")
        if told is None or index < 2:
            continue
        before = [rows[index - 1].get("told"), rows[index - 2].get("told")]
        if any(value is None or abs(value - told) > 1.0 for value in before):
            continue
        supply, indoor = row.get("supply"), row.get("indoor")
        if supply is not None and (indoor is None or supply > indoor + 3.0):
            measured.append((float(told), float(supply)))
        if row.get("setpoint") is not None:
            setpoints.append((float(told), float(row["setpoint"])))

    for source, points in (("measured", measured), ("setpoint", setpoints)):
        if len(points) < CURVE_ROWS:
            continue
        told = [x for x, _ in points]
        if max(told) - min(told) < CURVE_SPAN:
            continue
        fitted = _trimmed_line(points)
        if fitted is None:
            continue
        slope, intercept, residual, count = fitted
        # A curve that does not get warmer as it gets colder outside is not
        # a heat curve; something else went on.
        if slope >= -0.05:
            continue
        return SupplyCurve(slope, intercept, source, count, residual)
    return settings


@dataclass
class Series:
    """The history as arrays, one entry per quarter hour."""

    indoor: np.ndarray
    outdoor: np.ndarray
    supply: np.ndarray
    trusted: np.ndarray
    # True where the heat pump made hot water: the emitter got no water.
    hot_water: np.ndarray
    # True where the filter has to start over: a gap or missing inputs.
    restart: np.ndarray
    # What the heat pump was told minus the real outdoor temperature.
    offset: np.ndarray

    @property
    def length(self) -> int:
        return len(self.indoor)


def series(rows: Sequence[dict[str, Any]], curve: SupplyCurve) -> Series:
    """Turn history rows into the filter's inputs.

    The supply input is the measured supply where there is one, and what the
    supply curve gives for what the heat pump was told otherwise. A quarter
    whose measured supply is far above the curve went to hot water: the
    filter takes it as a quarter without heat, and trusts the model less for
    it, since some minutes of it may have heated the house after all. Taken
    as heat, its 55 °C would tell the filter the emitter got a boost when it
    cooled, and the filter would carry the difference on as heat lost for
    good.
    """
    count = len(rows)
    indoor = np.full(count, np.nan)
    outdoor = np.full(count, np.nan)
    supply = np.full(count, np.nan)
    offset = np.full(count, np.nan)
    trusted = np.ones(count, dtype=bool)
    hot_water = np.zeros(count, dtype=bool)
    restart = np.zeros(count, dtype=bool)
    usable_before = False
    for index, row in enumerate(rows):
        told, out = row.get("told"), row.get("outdoor")
        if row.get("indoor") is not None:
            indoor[index] = float(row["indoor"])
        usable = told is not None and out is not None
        if usable:
            outdoor[index] = float(out)
            offset[index] = float(told) - float(out)
            expected = float(curve(float(told)))
            measured = row.get("supply")
            if measured is None:
                supply[index] = expected
            else:
                supply[index] = float(measured)
                hot_water[index] = float(measured) > expected + HOT_WATER_MARGIN
                trusted[index] = not hot_water[index]
        restart[index] = usable and not usable_before
        usable_before = usable
    return Series(indoor, outdoor, supply, trusted, hot_water, restart, offset)


def _without_water(model: HouseModel) -> HouseModel:
    """The house while the heat pump makes hot water: no water flows."""
    return HouseModel(replace(model.parameters, water=0.0))


@dataclass
class FilterRun:
    """What one pass of the filter over a series gave."""

    # Negative log likelihood of the readings, without the prior.
    cost: float
    innovations: np.ndarray
    variances: np.ndarray
    # Filtered states after each quarter's reading, NaN where none.
    states: np.ndarray
    counted: int


def run_filter(  # pylint: disable=too-many-locals,too-many-statements
    model: HouseModel, data: Series, noise: FilterNoise = NOISE
) -> FilterRun:
    """Filter the whole series with one model.

    The same filter as HouseFilter, written out with plain numbers: the fit
    runs it a few hundred times over a month of quarters, and NumPy's cost
    per call is far more than the arithmetic of three states. The
    covariance is symmetric, so six numbers hold it.
    """
    # The step's coefficients while heating and while making hot water.
    coefficients = {}
    for hot, stepped in ((False, model), (True, _without_water(model))):
        transition, inputs = augmented(stepped, STEP_HOURS)
        coefficients[hot] = (
            *transition[:2].ravel().tolist(),
            *inputs[:2].ravel().tolist(),
        )
    noises = {
        trusted: np.diag(noise.process(STEP_HOURS, trusted)).tolist()
        for trusted in (True, False)
    }
    reading = noise.reading**2
    s0, s1, s2 = (0.1**2, 3.0**2, 0.1**2)
    indoor = data.indoor.tolist()
    outdoor = data.outdoor.tolist()
    supply = data.supply.tolist()
    trusted = data.trusted.tolist()
    hot_water = data.hot_water.tolist()
    restart = data.restart.tolist()
    count = data.length
    innovations = [math.nan] * count
    variances = [math.nan] * count
    states = [(math.nan, math.nan, math.nan)] * count
    log, isnan = math.log, math.isnan
    # Whether the filter is running; it starts over after a gap.
    running = False
    m0 = m1 = m2 = 0.0
    p00 = p01 = p02 = p11 = p12 = p22 = 0.0
    since_start = 0
    cost = 0.0
    counted = 0
    for index in range(count):
        out = outdoor[index]
        if isnan(out):
            running = False
            continue
        room = indoor[index]
        missing = isnan(room)
        if not running or restart[index]:
            if missing:
                running = False
                continue
            running = True
            m0, m1, m2 = room, balanced_emitter(model, room, supply[index]), 0.0
            p00, p01, p02, p11, p12, p22 = s0, 0.0, 0.0, s1, 0.0, s2
            since_start = 0
        else:
            previous = index - 1
            t00, t01, t02, t10, t11, t12, i00, i01, i10, i11 = coefficients[
                hot_water[previous]
            ]
            effective = max(supply[previous], m1)
            drive = outdoor[previous]
            m0, m1 = (
                t00 * m0 + t01 * m1 + t02 * m2 + i00 * effective + i01 * drive,
                t10 * m0 + t11 * m1 + t12 * m2 + i10 * effective + i11 * drive,
            )
            # transition @ covariance @ transition.T + process noise
            a00 = t00 * p00 + t01 * p01 + t02 * p02
            a01 = t00 * p01 + t01 * p11 + t02 * p12
            a02 = t00 * p02 + t01 * p12 + t02 * p22
            a10 = t10 * p00 + t11 * p01 + t12 * p02
            a11 = t10 * p01 + t11 * p11 + t12 * p12
            a12 = t10 * p02 + t11 * p12 + t12 * p22
            q0, q1, q2 = noises[trusted[previous]]
            p00 = a00 * t00 + a01 * t01 + a02 * t02 + q0
            p01 = a00 * t10 + a01 * t11 + a02 * t12
            p11 = a10 * t10 + a11 * t11 + a12 * t12 + q1
            p02, p12, p22 = a02, a12, p22 + q2
            since_start += 1
            if not missing:
                innovation = room - m0
                variance = p00 + reading
                k0, k1, k2 = p00 / variance, p01 / variance, p02 / variance
                m0, m1, m2 = (
                    m0 + k0 * innovation,
                    m1 + k1 * innovation,
                    m2 + k2 * innovation,
                )
                p00, p01, p02, p11, p12, p22 = (
                    p00 - k0 * p00,
                    p01 - k0 * p01,
                    p02 - k0 * p02,
                    p11 - k1 * p01,
                    p12 - k1 * p02,
                    p22 - k2 * p02,
                )
                innovations[index] = innovation
                variances[index] = variance
                if since_start > BURN_IN:
                    cost += 0.5 * (innovation * innovation / variance + log(variance))
                    counted += 1
        states[index] = (m0, m1, m2)
    return FilterRun(
        cost,
        np.array(innovations),
        np.array(variances),
        np.array(states).reshape(count, 3),
        counted,
    )


def forecast_errors(
    model: HouseModel, data: Series, run: FilterRun, lead_hours: float
) -> tuple[np.ndarray, np.ndarray]:
    """Errors of forecasts `lead_hours` ahead, and of assuming no change.

    Each forecast starts from the filtered state of a quarter and runs the
    model open loop with the inputs that really followed, as the plan does
    with its own, hot water where there was some. Only quarters with an
    unbroken stretch ahead count.
    """
    steps = round(lead_hours / STEP_HOURS)
    count = data.length
    if count <= steps:
        return np.array([]), np.array([])
    transition, inputs = augmented(model, STEP_HOURS)
    idle_transition, idle_inputs = augmented(_without_water(model), STEP_HOURS)
    origins = np.arange(count - steps)
    valid = ~np.isnan(run.states[origins, 0])
    states = np.nan_to_num(run.states[origins].copy())
    for step in range(steps):
        at = origins + step
        valid &= ~np.isnan(data.outdoor[at]) & ~data.restart[at + 1]
        effective = np.maximum(np.nan_to_num(data.supply[at]), states[:, 1])
        drive = np.stack([effective, np.nan_to_num(data.outdoor[at])], axis=1)
        states = np.where(
            data.hot_water[at, None],
            states @ idle_transition.T + drive @ idle_inputs.T,
            states @ transition.T + drive @ inputs.T,
        )
    targets = data.indoor[origins + steps]
    starts = data.indoor[origins]
    valid &= ~np.isnan(targets) & ~np.isnan(starts)
    return (targets - states[:, 0])[valid], (targets - starts)[valid]


def skill(model: HouseModel, data: Series, run: FilterRun) -> list[dict[str, Any]]:
    """Forecast errors at each lead, against assuming nothing changes."""
    result = []
    for lead in LEADS:
        errors, still = forecast_errors(model, data, run, lead)
        if len(errors) == 0:
            result.append(
                {
                    "lead": lead,
                    "count": 0,
                    "mean_abs": None,
                    "bias": None,
                    "no_change_mean_abs": None,
                    "skill": None,
                }
            )
            continue
        mean_abs = float(np.mean(np.abs(errors)))
        baseline = float(np.mean(np.abs(still)))
        result.append(
            {
                "lead": lead,
                "count": len(errors),
                "mean_abs": mean_abs,
                "bias": float(np.mean(errors)),
                "no_change_mean_abs": baseline,
                "skill": None if baseline == 0 else 1.0 - mean_abs / baseline,
            }
        )
    return result


def whiteness(run: FilterRun) -> dict[str, float | None]:
    """Autocorrelation of the normalized innovations at 1 and 4 quarters.

    With the right model each reading's surprise is new: the autocorrelation
    is near zero. A positive one that lasts means the model keeps missing
    the same way, which a wrong time constant does.
    """
    normalized = run.innovations / np.sqrt(run.variances)
    result: dict[str, float | None] = {}
    for lag in (1, 4):
        a, b = normalized[:-lag], normalized[lag:]
        mask = ~np.isnan(a) & ~np.isnan(b)
        if mask.sum() < 20:
            result[f"lag_{lag}"] = None
            continue
        a, b = a[mask] - a[mask].mean(), b[mask] - b[mask].mean()
        denominator = math.sqrt(float(np.sum(a * a) * np.sum(b * b)))
        result[f"lag_{lag}"] = (
            None if denominator == 0 else float(np.sum(a * b) / denominator)
        )
    return result


def _nelder_mead(function, start: np.ndarray, step: float, budget: int):
    """Minimize a function of a few variables without gradients."""
    size = len(start)
    simplex = [start] + [start + step * np.eye(size)[i] for i in range(size)]
    values = [function(point) for point in simplex]
    used = len(values)
    while used < budget:
        order = np.argsort(values)
        simplex = [simplex[i] for i in order]
        values = [values[i] for i in order]
        if abs(values[-1] - values[0]) < 1e-6 * (1 + abs(values[0])):
            break
        centroid = np.mean(simplex[:-1], axis=0)
        worst = simplex[-1]
        reflected = centroid + (centroid - worst)
        value = function(reflected)
        used += 1
        if value < values[0]:
            expanded = centroid + 2 * (centroid - worst)
            expanded_value = function(expanded)
            used += 1
            if expanded_value < value:
                simplex[-1], values[-1] = expanded, expanded_value
            else:
                simplex[-1], values[-1] = reflected, value
        elif value < values[-2]:
            simplex[-1], values[-1] = reflected, value
        else:
            contracted = centroid + 0.5 * (worst - centroid)
            contracted_value = function(contracted)
            used += 1
            if contracted_value < values[-1]:
                simplex[-1], values[-1] = contracted, contracted_value
            else:
                best = simplex[0]
                simplex = [best] + [
                    best + 0.5 * (point - best) for point in simplex[1:]
                ]
                values = [values[0]] + [function(point) for point in simplex[1:]]
                used += size
    best = int(np.argmin(values))
    return simplex[best], values[best], used


def _swing(data: Series) -> float:
    offsets = data.offset[~np.isnan(data.offset)]
    if len(offsets) == 0:
        return 0.0
    return float(np.percentile(offsets, 95) - np.percentile(offsets, 5))


def identify(  # pylint: disable=too-many-locals,too-many-arguments
    rows: Sequence[dict[str, Any]],
    prior: HouseParameters,
    settings_curve: SupplyCurve,
    *,
    start: HouseParameters | None = None,
    noise: FilterNoise = NOISE,
    budget: int = SEARCH_BUDGET,
) -> dict[str, Any]:
    """Fit the supply curve and the house to the history.

    `start` is where the search begins, usually the last result; the prior
    is what the result is pulled towards. Returns everything about the fit as
    plain values, for storage, the panel and the diagnostics.
    """
    curve = fit_supply_curve(rows, settings_curve)
    data = series(rows, curve)
    readings = int(np.sum(~np.isnan(data.indoor) & ~np.isnan(data.outdoor)))
    hours = readings * STEP_HOURS
    swing = _swing(data)
    result: dict[str, Any] = {
        "status": "ok",
        "hours": hours,
        "offset_swing": swing,
        "supply_curve": curve.as_dict(),
        "prior": prior.as_dict(),
        "prior_model": HouseModel(prior).describe(),
    }
    if hours < MINIMUM_HOURS:
        return result | {"status": "not_enough_data", "reason": "hours"}

    prior_log = np.log(prior.as_array())

    def objective(log_rates: np.ndarray) -> float:
        parameters = HouseParameters.from_array(np.exp(log_rates))
        run = run_filter(HouseModel(parameters), data, noise)
        if run.counted == 0:
            return float("inf")
        penalty = 0.5 * float(np.sum(((log_rates - prior_log) / PRIOR_SPREAD) ** 2))
        return run.cost + penalty

    initial = np.log((start or prior).as_array())
    best, cost, evaluations = _nelder_mead(objective, initial, 0.5, budget)
    if start is not None and start != prior:
        # A search from the last result can sit in a poorer valley than one
        # from the prior; keep the better of the two.
        other, other_cost, used = _nelder_mead(
            objective, prior_log, 0.5, max(budget // 2, 50)
        )
        evaluations += used
        if other_cost < cost:
            best, cost = other, other_cost

    fitted = HouseParameters.from_array(np.exp(best))
    fitted_model = HouseModel(fitted)
    prior_model = HouseModel(prior)
    fitted_run = run_filter(fitted_model, data, noise)
    prior_run = run_filter(prior_model, data, noise)
    fitted_skill = skill(fitted_model, data, fitted_run)
    prior_skill = skill(prior_model, data, prior_run)
    confidence = "low"
    if swing >= MINIMUM_SWING:
        confidence = "medium"
    if hours >= CONFIDENT_HOURS and swing >= CONFIDENT_SWING:
        confidence = "high"
    return result | {
        "parameters": fitted.as_dict(),
        "model": fitted_model.describe(),
        "cost": cost,
        "evaluations": evaluations,
        "distance_from_prior": log_distance(fitted, prior),
        "readings": fitted_run.counted,
        "innovation_rms": _rms(fitted_run.innovations),
        "prior_innovation_rms": _rms(prior_run.innovations),
        "whiteness": whiteness(fitted_run),
        "skill": fitted_skill,
        "prior_skill": prior_skill,
        "confidence": confidence,
        **_last_estimate(fitted_run),
    }


def _rms(values: np.ndarray) -> float | None:
    values = values[~np.isnan(values)]
    if len(values) == 0:
        return None
    return float(np.sqrt(np.mean(values**2)))


def _last_estimate(run: FilterRun) -> dict[str, float | None]:
    """The emitter and disturbance the filter ended with, for the live one."""
    valid = ~np.isnan(run.states[:, 2])
    if not valid.any():
        return {"emitter": None, "disturbance": None}
    last = run.states[valid][-1]
    return {"emitter": float(last[1]), "disturbance": float(last[2])}


def better_than_prior(result: dict[str, Any]) -> bool:
    """Whether a fit forecasts better than the prior at the longest lead.

    The fit always explains its own data better than the prior does; what
    counts is the forecasts, which is what the plan uses.
    """
    if result.get("status") != "ok" or "skill" not in result:
        return False
    fitted = result["skill"][-1]["mean_abs"]
    prior = result["prior_skill"][-1]["mean_abs"]
    if fitted is None or prior is None:
        return False
    return fitted <= prior
