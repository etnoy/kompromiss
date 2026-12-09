"""Check that the heat pump does what Kompromiss tells it, from its supply water.

The heat pump turns the outdoor temperature it is given into a supply water
temperature with its heat curve. A supply water sensor therefore shows whether
the heat pump follows the temperature Kompromiss sent, follows the real outdoor
temperature instead (it is not connected, or Kompromiss is only simulating), or
follows neither, for example while it makes hot water, defrosts or runs at its
limit.

The heat pump's response and the sensor are both smoothed with the same time
constant, so the comparison waits for the heat pump to settle after a change.
A new verdict must also hold for a while before it counts, so a defrost of a
few minutes passes unnoticed while an hour of hot water does not.

The water in the heating system warms and cools much more slowly than the
outdoor temperature Kompromiss sends changes, so the supply can take a long
time to reach the heat curve. A supply outside the band that has moved towards
the temperature Kompromiss sent over the last half hour, by more than changes
in the real outdoor temperature explain, is catching up, not ignoring its input.

The supply water is also what drives the house model (see regulator/house.py).
Between two plans the monitor keeps the mean measured supply, which the filter
takes as the model's input, and how long the readings were far warmer than the
heat pump aims for: hot water through a sensor before the diverter valve. The
radiators get nothing while the tank is heated, so that time counts as no heat
at all and stays out of the mean, and the filter trusts the model less for the
interval. Counted in the mean, an hour of 55 °C would tell the filter the
radiators got a boost when they in fact cooled, and the filter would explain
the difference as heat lost for good. A supply colder than expected needs no
such care: a heat pump that idles, defrosts or makes hot water behind the
sensor delivers less, and the model sees exactly that.

Many heat pumps also report their heating setpoint: the supply temperature
their own heat curve asks for, for the outdoor temperature they read. With
that sensor the supply is judged against the setpoint instead of the heat curve
setting, which may not match. The setpoint also tells which outdoor
temperature the heat pump acts on. Close to the heat curve for the temperature
sent, a supply that falls short is a heat pump at its limit, and the hour is
learned from. Close to the heat curve for the real outdoor temperature, the
heat pump did not get what was sent. A supply that drops while the setpoint
holds is hot water, which is not learned from.
"""

from __future__ import annotations

import math
from collections import deque
from enum import StrEnum
from typing import Any, NamedTuple

from .const import DEFAULT_HEAT_CURVE_INTERCEPT, DEFAULT_HEAT_CURVE_SLOPE

# How quickly the heat pump reaches a new supply temperature, in seconds.
LAG = 600.0
# How far the smoothed supply may be from the heat curve and still count as
# following it, in °C. Heat curves are rarely exact and supply sensors sit on
# the pipe, so a few degrees is normal.
TOLERANCE = 3.0
# How long to watch before giving a verdict, in seconds.
SETTLE = 1800.0
# How long a new verdict must hold before it replaces the old one, in seconds.
# Defrosts take 5 to 10 minutes.
PERSIST = 900.0
# How far back to look for the supply moving towards the temperature sent, in
# seconds, and how far it must have moved in that time, in °C.
TREND = 1800.0
TREND_MIN = 0.5
# A reading this much warmer than what the heat pump aims for is not space
# heating: hot water through a sensor before the diverter valve.
HOT_WATER_MARGIN = 8.0
# A heat curve fitted to the reported setpoint needs this many quarter hours,
# and what the heat pump was told must span this many degrees, before the
# slope means anything.
FIT_ROWS = 8
FIT_SPAN = 3.0


class Interval(NamedTuple):
    """What the supply sensor showed between two plans."""

    # Mean measured supply while the heat pump heated the house, in °C. None
    # without such readings.
    supply: float | None
    # Whether every reading looked like space heating.
    plausible: bool
    # Share of the time covered that went to hot water, from 0 to 1. None
    # without readings.
    hot_water: float | None


class SupplyStatus(StrEnum):
    NO_SENSOR = "no_sensor"
    WAITING = "waiting"
    FOLLOWING = "following"
    # Outside the band, but moving towards the temperature Kompromiss sent.
    CATCHING_UP = "catching_up"
    REAL_OUTDOOR = "real_outdoor"
    WARMER = "warmer"
    COLDER = "colder"


def heat_curve(slope: float, intercept: float, outdoor: float) -> float:
    """Supply water temperature the heat pump aims for at this outdoor temperature."""
    return intercept + slope * outdoor


def coldest_for_supply(
    slope: float, intercept: float, maximum_supply: float
) -> float | None:
    """Coldest outdoor temperature whose heat curve stays within maximum_supply.

    None when the curve does not get warmer with colder weather, so no outdoor
    temperature asks for more.
    """
    if slope >= 0:
        return None
    return (maximum_supply - intercept) / slope


