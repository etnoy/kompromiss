from __future__ import annotations

import math
from collections import deque
from dataclasses import dataclass
from enum import StrEnum
from typing import Any, NamedTuple

from ..const import DEFAULT_HEAT_CURVE_INTERCEPT, DEFAULT_HEAT_CURVE_SLOPE

LAG = 600.0
TOLERANCE = 3.0
SETTLE = 1800.0
PERSIST = 900.0
TREND = 1800.0
TREND_MIN = 0.5
FADE = 4 * 3600.0
JUDGE_AFTER = 6 * 3600.0
REAL_SHARE = 0.25
HOT_WATER_MARGIN = 8.0
FIT_ROWS = 8
FIT_SPAN = 3.0


class Interval(NamedTuple):
    supply: float | None
    plausible: bool
    hot_water: float | None
    setpoint: float | None = None
    covered: float = 0.0


class SupplyStatus(StrEnum):
    NO_SENSOR = "no_sensor"
    WAITING = "waiting"
    FOLLOWING = "following"
    CATCHING_UP = "catching_up"
    REAL_OUTDOOR = "real_outdoor"
    WARMER = "warmer"
    COLDER = "colder"


def heat_curve(slope: float, intercept: float, outdoor: float) -> float:
    return intercept + slope * outdoor


def coldest_for_supply(
    slope: float, intercept: float, maximum_supply: float
) -> float | None:
    if slope >= 0:
        return None
    return (maximum_supply - intercept) / slope


def fit_heat_curve(rows: list[dict[str, Any]]) -> dict[str, Any]:
    points = [
        (float(row["told"]), float(row["setpoint"]))
        for row in rows
        if row.get("told") is not None and row.get("setpoint") is not None
    ]
    fit: dict[str, Any] = {
        "count": len(points),
        "told_range": (
            [min(told for told, _ in points), max(told for told, _ in points)]
            if points
            else None
        ),
        "slope": None,
        "intercept": None,
        "residual": None,
    }
    if len(points) < FIT_ROWS:
        return fit
    count = len(points)
    mean_told = sum(told for told, _ in points) / count
    mean_setpoint = sum(setpoint for _, setpoint in points) / count
    spread = sum((told - mean_told) ** 2 for told, _ in points)
    if fit["told_range"][1] - fit["told_range"][0] < FIT_SPAN or spread == 0:
        return fit
    slope = (
        sum(
            (told - mean_told) * (setpoint - mean_setpoint) for told, setpoint in points
        )
        / spread
    )
    intercept = mean_setpoint - slope * mean_told
    residual = math.sqrt(
        sum((setpoint - intercept - slope * told) ** 2 for told, setpoint in points)
        / count
    )
    return fit | {"slope": slope, "intercept": intercept, "residual": residual}


class _Lag:
    def __init__(self) -> None:
        self.value: float | None = None
        self._input: float | None = None

    def advance(self, dt: float, lag: float) -> None:
        if self.value is None or self._input is None or dt <= 0:
            return
        self.value += (self._input - self.value) * (1 - math.exp(-dt / lag))

    def hold(self, value: float | None) -> None:
        if value is None:
            return
        if self.value is None:
            self.value = value
        self._input = value


class _Evidence:
    def __init__(self) -> None:
        self.seconds = 0.0
        self._weight = 0.0
        self._error = 0.0
        self._gap_squared = 0.0
        self._gap_error = 0.0

    def add(self, dt: float, gap: float, error: float) -> None:
        kept = math.exp(-dt / FADE)
        added = 1 - kept
        self.seconds += dt
        self._weight = kept * self._weight + added
        self._error = kept * self._error + added * error
        self._gap_squared = kept * self._gap_squared + added * gap**2
        self._gap_error = kept * self._gap_error + added * gap * error

    def on_real(self, tolerance: float) -> bool:
        return (
            self.seconds >= JUDGE_AFTER
            and self._gap_squared >= tolerance**2 * self._weight
            and abs(self._error) <= tolerance * self._weight
            and self._gap_error < REAL_SHARE * self._gap_squared
        )


@dataclass(frozen=True)
class SupplyReading:
    measured: float | None
    sent: float | None = None
    outdoor: float | None = None
    setpoint: float | None = None
    return_water: float | None = None
    tank_heating: bool = False


