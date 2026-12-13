from __future__ import annotations

import math
from collections.abc import Callable, Sequence
from dataclasses import asdict, dataclass, replace
from typing import Any, Final

import numpy as np

from .identify import stopped

COLD_SIDE: Final = 0.0
REFERENCE_SUPPLY: Final = 35.0
REFERENCE_OUTDOOR: Final = 0.0
LOWEST_SUPPLY: Final = 15.0
HIGHEST_SUPPLY: Final = 65.0
COLDEST_OUTDOOR: Final = -30.0
WARMEST_OUTDOOR: Final = 20.0
LOWEST_SHARE: Final = 0.1
STEEPEST: Final = 0.1
MINIMUM_ROWS: Final = 96
MINIMUM_HEATING_ROWS: Final = 32
HEATING_SHARE: Final = 0.1
SHAPE_SPAN: Final = 4.0
SHAPE_GAIN: Final = 0.05
TRIM_SHARE: Final = 0.1
TRIM_PASSES: Final = 2
SOURCES: Final = ("assumed", "scaled", "measured")
MINIMUM_ADDON_ROWS: Final = 8
RUNNING_SHARE: Final = 0.5
CEILING_SPREADS: Final = 3.0
CEILING_PASSES: Final = 4
MEDIAN_PASSES: Final = 30
MAD_TO_SPREAD: Final = 1.4826
SMALLEST_STEP: Final = 0.4
KNEE_STEP: Final = 0.5
KNEE_GAIN: Final = 0.1


@dataclass(frozen=True)
class Electricity:
    supply: float = 1.0 / (REFERENCE_SUPPLY - COLD_SIDE)
    outdoor: float = 0.0
    constant: float = -COLD_SIDE / (REFERENCE_SUPPLY - COLD_SIDE)
    watts: float | None = None
    base: float | None = None
    source: str = "assumed"
    count: int = 0
    residual: float | None = None
    addon_watts: float | None = None
    addon_count: int = 0
    ceiling: float | None = None
    ceiling_slope: float = 0.0
    ceiling_margin: float | None = None
    addon_knee: float | None = None
    addon_rate: float = 0.0
    addon_quarters: int = 0

    def addon_power(self, supply):
        if self.addon_knee is None:
            return np.zeros(np.shape(supply))
        return self.addon_rate * np.maximum(np.asarray(supply) - self.addon_knee, 0.0)

    def per_heat(self, supply, outdoor=REFERENCE_OUTDOOR):
        supply = np.clip(supply, LOWEST_SUPPLY, HIGHEST_SUPPLY)
        outdoor = np.clip(outdoor, COLDEST_OUTDOOR, WARMEST_OUTDOOR)
        share = self.constant + self.supply * supply + self.outdoor * outdoor
        return np.maximum(share, LOWEST_SHARE)

    def base_per_heat(self, outdoor=REFERENCE_OUTDOOR):
        outdoor = np.clip(outdoor, COLDEST_OUTDOOR, WARMEST_OUTDOOR)
        return self.constant + self.outdoor * outdoor

    def power(self, heat, supply, outdoor):
        if self.watts is None:
            return None
        base = self.base or 0.0
        return base + self.watts * self.per_heat(supply, outdoor) * np.asarray(heat)

    def as_dict(self) -> dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, values: dict[str, Any] | None) -> Electricity:
        if not values:
            return cls()
        source = str(values.get("source", "assumed"))
        if source not in SOURCES:
            raise ValueError(f"Unknown electricity source {source}")
        watts = values.get("watts")
        base = values.get("base")
        residual = values.get("residual")
        addon_watts = values.get("addon_watts")
        ceiling = values.get("ceiling")
        ceiling_margin = values.get("ceiling_margin")
        addon_knee = values.get("addon_knee")
        return cls(
            supply=float(values["supply"]),
            outdoor=float(values["outdoor"]),
            constant=float(values["constant"]),
            watts=None if watts is None else float(watts),
            base=None if base is None else float(base),
            source=source,
            count=int(values.get("count", 0)),
            residual=None if residual is None else float(residual),
            addon_watts=None if addon_watts is None else float(addon_watts),
            addon_count=int(values.get("addon_count", 0)),
            ceiling=None if ceiling is None else float(ceiling),
            ceiling_slope=float(values.get("ceiling_slope") or 0.0),
            ceiling_margin=None if ceiling_margin is None else float(ceiling_margin),
            addon_knee=None if addon_knee is None else float(addon_knee),
            addon_rate=float(values.get("addon_rate") or 0.0),
            addon_quarters=int(values.get("addon_quarters", 0)),
        )