def fit_heat_curve(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """The heat curve the heat pump's reported setpoint shows, by least squares.

    Fits setpoint = intercept + slope * told over history rows with both, so
    heat_curve_slope and heat_curve_intercept can be set from what the heat
    pump really does. The residual is the root mean square distance of the
    setpoints from the fitted line. A heat pump that averages its outdoor
    reading over hours lags what it was told, which shows as a larger
    residual and a flatter slope.
    """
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
    """First-order lag of a piecewise constant input."""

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


class SupplyMonitor:
    """Compares the measured supply water with the heat curve."""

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
        # Slope and intercept of the heat pump's heat curve.
        self.curve = (DEFAULT_HEAT_CURVE_SLOPE, DEFAULT_HEAT_CURVE_INTERCEPT)
        self.reset()

    def reset(self) -> None:
        self._measured = _Lag()
        # The supply the heat pump aims for: its reported setpoint, or without
        # one, the heat curve for the temperature sent.
        self._expected = _Lag()
        # The heat curve for the temperature sent and for the real outdoor
        # temperature.
        self._computed = _Lag()
        self._expected_real = _Lag()
        # Whether the last update had a reported setpoint.
        self._from_setpoint = False
        self._since: float | None = None
        self._last: float | None = None
        self.latest: float | None = None
        # The verdict right now, since when it has held, and the last verdict
        # that held long enough to report.
        self._candidate: SupplyStatus | None = None
        self._candidate_since: float | None = None
        self._stable: SupplyStatus | None = None
        # Times, smoothed supply readings and heat curve values for the real
        # outdoor temperature, from just before TREND ago until now.
        self._history: deque[tuple[float, float, float | None]] = deque()
        # Whether the latest reading was hot water, until the next one.
        self._latest_hot = False
        # The interval since the last take_interval(): the measured supply
        # integrated over the time it heated the house, how long that was,
        # how long went to hot water instead, and whether every reading
        # looked like space heating.
        self._supply_integral = 0.0
        self._heating = 0.0
        self._hot_water = 0.0
        self._plausible = True

    @property
    def measured(self) -> float | None:
        """Smoothed measured supply temperature."""
        return self._measured.value

    @property
    def expected(self) -> float | None:
        """Supply temperature the heat pump aims for.

        Its reported setpoint when there is one, otherwise the heat curve for
        the temperature Kompromiss sent.
        """
        return self._expected.value

    @property
    def expected_real(self) -> float | None:
        """Supply temperature for the real outdoor temperature."""
        return self._expected_real.value

    def update(  # pylint: disable=too-many-arguments
        self,
        now: float,
        measured: float | None,
        sent: float | None,
        outdoor: float | None,
        *,
        setpoint: float | None = None,
    ) -> None:
        """Advance to now, then hold the latest readings until the next update.

        `setpoint` is the supply temperature the heat pump reports it aims for.
        """
        if self._last is not None:
            dt = now - self._last
            for lag in (
                self._measured,
                self._expected,
                self._computed,
                self._expected_real,
            ):
                lag.advance(dt, self._lag)
            if dt > 0 and self.latest is not None:
                if self._latest_hot:
                    self._hot_water += dt
                else:
                    self._supply_integral += self.latest * dt
                    self._heating += dt
        self._last = now

        if measured is None:
            # Without readings there is nothing to compare; start over once
            # the sensor reports again.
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
        if outdoor is not None:
            self._expected_real.hold(heat_curve(*self.curve, outdoor))
        aimed = setpoint if setpoint is not None else computed
        self._latest_hot = aimed is not None and measured > aimed + HOT_WATER_MARGIN
        if self._latest_hot:
            self._plausible = False

        self._remember(now)
        verdict = self._verdict(now)
        if verdict is not self._candidate:
            self._candidate = verdict
            self._candidate_since = now
        self._promote(now)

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
        """What the supply showed since the last call. Starts a new interval.

        Each reading holds until the next. The time a reading looked like hot
        water counts towards the hot water share, the rest towards the mean
        supply.
        """
        covered = self._heating + self._hot_water
        interval = Interval(
            self._supply_integral / self._heating if self._heating > 0 else None,
            self._plausible,
            self._hot_water / covered if covered > 0 else None,
        )
        self._supply_integral = 0.0
        self._heating = 0.0
        self._hot_water = 0.0
        self._plausible = True
        return interval

    def _on_real(self) -> bool:
        """Whether the reported setpoint shows the heat pump ignores what is sent.

        Its setpoint is then closer to the heat curve for the real outdoor
        temperature than to the one for the temperature sent. When the two
        are within the tolerance of each other, there is no telling.
        """
        target, computed, real = self.expected, self._computed.value, self.expected_real
        if not self._from_setpoint or None in (target, computed, real):
            return False
        return abs(computed - real) > self._tolerance and abs(target - real) < abs(
            target - computed
        )

    def _remember(self, now: float) -> None:
        """Keep the readings since TREND ago, and the last one before that."""
        if self.measured is None:
            return
        self._history.append((now, self.measured, self.expected_real))
        while len(self._history) > 1 and self._history[1][0] <= now - TREND:
            self._history.popleft()

    def _catching_up(self, now: float) -> bool:
        """Whether the supply has been moving towards the temperature sent.

        Movement that a change in the real outdoor temperature explains does
        not count, so a heat pump that ignores its input is not taken for a
        slow one.
        """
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
        # After a long gap between readings, judge the rate, not the total.
        return moved * towards * TREND / elapsed >= TREND_MIN

    def _verdict(self, now: float) -> SupplyStatus | None:
        measured = self.measured
        if measured is None or (self.expected is None and self.expected_real is None):
            return None
        if (
            self.expected is not None
            and abs(measured - self.expected) <= self._tolerance
        ):
            # With a setpoint, the heat pump can reach its target and still
            # aim for the wrong outdoor temperature.
            return (
                SupplyStatus.REAL_OUTDOOR if self._on_real() else SupplyStatus.FOLLOWING
            )
        if self._catching_up(now):
            return SupplyStatus.CATCHING_UP
        # With a setpoint that shows the heat pump acts on what was sent, a
        # supply near the heat curve for the real outdoor temperature is one
        # that falls short of its target, not one that ignores its input.
        if (
            not self._from_setpoint
            and self.expected_real is not None
            and abs(measured - self.expected_real) <= self._tolerance
        ):
            return SupplyStatus.REAL_OUTDOOR
        reference = self.expected if self.expected is not None else self.expected_real
        return SupplyStatus.WARMER if measured > reference else SupplyStatus.COLDER