class SupplyMonitor:
    def __init__(
        self,
        lag: float = LAG,
        tolerance: float = TOLERANCE,
        settle: float = SETTLE,
        persist: float = PERSIST,
    ) -> None:
        self._lag = lag
        self._tolerance = tolerance
        self._settle = settle
        self._persist = persist
        self.curve = (DEFAULT_HEAT_CURVE_SLOPE, DEFAULT_HEAT_CURVE_INTERCEPT)
        self.reset_setpoint()
        self.reset()

    def reset_setpoint(self) -> None:
        self._setpoint: tuple[float, float] | None = None
        self._setpoint_integral = 0.0
        self._setpoint_seconds = 0.0

    def reset(self) -> None:
        self._measured = _Lag()
        self._expected = _Lag()
        self._computed = _Lag()
        self._expected_real = _Lag()
        self._evidence = _Evidence()
        self._from_setpoint = False
        self._since: float | None = None
        self._last: float | None = None
        self.latest: float | None = None
        self._candidate: SupplyStatus | None = None
        self._candidate_since: float | None = None
        self._stable: SupplyStatus | None = None
        self._history: deque[tuple[float, float, float | None]] = deque()
        self._latest_hot = False
        self._latest_doubted = False
        self._supply_integral = 0.0
        self._heating = 0.0
        self._hot_water = 0.0
        self._covered = 0.0
        self._plausible = True

    @property
    def measured(self) -> float | None:
        return self._measured.value

    @property
    def expected(self) -> float | None:
        return self._expected.value

    @property
    def expected_real(self) -> float | None:
        return self._expected_real.value

    def update(self, now: float, reading: SupplyReading) -> None:
        measured, sent, setpoint = reading.measured, reading.sent, reading.setpoint
        self._hold_setpoint(now, setpoint)
        if self._last is not None:
            dt = now - self._last
            for lag in (
                self._measured,
                self._expected,
                self._computed,
                self._expected_real,
            ):
                lag.advance(dt, self._lag)
            self._weigh(dt)
            if dt > 0 and self.latest is not None:
                self._covered += dt
                if self._latest_hot:
                    self._hot_water += dt
                if not self._latest_doubted:
                    self._supply_integral += self.latest * dt
                    self._heating += dt
        self._last = now

        if measured is None:
            self.reset()
            return

        self.latest = measured
        if self._since is None:
            self._since = now
        self._measured.hold(measured)
        computed = None if sent is None else heat_curve(*self.curve, sent)
        self._computed.hold(computed)
        self._from_setpoint = setpoint is not None
        self._expected.hold(setpoint if setpoint is not None else computed)
        if reading.outdoor is not None:
            self._expected_real.hold(heat_curve(*self.curve, reading.outdoor))
        aimed = setpoint if setpoint is not None else computed
        return_water = reading.return_water
        warmest = measured if return_water is None else max(measured, return_water)
        self._latest_hot = aimed is not None and warmest > aimed + HOT_WATER_MARGIN
        self._latest_doubted = self._latest_hot or reading.tank_heating
        if self._latest_doubted:
            self._plausible = False

        self._remember(now)
        verdict = self._verdict(now)
        if verdict is not self._candidate:
            self._candidate = verdict
            self._candidate_since = now
        self._promote(now)

    def _weigh(self, dt: float) -> None:
        measured, computed, real = (
            self.measured,
            self._computed.value,
            self.expected_real,
        )
        if dt > 0 and None not in (measured, computed, real):
            self._evidence.add(dt, computed - real, measured - real)

    def _hold_setpoint(self, now: float, setpoint: float | None) -> None:
        if self._setpoint is not None:
            since, value = self._setpoint
            dt = now - since
            if dt > 0 and not self._latest_doubted:
                self._setpoint_integral += value * dt
                self._setpoint_seconds += dt
        self._setpoint = None if setpoint is None else (now, setpoint)

    def _promote(self, now: float) -> None:
        if (
            self._candidate is not None
            and self._since is not None
            and now - self._since >= self._settle
            and now - self._candidate_since >= self._persist
        ):
            self._stable = self._candidate

    def status(self, now: float, configured: bool) -> SupplyStatus:
        if not configured:
            return SupplyStatus.NO_SENSOR
        self._promote(now)
        return self._stable or SupplyStatus.WAITING

    def take_interval(self) -> Interval:
        covered = self._covered
        interval = Interval(
            self._supply_integral / self._heating if self._heating > 0 else None,
            self._plausible,
            self._hot_water / covered if covered > 0 else None,
            (
                self._setpoint_integral / self._setpoint_seconds
                if self._setpoint_seconds > 0
                else None
            ),
            covered,
        )
        self._setpoint_integral = 0.0
        self._setpoint_seconds = 0.0
        self._supply_integral = 0.0
        self._heating = 0.0
        self._hot_water = 0.0
        self._covered = 0.0
        self._plausible = True
        return interval

    def _on_real(self) -> bool:
        target, computed, real = self.expected, self._computed.value, self.expected_real
        if not self._from_setpoint or None in (target, computed, real):
            return False
        return abs(computed - real) > self._tolerance and abs(target - real) < abs(
            target - computed
        )

    def _remember(self, now: float) -> None:
        if self.measured is None:
            return
        self._history.append((now, self.measured, self.expected_real))
        while len(self._history) > 1 and self._history[1][0] <= now - TREND:
            self._history.popleft()

    def _catching_up(self, now: float) -> bool:
        if self.measured is None or self.expected is None or not self._history:
            return False
        then, measured_then, real_then = self._history[0]
        elapsed = now - then
        if elapsed < TREND:
            return False
        moved = self.measured - measured_then
        if real_then is not None and self.expected_real is not None:
            moved -= self.expected_real - real_then
        towards = math.copysign(1.0, self.expected - self.measured)
        return moved * towards * TREND / elapsed >= TREND_MIN

    def _verdict(self, now: float) -> SupplyStatus | None:
        measured = self.measured
        if measured is None or (self.expected is None and self.expected_real is None):
            return None
        if not self._from_setpoint and self._evidence.on_real(self._tolerance):
            return SupplyStatus.REAL_OUTDOOR
        if (
            self.expected is not None
            and abs(measured - self.expected) <= self._tolerance
        ):
            return (
                SupplyStatus.REAL_OUTDOOR if self._on_real() else SupplyStatus.FOLLOWING
            )
        if self._catching_up(now):
            return SupplyStatus.CATCHING_UP
        reference = self.expected if self.expected is not None else self.expected_real
        return SupplyStatus.WARMER if measured > reference else SupplyStatus.COLDER