ASSUMED: Final = Electricity()


def electricity_per_heat(supply, outdoor=REFERENCE_OUTDOOR):
    return ASSUMED.per_heat(supply, outdoor)


@dataclass(frozen=True)
class _Point:
    power: float
    heat: float
    supply: float
    outdoor: float


def _supply(row: dict[str, Any], curve: Callable[[float], float]) -> float | None:
    if row.get("supply") is not None:
        return float(row["supply"])
    if row.get("told") is None:
        return None
    return float(curve(float(row["told"])))


def _points(
    rows: Sequence[dict[str, Any]],
    water: float,
    curve: Callable[[float], float],
) -> list[_Point]:
    points = []
    for row in rows:
        if row.get("hot_water") or row.get("addon") or stopped(row):
            continue
        power, emitter, outdoor = (row.get(name) for name in _READ)
        supply = _supply(row, curve)
        values = (power, emitter, outdoor, supply)
        if any(value is None or not math.isfinite(value) for value in values):
            continue
        heat = water * max(supply - emitter, 0.0)
        points.append(_Point(float(power), heat, supply, float(outdoor)))
    return points


_READ: Final = ("power", "emitter", "outdoor")


def expected_power(
    electricity: Electricity,
    row: dict[str, Any],
    water: float,
    curve: Callable[[float], float],
) -> float | None:
    if electricity.watts is None or row.get("hot_water"):
        return None
    if stopped(row):
        return electricity.base or 0.0
    emitter, outdoor, supply = (
        row.get("emitter"),
        row.get("outdoor"),
        _supply(row, curve),
    )
    if any(
        value is None or not math.isfinite(value)
        for value in (emitter, outdoor, supply)
    ):
        return None
    heat = water * max(supply - emitter, 0.0)
    pump = float(electricity.power(heat, supply, outdoor))
    if row.get("addon") is None and row.get("told") is not None:
        asked = float(curve(float(row["told"])))
        return pump + float(electricity.addon_power(asked))
    return pump + (electricity.addon_watts or 0.0) * float(row.get("addon") or 0.0)


def _least_squares(
    columns: np.ndarray, power: np.ndarray
) -> tuple[np.ndarray, np.ndarray]:
    keep = np.ones(len(power), dtype=bool)
    coefficients = np.zeros(columns.shape[1])
    for _ in range(TRIM_PASSES + 1):
        coefficients = np.linalg.lstsq(columns[keep], power[keep], rcond=None)[0]
        miss = np.abs(power - columns @ coefficients)
        keep = miss <= np.quantile(miss, 1 - TRIM_SHARE)
    return coefficients, keep


def _rms(columns: np.ndarray, power: np.ndarray, coefficients: np.ndarray) -> float:
    return float(np.sqrt(np.mean((power - columns @ coefficients) ** 2)))


def _span(values: np.ndarray) -> float:
    return float(np.percentile(values, 95) - np.percentile(values, 5))


def _plausible(shape: Electricity) -> bool:
    if not 0.0 <= shape.supply <= STEEPEST or not -STEEPEST <= shape.outdoor <= 0.0:
        return False
    corners = [
        shape.constant + shape.supply * supply + shape.outdoor * outdoor
        for supply in (LOWEST_SUPPLY, HIGHEST_SUPPLY)
        for outdoor in (COLDEST_OUTDOOR, WARMEST_OUTDOOR)
    ]
    return min(corners) >= LOWEST_SHARE


