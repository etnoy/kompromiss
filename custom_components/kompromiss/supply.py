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
"""

from __future__ import annotations

import math
from collections import deque
from enum import StrEnum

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
        self._expected = _Lag()
        self._expected_real = _Lag()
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

    @property
    def measured(self) -> float | None:
        """Smoothed measured supply temperature."""
        return self._measured.value

    @property
    def expected(self) -> float | None:
        """Supply temperature for the temperature Kompromiss sent."""
        return self._expected.value

    @property
    def expected_real(self) -> float | None:
        """Supply temperature for the real outdoor temperature."""
        return self._expected_real.value

    def update(
        self,
        now: float,
        measured: float | None,
        sent: float | None,
        outdoor: float | None,
    ) -> None:
        """Advance to now, then hold the latest readings until the next update."""
        if self._last is not None:
            dt = now - self._last
            for lag in (self._measured, self._expected, self._expected_real):
                lag.advance(dt, self._lag)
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
        if sent is not None:
            self._expected.hold(heat_curve(*self.curve, sent))
        if outdoor is not None:
            self._expected_real.hold(heat_curve(*self.curve, outdoor))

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
            return SupplyStatus.FOLLOWING
        if self._catching_up(now):
            return SupplyStatus.CATCHING_UP
        if (
            self.expected_real is not None
            and abs(measured - self.expected_real) <= self._tolerance
        ):
            return SupplyStatus.REAL_OUTDOOR
        reference = self.expected if self.expected is not None else self.expected_real
        return SupplyStatus.WARMER if measured > reference else SupplyStatus.COLDER
