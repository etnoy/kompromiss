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
    return _with_addon(electricity, rows, water, curve)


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