def fit_electricity(
    rows: Sequence[dict[str, Any]],
    water: float,
    curve: Callable[[float], float],
) -> Electricity:
    electricity = _fit_heat_pump(rows, water, curve)
    electricity = _with_addon(electricity, rows, water, curve)
    if electricity.watts is None:
        return electricity
    return _with_addon_knee(electricity, rows, curve)


def _with_addon(
    electricity: Electricity,
    rows: Sequence[dict[str, Any]],
    water: float,
    curve: Callable[[float], float],
) -> Electricity:
    extra = []
    for row in rows:
        running = row.get("addon")
        if not running or row.get("hot_water"):
            continue
        power, emitter, outdoor, told = (row.get(name) for name in (*_READ, "told"))
        values = (power, emitter, outdoor, told)
        if any(value is None or not math.isfinite(value) for value in values):
            continue
        supply = float(curve(float(told)))
        heat = water * max(supply - emitter, 0.0)
        pump = electricity.power(heat, supply, outdoor)
        if pump is None:
            return replace(electricity, addon_count=0)
        extra.append((float(power) - float(pump)) / float(running))
    if len(extra) < MINIMUM_ADDON_ROWS:
        return replace(electricity, addon_count=len(extra))
    return replace(
        electricity,
        addon_watts=max(float(np.median(extra)), 0.0),
        addon_count=len(extra),
    )


def _fit_heat_pump(
    rows: Sequence[dict[str, Any]],
    water: float,
    curve: Callable[[float], float],
) -> Electricity:
    points = _points(rows, water, curve)
    count = len(points)
    if count < MINIMUM_ROWS:
        return Electricity(count=count)
    power = np.array([point.power for point in points])
    heat = np.array([point.heat for point in points])
    supply = np.clip([point.supply for point in points], LOWEST_SUPPLY, HIGHEST_SUPPLY)
    outdoor = np.clip(
        [point.outdoor for point in points], COLDEST_OUTDOOR, WARMEST_OUTDOOR
    )
    heating = heat > HEATING_SHARE * float(np.percentile(heat, 95))
    if int(heating.sum()) < MINIMUM_HEATING_ROWS:
        return Electricity(count=count)
    scaled = _scaled(power, heat, supply, outdoor)
    if scaled is None:
        return Electricity(count=count)
    if _span(supply[heating]) < SHAPE_SPAN or _span(outdoor[heating]) < SHAPE_SPAN:
        return scaled[0]
    return _shaped(power, heat, supply, outdoor, scaled) or scaled[0]


def _scaled(
    power: np.ndarray, heat: np.ndarray, supply: np.ndarray, outdoor: np.ndarray
) -> tuple[Electricity, np.ndarray] | None:
    columns = np.column_stack(
        [np.ones(len(power)), heat * ASSUMED.per_heat(supply, outdoor)]
    )
    coefficients, kept = _least_squares(columns, power)
    if coefficients[1] <= 0:
        return None
    scaled = Electricity(
        watts=float(coefficients[1]),
        base=max(float(coefficients[0]), 0.0),
        source="scaled",
        count=len(power),
        residual=_rms(columns[kept], power[kept], coefficients),
    )
    return scaled, kept


def _shaped(
    power: np.ndarray,
    heat: np.ndarray,
    supply: np.ndarray,
    outdoor: np.ndarray,
    scaled: tuple[Electricity, np.ndarray],
) -> Electricity | None:
    result, kept = scaled
    columns = np.column_stack(
        [np.ones(len(power)), heat * supply, heat * outdoor, heat]
    )
    coefficients, _ = _least_squares(columns, power)
    base, per_supply, per_outdoor, constant = (float(value) for value in coefficients)
    watts = per_supply * REFERENCE_SUPPLY + per_outdoor * REFERENCE_OUTDOOR + constant
    if watts <= 0:
        return None
    shape = Electricity(
        supply=per_supply / watts,
        outdoor=per_outdoor / watts,
        constant=constant / watts,
        watts=watts,
        base=max(base, 0.0),
        source="measured",
        count=len(power),
        residual=_rms(columns[kept], power[kept], coefficients),
    )
    if not _plausible(shape) or shape.residual > (1 - SHAPE_GAIN) * result.residual:
        return None
    return shape


