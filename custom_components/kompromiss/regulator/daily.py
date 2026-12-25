from __future__ import annotations

import math
from collections.abc import Iterator, Sequence
from dataclasses import dataclass, replace
from datetime import datetime, tzinfo
from typing import Any, Final

import numpy as np

from .house import HouseModel, HouseParameters
from .identify import (
    BURN_IN,
    LEADS,
    STEP_HOURS,
    FilterRun,
    Inputs,
    Series,
    SupplyCurve,
    forecast_errors,
    run_filter,
    series,
    whiteness,
)
from .kalman import NOISE
from .stops import find_stops, without_stops

HARMONICS: Final = 3
COEFFICIENTS: Final = 2 * HARMONICS
COEFFICIENT_SPREAD: Final = 0.3
HEAT_SPREAD: Final = 1.0
COEFFICIENT_PROBE: Final = 0.01
HEAT_PROBE: Final = 0.1
DAY_ROWS: Final = 96
PART_ROWS: Final = 24
DAY_PARTS: Final = DAY_ROWS // PART_ROWS
MINIMUM_DAYS: Final = 5
DAY_FORECASTS: Final = 24
RECENT_DAYS: Final = 3
JUDGED_LEADS: Final = (3, 6)
STANDARD_ERRORS: Final = 1.0


def waves(hours: np.ndarray) -> np.ndarray:
    angles = 2 * np.pi * np.outer(hours, np.arange(1, HARMONICS + 1)) / 24
    return np.concatenate([np.cos(angles), np.sin(angles)], axis=1)


def local_hour(at: float, zone: tzinfo) -> float:
    clock = datetime.fromtimestamp(at, zone)
    return clock.hour + clock.minute / 60 + clock.second / 3600


@dataclass(frozen=True)
class DailyPattern:
    coefficients: tuple[float, ...] = ()

    @property
    def used(self) -> bool:
        return any(self.coefficients)

    def at_hours(self, hours: np.ndarray) -> np.ndarray:
        if not self.used:
            return np.zeros(len(hours))
        return waves(hours) @ np.array(self.coefficients)

    def at(self, moment: float, zone: tzinfo) -> float:
        return float(self.at_hours(np.array([local_hour(moment, zone)]))[0])

    def over(self, start: float, step: float, count: int, zone: tzinfo) -> np.ndarray:
        middles = [start + (index + 0.5) * step for index in range(count)]
        return self.at_hours(np.array([local_hour(at, zone) for at in middles]))

    def describe(self) -> dict[str, Any]:
        by_hour = self.at_hours(np.arange(24.0))
        return {"used": self.used, "by_hour": [round(float(v), 4) for v in by_hour]}

    @classmethod
    def from_saved(cls, coefficients: Sequence[Any] | None) -> DailyPattern:
        values = tuple(float(value) for value in coefficients or ())
        if values and len(values) != COEFFICIENTS:
            raise ValueError("A saved daily pattern of another shape")
        if not all(math.isfinite(value) for value in values):
            raise ValueError("A saved daily pattern with values that are not finite")
        return cls(values)


@dataclass(frozen=True, eq=False)
class _Evidence:
    information: np.ndarray
    score: np.ndarray
    day: np.ndarray

    def without(self, first: int, last: int) -> _Evidence:
        parts = np.arange(len(self.day))
        kept = (parts < first) | (parts > last)
        return _Evidence(self.information[kept], self.score[kept], self.day[kept])


