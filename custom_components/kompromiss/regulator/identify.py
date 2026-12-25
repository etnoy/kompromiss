from __future__ import annotations

import math
from collections.abc import Sequence
from dataclasses import dataclass, replace
from typing import Any, Final

import numpy as np

from .house import (
    PRIORS,
    HouseModel,
    HouseParameters,
    log_distance,
    nearest_heating,
    prior_penalty,
)
from .kalman import NOISE, FilterNoise, augmented, balanced_emitter
from .stops import find_stops, without_stops

STEP_HOURS: Final = 0.25
BURN_IN: Final = 8
MINIMUM_HOURS: Final = 24.0
CONFIDENT_HOURS: Final = 72.0
CONFIDENT_SWING: Final = 4.0
MINIMUM_SWING: Final = 1.5
LEADS: Final = (1, 3, 6)
HOT_WATER_MARGIN: Final = 8.0
MOSTLY_HOT_WATER: Final = 0.5
CURVE_ROWS: Final = 16
CURVE_SPAN: Final = 3.0
SEARCH_BUDGET: Final = 400
REFINE_LEADS: Final = (3, 6)
REFINE_STEP: Final = 0.3
READING_EVIDENCE_HOURS: Final = 6.0
FORECAST_EVIDENCE_HOURS: Final = 24.0
SMALLEST_ERROR: Final = 0.01
ADDON_MINIMUM_HOURS: Final = 3.0
ADDON_HIGHEST_GAIN: Final = 15.0
ADDON_SEARCH_STEPS: Final = 16
ADDON_EVIDENCE: Final = 2.0
COMPRESSOR_MINIMUM_HOURS: Final = 3.0
COMPRESSOR_SEARCH_STEPS: Final = 12
COMPRESSOR_EVIDENCE: Final = 2.0
RECENT_ROWS: Final = 96


@dataclass(frozen=True)
class Inputs:
    addon_gain: float = 0.0
    compressor_weight: float = 0.0


def heat_factor(weight: float, share):
    return 1.0 - weight * (1.0 - share)


@dataclass(frozen=True)
class SupplyCurve:
    slope: float
    intercept: float
    source: str
    count: int = 0
    residual: float | None = None

    def __call__(self, told):
        return self.intercept + self.slope * told

    def told_for(self, supply: float) -> float | None:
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
        if row.get("addon") or stopped(row):
            supply = None
        if supply is not None and (indoor is None or supply > indoor + 3.0):
            measured.append((float(told), float(supply)))
        if row.get("setpoint") is not None:
            setpoints.append((float(told), float(row["setpoint"])))

    for source, points in (("setpoint", setpoints), ("measured", measured)):
        if len(points) < CURVE_ROWS:
            continue
        told = [x for x, _ in points]
        if max(told) - min(told) < CURVE_SPAN:
            continue
        fitted = _trimmed_line(points)
        if fitted is None:
            continue
        slope, intercept, residual, count = fitted
        if slope >= -0.05:
            continue
        return SupplyCurve(slope, intercept, source, count, residual)
    return settings


def stopped(row: dict[str, Any]) -> bool:
    reading = row.get("compressor")
    return reading is not None and reading <= 0


def compressor_scale(rows: Sequence[dict[str, Any]]) -> float:
    readings = [float(row["compressor"]) for row in rows if row.get("compressor")]
    return max([1.0, *readings])


@dataclass
class Series:
    indoor: np.ndarray
    outdoor: np.ndarray
    supply: np.ndarray
    trusted: np.ndarray
    hot_water: np.ndarray
    restart: np.ndarray
    offset: np.ndarray
    addon: np.ndarray
    compressor: np.ndarray
    daily: np.ndarray

    @property
    def length(self) -> int:
        return len(self.indoor)

    def factors(self, known: Inputs) -> tuple[np.ndarray, np.ndarray]:
        share = np.nan_to_num(self.compressor, nan=1.0)
        return (
            heat_factor(known.compressor_weight, share),
            self.addon * known.addon_gain,
        )