@dataclass(frozen=True)
class _Peak:
    asked: float
    peak: float
    power: float


def _peaks(
    rows: Sequence[dict[str, Any]], curve: Callable[[float], float]
) -> list[_Peak]:
    peaks = []
    for row in rows:
        if row.get("hot_water") or stopped(row):
            continue
        peak, power, told = row.get("peak"), row.get("power"), row.get("told")
        values = (peak, power, told)
        if any(value is None or not math.isfinite(value) for value in values):
            continue
        peaks.append(_Peak(float(curve(float(told))), float(peak), float(power)))
    return peaks


def _ceiling(asked: np.ndarray, peak: np.ndarray) -> tuple[float, float, float] | None:
    running = peak >= RUNNING_SHARE * float(np.percentile(peak, 75))
    columns = np.column_stack([np.ones(len(peak)), asked])
    below = running
    coefficients, margin = np.zeros(2), 0.0
    for _ in range(CEILING_PASSES):
        if int(below.sum()) < MINIMUM_HEATING_ROWS:
            return None
        coefficients = _median_line(columns[below], peak[below])
        top = columns @ coefficients
        spread = MAD_TO_SPREAD * float(np.median(np.abs(peak[below] - top[below])))
        margin = max(
            CEILING_SPREADS * spread, SMALLEST_STEP * float(np.median(top[running]))
        )
        below = running & (peak <= top + margin)
    return float(coefficients[0]), float(coefficients[1]), margin


def _median_line(columns: np.ndarray, values: np.ndarray) -> np.ndarray:
    weights = np.ones(len(values))
    coefficients = np.zeros(columns.shape[1])
    for _ in range(MEDIAN_PASSES):
        root = np.sqrt(weights)
        coefficients = np.linalg.lstsq(
            columns * root[:, None], values * root, rcond=None
        )[0]
        weights = 1.0 / np.maximum(np.abs(values - columns @ coefficients), 1.0)
    return coefficients


def _knee(
    asked: np.ndarray, extra: np.ndarray, running: np.ndarray
) -> tuple[float, float] | None:
    total = float(np.sum(extra**2))
    best: tuple[float, float, float] | None = None
    for knee in np.arange(float(np.min(asked)), float(np.max(asked)), KNEE_STEP):
        above = np.maximum(asked - knee, 0.0)
        if int(np.sum(running & (above > 0))) < MINIMUM_ADDON_ROWS:
            break
        rate = max(float(above @ extra) / float(above @ above), 0.0)
        miss = float(np.sum((extra - rate * above) ** 2))
        if best is None or miss < best[0]:
            best = (miss, float(knee), rate)
    if best is None or best[2] <= 0 or best[0] > (1 - KNEE_GAIN) * total:
        return None
    return best[1], best[2]


def _with_addon_knee(
    electricity: Electricity,
    rows: Sequence[dict[str, Any]],
    curve: Callable[[float], float],
) -> Electricity:
    peaks = _peaks(rows, curve)
    if len(peaks) < MINIMUM_ROWS:
        return electricity
    asked = np.array([point.asked for point in peaks])
    peak = np.array([point.peak for point in peaks])
    power = np.array([point.power for point in peaks])
    ceiling = _ceiling(asked, peak)
    if ceiling is None:
        return electricity
    intercept, slope, margin = ceiling
    top = intercept + slope * asked
    running = peak > top + margin
    extra = np.where(running, np.clip(power - top, 0.0, peak - top), 0.0)
    found = replace(
        electricity,
        ceiling=intercept,
        ceiling_slope=slope,
        ceiling_margin=margin,
        addon_quarters=int(running.sum()),
    )
    knee = _knee(asked, extra, running)
    if knee is None:
        return found
    return replace(found, addon_knee=knee[0], addon_rate=knee[1])