def _evidence(  # pylint: disable=too-many-locals
    parameters: HouseParameters, data: Series, known: Inputs, shape: np.ndarray
) -> _Evidence:
    model = HouseModel(parameters)
    warmer = replace(parameters, water=parameters.water * (1 + HEAT_PROBE))
    plain = run_filter(model, data, NOISE, known)
    moved = [
        (
            run_filter(
                model, replace(data, daily=COEFFICIENT_PROBE * wave), NOISE, known
            ),
            COEFFICIENT_PROBE,
        )
        for wave in shape.T
    ]
    moved.append((run_filter(HouseModel(warmer), data, NOISE, known), HEAT_PROBE))
    design = np.stack(
        [(plain.innovations - run.innovations) / size for run, size in moved], axis=1
    )
    usable = _settled(data, plain) & np.isfinite(design).all(axis=1)
    rows = np.flatnonzero(usable)
    part = rows // PART_ROWS
    parts = math.ceil(data.length / PART_ROWS)
    width = design.shape[1]
    weighted = design[rows] / plain.variances[rows, None]
    information = np.zeros((parts, width, width))
    np.add.at(information, part, design[rows, :, None] * weighted[:, None, :])
    score = np.zeros((parts, width))
    np.add.at(score, part, weighted * plain.innovations[rows, None])
    return _Evidence(information, score, np.arange(parts) // DAY_PARTS)


def _settled(data: Series, run: FilterRun) -> np.ndarray:
    running = np.isfinite(run.states[:, 0])
    started = running & (data.restart | ~np.roll(running, 1))
    started[0] = running[0]
    rows = np.arange(data.length)
    since = rows - np.maximum.accumulate(np.where(started, rows, 0))
    return np.isfinite(run.innovations) & (since > BURN_IN)


def _estimate(evidence: _Evidence) -> tuple[np.ndarray, float]:
    spread = np.append(np.full(COEFFICIENTS, COEFFICIENT_SPREAD), HEAT_SPREAD)
    held = np.diag(1 / spread**2)
    information = evidence.information.sum(axis=0)
    score = evidence.score.sum(axis=0)
    found = np.linalg.solve(information + held, score)
    pattern, heat = found[:COEFFICIENTS].copy(), float(found[COEFFICIENTS])
    left_out = []
    for day in np.unique(evidence.day):
        of_day = evidence.day == day
        apart = evidence.information[of_day].sum(axis=0)
        if not apart.any():
            continue
        left_out.append(
            np.linalg.solve(
                information - apart + held, score - evidence.score[of_day].sum(axis=0)
            )[:COEFFICIENTS]
        )
    days = len(left_out)
    if days < 2:
        return np.zeros(COEFFICIENTS), heat
    variance = (days - 1) * np.var(left_out, axis=0)
    for order in range(HARMONICS):
        pair = [order, order + HARMONICS]
        size = float(np.sum(pattern[pair] ** 2))
        doubt = float(np.sum(variance[pair]))
        pattern[pair] *= max(1 - doubt / size, 0.0) if size > 0 else 0.0
    return pattern, heat


Errors = dict[int, tuple[np.ndarray, np.ndarray]]


def _left_out_days(
    model: HouseModel,
    data: Series,
    known: Inputs,
    shape: np.ndarray,
    evidence: _Evidence,
) -> Iterator[tuple[Errors, Errors]]:
    plain = run_filter(model, data, NOISE, known)
    for start in range(0, data.length, DAY_ROWS):
        rows = slice(start, start + DAY_ROWS)
        if np.isnan(plain.states[rows, 0]).all():
            continue
        first = start // PART_ROWS
        pattern, _ = _estimate(evidence.without(first, first + DAY_PARTS))
        shaped = replace(data, daily=shape @ pattern)
        with_pattern = run_filter(model, shaped, NOISE, known)
        yield (
            _errors_from(model, data, plain, rows, known),
            _errors_from(model, shaped, with_pattern, rows, known),
        )


def _errors_from(
    model: HouseModel, data: Series, run: FilterRun, rows: slice, known: Inputs
) -> Errors:
    states = np.full_like(run.states, np.nan)
    states[rows] = run.states[rows]
    only = replace(run, states=states)
    return {lead: forecast_errors(model, data, only, lead, known) for lead in LEADS}


def _judge_lead(lead: int, days: Sequence[tuple[Errors, Errors]]) -> dict[str, Any]:
    pairs = [(plain[lead][0], shaped[lead][0]) for plain, shaped in days]
    pairs = [pair for pair in pairs if len(pair[0]) >= DAY_FORECASTS]
    if not pairs:
        return {"lead": lead, "count": 0, "days": 0, "better": False}
    plain = np.concatenate([pair[0] for pair in pairs])
    shaped = np.concatenate([pair[1] for pair in pairs])
    gains = np.array([np.mean(np.abs(a)) - np.mean(np.abs(b)) for a, b in pairs])
    doubt = (
        float(np.std(gains, ddof=1)) / math.sqrt(len(gains))
        if len(gains) > 1
        else math.inf
    )
    mean_abs, without = float(np.mean(np.abs(shaped))), float(np.mean(np.abs(plain)))
    gain, recent = float(np.mean(gains)), float(np.mean(gains[-RECENT_DAYS:]))
    return {
        "lead": lead,
        "count": len(plain),
        "days": len(gains),
        "days_better": int(np.sum(gains > 0)),
        "mean_abs": mean_abs,
        "mean_abs_without": without,
        "bias": float(np.mean(shaped)),
        "gain": gain,
        "gain_doubt": doubt if math.isfinite(doubt) else None,
        "recent_gain": recent,
        "better": (
            mean_abs < without and gain > STANDARD_ERRORS * doubt and recent > 0
        ),
    }


def _row_ends(rows: Sequence[dict[str, Any]], zone: tzinfo) -> np.ndarray | None:
    if any(not row.get("start") for row in rows):
        return None
    starts = [datetime.fromisoformat(row["start"]).timestamp() for row in rows]
    return np.array([local_hour(at + STEP_HOURS * 3600, zone) for at in starts])


def _known(result: dict[str, Any]) -> Inputs:
    return Inputs(
        addon_gain=float(result["addon"]["gain"]),
        compressor_weight=float(result["compressor"]["weight"]),
    )


def with_daily(  # pylint: disable=too-many-locals
    result: dict[str, Any], rows: Sequence[dict[str, Any]], zone: tzinfo
) -> dict[str, Any]:
    if result.get("status") != "ok" or "parameters" not in result:
        return result
    daily: dict[str, Any] = {"used": False, "coefficients": []}
    ends = _row_ends(rows, zone)
    if ends is None:
        return result | {"daily": daily | {"reason": "times"}}
    curve = SupplyCurve.from_dict(result["supply_curve"])
    data = series(without_stops(rows, find_stops(rows, curve)), curve)
    parameters = HouseParameters.from_dict(result["parameters"])
    model, known = HouseModel(parameters), _known(result)
    shape = waves(ends)
    evidence = _evidence(parameters, data, known, shape)
    pattern, heat = _estimate(evidence)
    searched = DailyPattern(tuple(float(value) for value in pattern))
    left_out = list(_left_out_days(model, data, known, shape, evidence))
    judged = [_judge_lead(lead, left_out) for lead in LEADS]
    days = min(entry["days"] for entry in judged)
    daily |= {
        "days": days,
        "heat_effect": 1.0 + heat,
        "searched_by_hour": searched.describe()["by_hour"],
        "left_out": judged,
    }
    if days < MINIMUM_DAYS:
        return result | {"daily": daily | {"reason": "days"}}
    earned = all(entry["better"] for entry in judged if entry["lead"] in JUDGED_LEADS)
    if not earned or not searched.used:
        return result | {"daily": daily | {"reason": "no_better"}}
    run = run_filter(model, replace(data, daily=shape @ pattern), NOISE, known)
    last = run.states[~np.isnan(run.states[:, 0])][-1]
    return result | {
        "daily": daily | {"used": True, "coefficients": list(searched.coefficients)},
        "skill": [
            _with_errors(entry, errors)
            for entry, errors in zip(result["skill"], judged, strict=True)
        ],
        "innovation_rms": float(np.sqrt(np.nanmean(run.innovations**2))),
        "whiteness": whiteness(run),
        "emitter": float(last[1]),
        "disturbance": float(last[2]),
    }


def _with_errors(entry: dict[str, Any], left_out: dict[str, Any]) -> dict[str, Any]:
    baseline, mean_abs = entry["no_change_mean_abs"], left_out["mean_abs"]
    return entry | {
        "mean_abs": mean_abs,
        "bias": left_out["bias"],
        "skill": 1.0 - mean_abs / baseline if baseline else None,
    }