def series(rows: Sequence[dict[str, Any]], curve: SupplyCurve) -> Series:
    count = len(rows)
    indoor = np.full(count, np.nan)
    outdoor = np.full(count, np.nan)
    supply = np.full(count, np.nan)
    offset = np.full(count, np.nan)
    trusted = np.ones(count, dtype=bool)
    hot_water = np.zeros(count, dtype=bool)
    restart = np.zeros(count, dtype=bool)
    addon = np.zeros(count)
    compressor = np.full(count, np.nan)
    scale = compressor_scale(rows)
    usable_before = False
    for index, row in enumerate(rows):
        told, out = row.get("told"), row.get("outdoor")
        if row.get("addon") is not None:
            addon[index] = max(float(row["addon"]), 0.0)
        if row.get("compressor") is not None:
            compressor[index] = min(max(float(row["compressor"]) / scale, 0.0), 1.0)
        if row.get("indoor") is not None:
            indoor[index] = float(row["indoor"])
        usable = told is not None and out is not None
        if usable:
            outdoor[index] = float(out)
            offset[index] = float(told) - float(out)
            expected = float(curve(float(told)))
            aimed = row.get("setpoint")
            supply[index] = expected if aimed is None else float(aimed)
            measured = row.get("supply")
            if measured is not None:
                hot_water[index] = float(measured) > expected + HOT_WATER_MARGIN
            tank = row.get("hot_water")
            if tank is not None and float(tank) >= MOSTLY_HOT_WATER:
                hot_water[index] = True
            trusted[index] = not hot_water[index]
        restart[index] = usable and not usable_before
        usable_before = usable
    return Series(
        indoor,
        outdoor,
        supply,
        trusted,
        hot_water,
        restart,
        offset,
        addon,
        compressor,
        np.zeros(count),
    )


def _without_water(model: HouseModel) -> HouseModel:
    return HouseModel(replace(model.parameters, water=0.0))


@dataclass
class FilterRun:
    cost: float
    innovations: np.ndarray
    variances: np.ndarray
    states: np.ndarray
    counted: int


def run_filter(  # pylint: disable=too-many-locals,too-many-statements
    model: HouseModel,
    data: Series,
    noise: FilterNoise = NOISE,
    known: Inputs = Inputs(),
) -> FilterRun:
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
    factor, boost = (values.tolist() for values in data.factors(known))
    daily = data.daily.tolist()
    count = data.length
    innovations = [math.nan] * count
    variances = [math.nan] * count
    states = [(math.nan, math.nan, math.nan)] * count
    log, isnan = math.log, math.isnan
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
            effective = (
                m1 + factor[previous] * max(supply[previous] - m1, 0.0)
            ) + boost[previous]
            drive = outdoor[previous]
            warming = m2 + daily[previous]
            m0, m1 = (
                t00 * m0 + t01 * m1 + t02 * warming + i00 * effective + i01 * drive,
                t10 * m0 + t11 * m1 + t12 * warming + i10 * effective + i11 * drive,
            )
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


def forecast_errors(  # pylint: disable=too-many-arguments,too-many-positional-arguments
    model: HouseModel,
    data: Series,
    run: FilterRun,
    lead_hours: float,
    known: Inputs = Inputs(),
) -> tuple[np.ndarray, np.ndarray]:
    steps = round(lead_hours / STEP_HOURS)
    count = data.length
    if count <= steps:
        return np.array([]), np.array([])
    transition, inputs = augmented(model, STEP_HOURS)
    idle_transition, idle_inputs = augmented(_without_water(model), STEP_HOURS)
    factor, boost = data.factors(known)
    origins = np.arange(count - steps)
    valid = ~np.isnan(run.states[origins, 0])
    states = np.nan_to_num(run.states[origins].copy())
    for step in range(steps):
        at = origins + step
        valid &= ~np.isnan(data.outdoor[at]) & ~data.restart[at + 1]
        emitter = states[:, 1]
        flowing = np.maximum(np.nan_to_num(data.supply[at]) - emitter, 0.0)
        effective = emitter + factor[at] * flowing + boost[at]
        drive = np.stack([effective, np.nan_to_num(data.outdoor[at])], axis=1)
        states = np.where(
            data.hot_water[at, None],
            states @ idle_transition.T + drive @ idle_inputs.T,
            states @ transition.T + drive @ inputs.T,
        )
        states[:, :2] += np.where(
            data.hot_water[at, None],
            np.outer(data.daily[at], idle_transition[:2, 2]),
            np.outer(data.daily[at], transition[:2, 2]),
        )
    targets = data.indoor[origins + steps]
    starts = data.indoor[origins]
    valid &= ~np.isnan(targets) & ~np.isnan(starts)
    return (targets - states[:, 0])[valid], (targets - starts)[valid]


