from __future__ import annotations

import math
from collections.abc import Callable, Sequence
from dataclasses import asdict, dataclass, replace
from typing import Any, Final

import numpy as np

from .identify import compressor_scale, stopped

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
ADDON_SOURCES: Final = ("entity", "power")
MINIMUM_ADDON_ROWS: Final = 8
RUNNING_SHARE: Final = 0.5
CEILING_SPREADS: Final = 3.0
CEILING_PASSES: Final = 4
MEDIAN_PASSES: Final = 30
MAD_TO_SPREAD: Final = 1.4826
QUIETEST_SPREAD: Final = 1.0
GAP_SPREADS: Final = 4.0
GAP_SHARE: Final = 0.3
STRAY_SHARE: Final = 0.2
LEVEL_ROWS: Final = 3
KNEE_STEP: Final = 0.5
KEPT_SHARE: Final = 0.5
KNEE_GAIN: Final = 0.1
FULL_SHARE: Final = 0.9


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
    ceiling: float | None = None
    ceiling_slope: float = 0.0
    ceiling_margin: float | None = None
    addon_source: str | None = None
    heater_watts: tuple[float | None, ...] = ()
    addon_levels: tuple[float, ...] = ()
    addon_knee: float | None = None
    addon_rate: float = 0.0
    addon_quarters: int = 0
    addon_kept: bool = False
    standby: float | None = None
    running: float | None = None

    def without_addon(self) -> Electricity:
        return replace(
            self,
            ceiling=None,
            ceiling_slope=0.0,
            ceiling_margin=None,
            addon_source=None,
            heater_watts=(),
            addon_levels=(),
            addon_knee=None,
            addon_rate=0.0,
            addon_quarters=0,
            addon_kept=False,
        )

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
        ceiling = values.get("ceiling")
        ceiling_margin = values.get("ceiling_margin")
        addon_source = values.get("addon_source")
        if addon_source is not None and addon_source not in ADDON_SOURCES:
            raise ValueError(f"Unknown add-on source {addon_source}")
        addon_knee = values.get("addon_knee")
        standby = values.get("standby")
        running = values.get("running")
        return cls(
            supply=float(values["supply"]),
            outdoor=float(values["outdoor"]),
            constant=float(values["constant"]),
            watts=None if watts is None else float(watts),
            base=None if base is None else float(base),
            source=source,
            count=int(values.get("count", 0)),
            residual=None if residual is None else float(residual),
            ceiling=None if ceiling is None else float(ceiling),
            ceiling_slope=float(values.get("ceiling_slope") or 0.0),
            ceiling_margin=None if ceiling_margin is None else float(ceiling_margin),
            addon_source=addon_source,
            heater_watts=tuple(
                None if watts is None else float(watts)
                for watts in values.get("heater_watts") or ()
            ),
            addon_levels=tuple(
                float(level) for level in values.get("addon_levels") or ()
            ),
            addon_knee=None if addon_knee is None else float(addon_knee),
            addon_rate=float(values.get("addon_rate") or 0.0),
            addon_quarters=int(values.get("addon_quarters", 0)),
            addon_kept=bool(values.get("addon_kept", False)),
            standby=None if standby is None else float(standby),
            running=None if running is None else float(running),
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
    addon = _expected_addon(electricity, row, curve)
    if addon is None:
        return None
    return float(electricity.power(heat, supply, outdoor)) + addon


def _expected_addon(
    electricity: Electricity, row: dict[str, Any], curve: Callable[[float], float]
) -> float | None:
    if row.get("addon") is None:
        if row.get("told") is None:
            return 0.0
        return float(electricity.addon_power(float(curve(float(row["told"])))))
    if not row["addon"]:
        return 0.0
    shares = heater_shares(row, len(electricity.heater_watts))
    if shares is None or not shares:
        return None
    drawn = 0.0
    for watts, share in zip(electricity.heater_watts, shares, strict=True):
        if share and watts is None:
            return None
        drawn += (watts or 0.0) * share
    return drawn


def heater_shares(row: dict[str, Any], heaters: int) -> list[float] | None:
    shares = row.get("heaters") or []
    if len(shares) == heaters and all(share is not None for share in shares):
        return [float(share) for share in shares]
    if heaters == 1 and row.get("addon") is not None:
        return [float(row["addon"])]
    return None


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


@dataclass(frozen=True)
class Addon:
    heaters: int = 0
    detect: bool = True
    known: Electricity | None = None


def fit_electricity(
    rows: Sequence[dict[str, Any]],
    water: float,
    curve: Callable[[float], float],
    addon: Addon | None = None,
) -> Electricity:
    addon = addon or Addon()
    electricity = _fit_heat_pump(rows, water, curve)
    if electricity.watts is None:
        return electricity
    electricity = _compressor_power(electricity, rows)
    quarters = _quarters(rows, curve)
    if addon.heaters:
        return _addon_from_entities(electricity, quarters, water, addon)
    if addon.detect:
        return _addon_from_power(electricity, quarters, addon.known)
    return electricity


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


def _compressor_power(
    electricity: Electricity, rows: Sequence[dict[str, Any]]
) -> Electricity:
    scale = compressor_scale(rows)
    stopped_power: list[float] = []
    running_power: list[float] = []
    for row in rows:
        reading, power = row.get("compressor"), row.get("power")
        if reading is None or power is None or not math.isfinite(power):
            continue
        if row.get("hot_water") or row.get("addon"):
            continue
        if reading <= 0:
            stopped_power.append(float(power))
        elif reading >= FULL_SHARE * scale:
            running_power.append(float(power))
    if min(len(stopped_power), len(running_power)) < MINIMUM_HEATING_ROWS:
        return electricity
    return replace(
        electricity,
        standby=float(np.median(stopped_power)),
        running=float(np.median(running_power)),
    )


@dataclass(frozen=True)
class _Quarter:
    asked: float
    power: float
    peak: float | None
    row: dict[str, Any]


def _quarters(
    rows: Sequence[dict[str, Any]], curve: Callable[[float], float]
) -> list[_Quarter]:
    quarters = []
    for row in rows:
        if row.get("hot_water") or stopped(row):
            continue
        power, told, peak = row.get("power"), row.get("told"), row.get("peak")
        if any(value is None or not math.isfinite(value) for value in (power, told)):
            continue
        if peak is not None and not math.isfinite(peak):
            peak = None
        quarters.append(
            _Quarter(
                float(curve(float(told))),
                float(power),
                None if peak is None else float(peak),
                row,
            )
        )
    return quarters


def _median_line(columns: np.ndarray, values: np.ndarray) -> np.ndarray:
    weights = np.ones(len(values))
    coefficients = np.zeros(columns.shape[1])
    for _ in range(MEDIAN_PASSES):
        root = np.sqrt(weights)
        coefficients = np.linalg.lstsq(
            columns * root[:, None], values * root, rcond=None
        )[0]
        miss = np.abs(values - columns @ coefficients)
        weights = 1.0 / np.maximum(miss, QUIETEST_SPREAD)
    return coefficients


def _spread(miss: np.ndarray) -> float:
    return max(MAD_TO_SPREAD * float(np.median(np.abs(miss))), QUIETEST_SPREAD)


def _running(peak: np.ndarray) -> np.ndarray:
    return peak >= RUNNING_SHARE * float(np.percentile(peak, 75))


def _gap(above: np.ndarray, spread: float) -> tuple[float, float] | None:
    floor = CEILING_SPREADS * spread
    ordered = np.sort(above[above > floor])
    edges = np.concatenate([[floor], ordered])
    best: tuple[float, float, float] | None = None
    for first, upper in enumerate(ordered):
        most = min(first, int(STRAY_SHARE * (len(ordered) - first)))
        for strays in range(most + 1):
            lower = float(edges[first - strays])
            width = float(upper) - lower
            if width < GAP_SPREADS * spread or width < GAP_SHARE * upper:
                continue
            step = int(np.searchsorted(ordered, upper + width)) - first
            if step < MINIMUM_ADDON_ROWS or strays > STRAY_SHARE * step:
                continue
            if best is None or width / upper > best[0]:
                best = (width / float(upper), lower, float(upper))
    return None if best is None else (best[1], best[2])


def _ceiling(
    asked: np.ndarray, peak: np.ndarray
) -> tuple[np.ndarray, float, float | None] | None:
    running = _running(peak)
    columns = np.column_stack([np.ones(len(peak)), asked])
    below = running
    line, spread, margin = np.zeros(2), QUIETEST_SPREAD, None
    for _ in range(CEILING_PASSES):
        if int(below.sum()) < MINIMUM_HEATING_ROWS:
            return None
        line = _median_line(columns[below], peak[below])
        above = peak - columns @ line
        spread = _spread(above[below])
        gap = _gap(above[running], spread)
        margin = None if gap is None else (gap[0] + gap[1]) / 2
        highest = CEILING_SPREADS * spread if margin is None else margin
        below = running & (above <= highest)
    return line, spread, margin


def _levels(above: np.ndarray, spread: float) -> tuple[float, ...]:
    ordered = np.sort(above)
    breaks = np.flatnonzero(np.diff(ordered) > GAP_SPREADS * spread) + 1
    return tuple(
        float(np.median(level))
        for level in np.split(ordered, breaks)
        if len(level) >= LEVEL_ROWS
    )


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


def _with_knee(
    electricity: Electricity, asked: np.ndarray, extra: np.ndarray, running: np.ndarray
) -> Electricity:
    if len(asked) < MINIMUM_ROWS or not running.any():
        return electricity
    knee = _knee(asked, extra, running)
    if knee is None:
        return electricity
    return replace(electricity, addon_knee=knee[0], addon_rate=knee[1])


_NOTHING: Final = np.zeros(0)


def _kept_knee(
    fitted: Electricity,
    known: Electricity | None,
    source: str,
    asked: np.ndarray = _NOTHING,
    extra: np.ndarray = _NOTHING,
) -> Electricity:
    if fitted.addon_knee is not None or known is None or known.addon_knee is None:
        return fitted
    if known.addon_source != source:
        return fitted
    if len(known.heater_watts) != len(fitted.heater_watts):
        return fitted
    steps = [
        step
        for step in (
            *fitted.heater_watts,
            *known.heater_watts,
            *fitted.addon_levels,
            *known.addon_levels,
        )
        if step
    ]
    if steps:
        above = np.maximum(asked - known.addon_knee, 0.0)
        expected = known.addon_rate * float(above.sum()) / min(steps)
        drawn = float(extra.sum()) / min(steps)
        if expected >= MINIMUM_ADDON_ROWS and drawn < KEPT_SHARE * expected:
            return fitted
    return replace(
        fitted,
        addon_source=source,
        addon_levels=fitted.addon_levels or known.addon_levels,
        addon_knee=known.addon_knee,
        addon_rate=known.addon_rate,
        addon_kept=True,
    )


def _addon_from_power(
    electricity: Electricity, quarters: list[_Quarter], known: Electricity | None
) -> Electricity:
    measured = [quarter for quarter in quarters if quarter.peak is not None]
    if len(measured) < MINIMUM_ROWS:
        return _kept_knee(electricity, known, "power")
    asked = np.array([quarter.asked for quarter in measured])
    peak = np.array([quarter.peak for quarter in measured])
    power = np.array([quarter.power for quarter in measured])
    ceiling = _ceiling(asked, peak)
    if ceiling is None:
        return _kept_knee(electricity, known, "power")
    line, spread, margin = ceiling
    found = replace(
        electricity,
        ceiling=float(line[0]),
        ceiling_slope=float(line[1]),
        ceiling_margin=margin,
    )
    if margin is None:
        return _kept_knee(found, known, "power", asked, np.zeros(len(asked)))
    top = line[0] + line[1] * asked
    running = peak > top + margin
    extra = np.where(running, np.clip(power - top, 0.0, peak - top), 0.0)
    found = replace(
        found,
        addon_source="power",
        addon_levels=_levels((peak - top)[running], spread),
        addon_quarters=int(running.sum()),
    )
    return _kept_knee(
        _with_knee(found, asked, extra, running), known, "power", asked, extra
    )


def _compressor_line(
    quarters: list[_Quarter], on: np.ndarray
) -> tuple[float, float] | None:
    off = [
        quarter
        for quarter, running in zip(quarters, on, strict=True)
        if not running and quarter.peak is not None
    ]
    if len(off) < MINIMUM_HEATING_ROWS:
        return None
    asked = np.array([quarter.asked for quarter in off])
    peak = np.array([quarter.peak for quarter in off])
    running = _running(peak)
    if int(running.sum()) < MINIMUM_HEATING_ROWS:
        return None
    columns = np.column_stack([np.ones(len(peak)), asked])
    line = _median_line(columns[running], peak[running])
    return float(line[0]), float(line[1])


def _modelled(electricity: Electricity, quarter: _Quarter, water: float) -> float:
    emitter, outdoor = quarter.row.get("emitter"), quarter.row.get("outdoor")
    if any(value is None or not math.isfinite(value) for value in (emitter, outdoor)):
        return math.nan
    heat = water * max(quarter.asked - emitter, 0.0)
    return float(electricity.power(heat, quarter.asked, outdoor))


def _nonnegative(columns: np.ndarray, values: np.ndarray) -> np.ndarray:
    kept = np.ones(columns.shape[1], dtype=bool)
    watts = np.zeros(columns.shape[1])
    while kept.any():
        watts = np.zeros(columns.shape[1])
        watts[kept] = _least_squares(columns[:, kept], values)[0]
        if np.all(watts >= 0):
            break
        kept &= watts > 0
    return np.maximum(watts, 0.0)


def _heater_watts(
    shares: list[list[float] | None], extra: np.ndarray, heaters: int
) -> tuple[float | None, ...]:
    known = [
        index
        for index, share in enumerate(shares)
        if share is not None and math.isfinite(extra[index])
    ]
    unknown: tuple[float | None, ...] = (None,) * heaters
    if not known:
        return unknown
    columns = np.array([shares[index] for index in known])
    seen = np.sum(columns > 0, axis=0) >= MINIMUM_ADDON_ROWS
    clear = ~np.any(columns[:, ~seen] > 0, axis=1)
    if not seen.any() or int(clear.sum()) < MINIMUM_ADDON_ROWS:
        return unknown
    watts = _nonnegative(columns[clear][:, seen], extra[known][clear])
    learned = iter(watts)
    return tuple(float(next(learned)) if found else None for found in seen)


def _drawn(shares: list[float] | None, watts: tuple[float | None, ...]) -> float:
    if shares is None:
        return math.nan
    drawn = 0.0
    for share, heater in zip(shares, watts, strict=True):
        if share and heater is None:
            return math.nan
        drawn += share * (heater or 0.0)
    return drawn


def _kept_watts(
    watts: tuple[float | None, ...], known: Electricity | None
) -> tuple[float | None, ...]:
    if known is None or known.addon_source != "entity":
        return watts
    if len(known.heater_watts) != len(watts):
        return watts
    return tuple(
        earlier if learned is None else learned
        for learned, earlier in zip(watts, known.heater_watts, strict=True)
    )


def _addon_from_entities(
    electricity: Electricity, quarters: list[_Quarter], water: float, addon: Addon
) -> Electricity:
    heaters, known = addon.heaters, addon.known
    quarters = [quarter for quarter in quarters if quarter.row.get("addon") is not None]
    found = replace(
        electricity,
        addon_source="entity",
        heater_watts=_kept_watts((None,) * heaters, known),
    )
    if not quarters:
        return _kept_knee(found, known, "entity")
    on = np.array([bool(quarter.row["addon"]) for quarter in quarters])
    found = replace(found, addon_quarters=int(on.sum()))
    asked = np.array([quarter.asked for quarter in quarters])
    power = np.array([quarter.power for quarter in quarters])
    shares = [heater_shares(quarter.row, heaters) for quarter in quarters]
    line = _compressor_line(quarters, on)
    if line is None:
        alone = np.array(
            [_modelled(electricity, quarter, water) for quarter in quarters]
        )
    else:
        alone = line[0] + line[1] * asked
        found = replace(found, ceiling=line[0], ceiling_slope=line[1])
    above = power - alone
    learned = _heater_watts(
        [share for share, running in zip(shares, on, strict=True) if running],
        above[on],
        heaters,
    )
    watts = _kept_watts(learned, known)
    drawn = np.array([_drawn(share, watts) for share in shares])
    if line is not None:
        drawn = np.where(np.isfinite(drawn), drawn, np.maximum(above, 0.0))
    extra = np.where(on, drawn, 0.0)
    judged = np.isfinite(extra)
    fitted = _with_knee(
        replace(found, heater_watts=watts), asked[judged], extra[judged], on[judged]
    )
    return _kept_knee(fitted, known, "entity", asked[judged], extra[judged])