def skill(
    model: HouseModel, data: Series, run: FilterRun, known: Inputs = Inputs()
) -> list[dict[str, Any]]:
    result = []
    for lead in LEADS:
        errors, still = forecast_errors(model, data, run, lead, known)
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
    settings_curve: SupplyCurve,
    *,
    start: HouseParameters | None = None,
    noise: FilterNoise = NOISE,
    budget: int = SEARCH_BUDGET,
) -> dict[str, Any]:
    curve = fit_supply_curve(rows, settings_curve)
    stops = find_stops(rows, curve)
    if stops:
        rows = without_stops(rows, stops)
        curve = fit_supply_curve(rows, settings_curve)
    data = series(rows, curve)
    readings = int(np.sum(~np.isnan(data.indoor) & ~np.isnan(data.outdoor)))
    hours = readings * STEP_HOURS
    swing = _swing(data)
    result: dict[str, Any] = {
        "status": "ok",
        "hours": hours,
        "offset_swing": swing,
        "stopped_hours": sum(stop.end - stop.first for stop in stops) * STEP_HOURS,
        "supply_curve": curve.as_dict(),
    }
    if hours < MINIMUM_HOURS:
        return result | {"status": "not_enough_data", "reason": "hours"}

    def objective(log_rates: np.ndarray) -> float:
        parameters = HouseParameters.from_array(np.exp(log_rates))
        run = run_filter(HouseModel(parameters), data, noise)
        if run.counted == 0:
            return float("inf")
        return run.cost + prior_penalty(log_rates)

    starts = [np.log(typical.as_array()) for typical in PRIORS.values()]
    share = budget
    if start is not None and start not in PRIORS.values():
        starts.insert(0, np.log(start.as_array()))
        share = max(budget // 2, 50)
    best, cost, evaluations = None, float("inf"), 0
    for index, initial in enumerate(starts):
        found, found_cost, used = _nelder_mead(
            objective, initial, 0.5, budget if index == 0 else share
        )
        evaluations += used
        if best is None or found_cost < cost:
            best, cost = found, found_cost

    searched = HouseParameters.from_array(np.exp(best))
    typical = {
        name: _judge(parameters, data, noise) for name, parameters in PRIORS.items()
    }
    heating = _best_heating(typical, searched)
    prior = PRIORS[heating]
    candidates = {"search": searched}
    if start is not None and start not in (searched, prior):
        candidates["start"] = start
    candidates["prior"] = prior
    judged = {
        name: typical[heating] if name == "prior" else _judge(parameters, data, noise)
        for name, parameters in candidates.items()
    }
    origin = min(judged, key=lambda name: judged[name].score)
    refined, used = _refine(candidates[origin], data, noise, max(budget // 3, 20))
    evaluations += used
    candidates["refined"] = refined
    judged["refined"] = _judge(refined, data, noise)
    highest = judged["prior"].six_hours
    chosen = min(
        (name for name in judged if judged[name].six_hours <= highest),
        key=lambda name: judged[name].score,
    )
    fitted = candidates[chosen]
    fitted_model, fitted_run, fitted_skill = (
        judged[chosen].model,
        judged[chosen].run,
        judged[chosen].skill,
    )
    prior_run, prior_skill = judged["prior"].run, judged["prior"].skill
    if chosen != "search":
        cost = objective(np.log(fitted.as_array()))
    known, held = Inputs(), judged[chosen]
    addon, with_addon = fit_addon(fitted, data, noise, held)
    if with_addon is not None:
        known, held = replace(known, addon_gain=addon["gain"]), with_addon
    compressor, with_compressor = fit_compressor(fitted, data, noise, held, known)
    compressor |= {"scale": compressor_scale(rows), "share": recent_share(data)}
    trials = [known]
    if with_compressor is not None:
        trials.insert(
            0, replace(known, compressor_weight=compressor["searched_weight"])
        )
    for trial in trials:
        if trial == Inputs():
            break
        rates, found = fitted, _judge(fitted, data, noise, trial)
        if chosen != "prior":
            again, used = _refine(fitted, data, noise, max(budget // 3, 20), trial)
            evaluations += used
            rejudged = _judge(again, data, noise, trial)
            if rejudged.score < found.score:
                rates, found = again, rejudged
        if trial.compressor_weight == 0 or found.score <= held.score:
            known, fitted, held = trial, rates, found
            break
    if with_compressor is not None:
        if known.compressor_weight > 0:
            compressor |= {"weight": known.compressor_weight, "used": True}
        else:
            compressor |= {"reason": "no_better"}
    for result_part in (addon, compressor):
        if result_part["used"]:
            result_part["six_hours"] = held.six_hours
    if known != Inputs():
        cost = held.run.cost + prior_penalty(np.log(fitted.as_array()))
        fitted_model, fitted_run, fitted_skill = held.model, held.run, held.skill
        if chosen == "prior":
            prior_run, prior_skill = fitted_run, fitted_skill
    confidence = "low"
    if swing >= MINIMUM_SWING:
        confidence = "medium"
    if hours >= CONFIDENT_HOURS and swing >= CONFIDENT_SWING:
        confidence = "high"
    return result | {
        "heating": heating,
        "prior": prior.as_dict(),
        "prior_model": HouseModel(prior).describe(),
        "heating_skill": {
            name: judged.skill[-1]["mean_abs"] for name, judged in typical.items()
        },
        "parameters": fitted.as_dict(),
        "model": fitted_model.describe(),
        "cost": cost,
        "chosen": chosen,
        "search_parameters": searched.as_dict(),
        "search_skill": judged["search"].skill,
        "evaluations": evaluations,
        "distance_from_prior": log_distance(fitted, prior),
        "readings": fitted_run.counted,
        "innovation_rms": _rms(fitted_run.innovations),
        "prior_innovation_rms": _rms(prior_run.innovations),
        "whiteness": whiteness(fitted_run),
        "skill": fitted_skill,
        "prior_skill": prior_skill,
        "confidence": confidence,
        "addon": addon,
        "compressor": compressor,
        **_last_estimate(fitted_run),
    }


@dataclass
class Judged:
    model: HouseModel
    run: FilterRun
    skill: list[dict[str, Any]]

    @property
    def six_hours(self) -> float:
        error = self.skill[-1]["mean_abs"]
        return math.inf if error is None else error

    @property
    def score(self) -> float:
        errors = [
            entry["mean_abs"] for entry in self.skill if entry["lead"] in REFINE_LEADS
        ]
        return _score(self.model.parameters, self.run, errors)


def _score(
    parameters: HouseParameters, run: FilterRun, errors: Sequence[float | None]
) -> float:
    known = [max(error, SMALLEST_ERROR) for error in errors if error is not None]
    if run.counted == 0 or len(known) < len(errors):
        return math.inf
    hours = run.counted * STEP_HOURS
    surprise = run.cost / run.counted * hours / READING_EVIDENCE_HOURS
    forecast = float(np.mean(np.log(known))) * hours / FORECAST_EVIDENCE_HOURS
    return surprise + forecast + prior_penalty(np.log(parameters.as_array()))


def _judge(
    parameters: HouseParameters,
    data: Series,
    noise: FilterNoise,
    known: Inputs = Inputs(),
) -> Judged:
    model = HouseModel(parameters)
    run = run_filter(model, data, noise, known)
    return Judged(model, run, skill(model, data, run, known))


def _golden(function, low: float, high: float, steps: int) -> float:
    ratio = (math.sqrt(5) - 1) / 2
    left, right = high - ratio * (high - low), low + ratio * (high - low)
    left_value, right_value = function(left), function(right)
    for _ in range(steps):
        if left_value <= right_value:
            high, right, right_value = right, left, left_value
            left = high - ratio * (high - low)
            left_value = function(left)
        else:
            low, left, left_value = left, right, right_value
            right = low + ratio * (high - low)
            right_value = function(right)
    return (low + high) / 2


def addon_hours(data: Series) -> float:
    running = (data.addon > 0) & ~data.hot_water & ~np.isnan(data.indoor)
    return float(np.sum(running)) * STEP_HOURS


def fit_addon(
    parameters: HouseParameters,
    data: Series,
    noise: FilterNoise,
    without: Judged,
) -> tuple[dict[str, Any], Judged | None]:
    hours = addon_hours(data)
    result: dict[str, Any] = {"hours": hours, "gain": 0.0, "used": False}
    if hours < ADDON_MINIMUM_HOURS:
        return result | {"reason": "hours"}, None
    model = HouseModel(parameters)

    def cost(gain: float) -> float:
        run = run_filter(model, data, noise, Inputs(addon_gain=gain))
        return run.cost if run.counted else math.inf

    gain = _golden(cost, 0.0, ADDON_HIGHEST_GAIN, ADDON_SEARCH_STEPS)
    judged = _judge(parameters, data, noise, Inputs(addon_gain=gain))
    evidence = without.run.cost - judged.run.cost
    result |= {
        "searched_gain": gain,
        "evidence": evidence,
        "six_hours": None if judged.six_hours == math.inf else judged.six_hours,
        "six_hours_without": (
            None if without.six_hours == math.inf else without.six_hours
        ),
    }
    if evidence < ADDON_EVIDENCE or judged.six_hours > without.six_hours:
        return result | {"reason": "no_better"}, None
    return result | {"gain": gain, "used": True}, judged


def _heating_quarters(data: Series) -> np.ndarray:
    return ~np.isnan(data.compressor) & ~data.hot_water & ~np.isnan(data.indoor)


def stopped_hours(data: Series) -> float:
    quarters = _heating_quarters(data)
    return float(np.sum(1.0 - data.compressor[quarters])) * STEP_HOURS


def recent_share(data: Series) -> float | None:
    quarters = _heating_quarters(data)[-RECENT_ROWS:]
    shares = data.compressor[-RECENT_ROWS:][quarters]
    return float(np.mean(shares)) if len(shares) else None


def fit_compressor(
    parameters: HouseParameters,
    data: Series,
    noise: FilterNoise,
    without: Judged,
    known: Inputs,
) -> tuple[dict[str, Any], Judged | None]:
    hours = stopped_hours(data)
    result: dict[str, Any] = {"hours": hours, "weight": 0.0, "used": False}
    if hours < COMPRESSOR_MINIMUM_HOURS:
        return result | {"reason": "hours"}, None
    model = HouseModel(parameters)

    def cost(weight: float) -> float:
        run = run_filter(model, data, noise, replace(known, compressor_weight=weight))
        return run.cost if run.counted else math.inf

    weight = _golden(cost, 0.0, 1.0, COMPRESSOR_SEARCH_STEPS)
    judged = _judge(parameters, data, noise, replace(known, compressor_weight=weight))
    evidence = without.run.cost - judged.run.cost
    result |= {
        "searched_weight": weight,
        "evidence": evidence,
        "six_hours": None if judged.six_hours == math.inf else judged.six_hours,
        "six_hours_without": (
            None if without.six_hours == math.inf else without.six_hours
        ),
    }
    if evidence < COMPRESSOR_EVIDENCE:
        return result | {"reason": "no_better"}, None
    return result, judged


def _refine(
    start: HouseParameters,
    data: Series,
    noise: FilterNoise,
    budget: int,
    known: Inputs = Inputs(),
) -> tuple[HouseParameters, int]:
    def score(log_rates: np.ndarray) -> float:
        model = HouseModel(HouseParameters.from_array(np.exp(log_rates)))
        run = run_filter(model, data, noise, known)
        means: list[float | None] = []
        for lead in REFINE_LEADS:
            errors, _ = forecast_errors(model, data, run, lead, known)
            means.append(float(np.mean(np.abs(errors))) if len(errors) else None)
        return _score(model.parameters, run, means)

    best, _, used = _nelder_mead(score, np.log(start.as_array()), REFINE_STEP, budget)
    return HouseParameters.from_array(np.exp(best)), used


def _best_heating(typical: dict[str, Judged], fitted: HouseParameters) -> str:
    errors = {
        name: judged.six_hours
        for name, judged in typical.items()
        if judged.six_hours != math.inf
    }
    if not errors:
        return nearest_heating(fitted)
    return min(errors, key=lambda name: errors[name])


def _rms(values: np.ndarray) -> float | None:
    values = values[~np.isnan(values)]
    if len(values) == 0:
        return None
    return float(np.sqrt(np.mean(values**2)))


def _last_estimate(run: FilterRun) -> dict[str, float | None]:
    valid = ~np.isnan(run.states[:, 2])
    if not valid.any():
        return {"emitter": None, "disturbance": None}
    last = run.states[valid][-1]
    return {"emitter": float(last[1]), "disturbance": float(last[2])}


def better_than_prior(result: dict[str, Any]) -> bool:
    if result.get("status") != "ok" or "skill" not in result:
        return False
    fitted = result["skill"][-1]["mean_abs"]
    prior = result["prior_skill"][-1]["mean_abs"]
    if fitted is None or prior is None:
        return False
    return fitted <= prior
