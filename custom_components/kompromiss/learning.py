"""Learn the house from its history, and decide how far the plan may act.

Two things run on timers, off the event loop where they are heavy:

- The fit (regulator/identify.py) every FIT_INTERVAL, and shortly after a
  start: the supply curve and the house's four rates, from the month of
  history. The planner takes the result if it forecasts better than the prior
  (see MPCRegulator.apply_fit).
- Trust, every TRUST_INTERVAL: how much better forecasts six hours ahead are
  than assuming nothing changes. Trust sets how far the plan may move the heat
  pump from the real outdoor temperature (see mpc.authority). It is the larger
  of two: the plans' own forecasts over the last week, and the forecasts of
  the fit in use when replayed over the history, counted fully with high
  confidence and half with medium. The second lets a good fit act at once,
  instead of waiting a week for forecasts made with an older model to age
  out of the first. The plans' forecasts of the last day cap both: once
  there are enough of them, trust is no more than their skill earns, so a
  fit that forecasts well on paper but not live loses its authority.

With trust, the plan is told how far its forecasts six hours ahead have
erred over the last week, on average, so it keeps the room that far above
the lowest allowed temperature (see mpc.MPCRegulator.margin).

While trust is low and the last two days hold too little variation in what
the heat pump was told, the plan adds a slow square wave (see mpc.py), so the
fit gets the data it needs.
"""

from __future__ import annotations

import logging
import math
import time
from datetime import datetime, timedelta
from typing import Any, Final

import numpy as np
from homeassistant.core import CALLBACK_TYPE, HomeAssistant
from homeassistant.helpers.event import async_call_later, async_track_time_interval

from .history import BUCKET, RETENTION, PlanHistory, accuracy
from .regulator.house import prior
from .regulator.identify import MINIMUM_HOURS, MINIMUM_SWING, identify
from .regulator.mpc import DEFAULT_MARGIN
from .services.planning import PlanningService

_LOGGER: Final = logging.getLogger(__name__)

FIT_INTERVAL: Final = timedelta(hours=6)
TRUST_INTERVAL: Final = timedelta(hours=1)
# The first fit waits until Home Assistant has settled after a start.
FIRST_FIT_DELAY: Final = 300.0
# Skill six hours ahead that earns full trust, and how many such forecasts it
# takes to believe it.
FULL_TRUST_SKILL: Final = 0.3
FULL_TRUST_COUNT: Final = 96
# How far back forecasts are judged, and variation is looked for.
TRUST_WINDOW_HOURS: Final = 7 * 24
# The recent forecasts that cap trust, and how many of them it takes.
RECENT_HOURS: Final = 24
RECENT_MINIMUM_COUNT: Final = 48
# How much of a fit's own forecast skill counts as trust, by its confidence.
FIT_CONFIDENCE_SHARE: Final = {"high": 1.0, "medium": 0.5}
PROBE_WINDOW_HOURS: Final = 48
# How many forecasts at the longest lead it takes before their error, rather
# than mpc.DEFAULT_MARGIN, sets the margin above the lowest allowed.
MARGIN_MINIMUM_COUNT: Final = 48


def trust_from(judged: list[dict[str, Any]]) -> float:
    """Trust from the accuracy at the longest lead, between 0 and 1."""
    longest = judged[-1]
    skill = longest.get("skill")
    if skill is None or longest["count"] == 0:
        return 0.0
    earned = min(max(skill / FULL_TRUST_SKILL, 0.0), 1.0)
    believed = min(longest["count"] / FULL_TRUST_COUNT, 1.0)
    return earned * believed


def recent_cap(judged: list[dict[str, Any]]) -> float | None:
    """The most trust the last day's forecasts allow, or None with too few."""
    longest = judged[-1]
    skill = longest.get("skill")
    if skill is None or longest["count"] < RECENT_MINIMUM_COUNT:
        return None
    return min(max(skill / FULL_TRUST_SKILL, 0.0), 1.0)


def margin_from(judged: list[dict[str, Any]]) -> float:
    """The margin to plan above the lowest allowed, in K: the mean absolute
    error of the forecasts at the longest lead, or the default with too few.

    The longest lead, because a plan that lets the room fall to the lowest
    allowed decides so hours ahead, and a slow house cannot catch up once the
    forecast turns out wrong. The plan caps the margin."""
    longest = judged[-1] if judged else {}
    error = longest.get("mean_abs")
    if error is None or longest.get("count", 0) < MARGIN_MINIMUM_COUNT:
        return DEFAULT_MARGIN
    return float(error)


def fit_trust(result: dict[str, Any] | None, in_use: bool) -> float:
    """Trust from the forecasts of the fit the plan uses, replayed over the
    history: whole with high confidence, half with medium, none otherwise."""
    if not result or not in_use or "skill" not in result:
        return 0.0
    share = FIT_CONFIDENCE_SHARE.get(str(result.get("confidence")), 0.0)
    return share * trust_from(result["skill"])


def readable_hours(rows: list[dict[str, Any]]) -> float:
    """Hours with both an indoor and an outdoor reading, which a fit needs."""
    readable = sum(
        1
        for row in rows
        if row.get("indoor") is not None and row.get("outdoor") is not None
    )
    return readable * BUCKET / 3600


def offset_swing(rows: list[dict[str, Any]]) -> float:
    """Spread of told minus outdoor, 5th to 95th percentile, in K."""
    offsets = [
        row["told"] - row["outdoor"]
        for row in rows
        if row.get("told") is not None and row.get("outdoor") is not None
    ]
    if not offsets:
        return 0.0
    return float(np.percentile(offsets, 95) - np.percentile(offsets, 5))


class HouseLearning:
    """Fits the house now and then, and keeps the plan's trust up to date."""

    def __init__(self, history: PlanHistory, planning: PlanningService) -> None:
        self._history = history
        self._planning = planning
        self._running = False
        # When the fit timers started, which sets when the next fit runs.
        self._started: float | None = None
        # The last fit, or None before the first.
        self.result: dict[str, Any] | None = None
        # How trust was last judged.
        self.trust: dict[str, Any] = {
            "trust": 0.0,
            "probe": False,
            "accuracy": None,
            "swing": None,
            "history_hours": 0.0,
        }

    def update_trust(self, now: float | None = None) -> dict[str, Any]:
        """Judge the forecasts of the last week and tell the plan."""
        now = time.time() if now is None else now
        rows = self._history.rows(now, TRUST_WINDOW_HOURS)
        judged = accuracy(rows)
        recent = rows[-int(PROBE_WINDOW_HOURS * 4) :]
        swing = offset_swing(recent)
        live = trust_from(judged)
        fitted = fit_trust(self.result, self._planning.regulator.fitted)
        cap = recent_cap(accuracy(rows[-int(RECENT_HOURS * 3600 / BUCKET) :]))
        trust = max(live, fitted)
        if cap is not None:
            trust = min(trust, cap)
        confident = (self.result or {}).get("confidence") == "high"
        probe = swing < MINIMUM_SWING and not confident
        margin = margin_from(judged)
        self.trust = {
            "trust": trust,
            "live_trust": live,
            "fit_trust": fitted,
            "recent_cap": cap,
            "probe": probe,
            "accuracy": judged,
            "swing": swing,
            "history_hours": readable_hours(rows),
            "margin": margin,
        }
        self._planning.set_trust(trust, probe)
        self._planning.set_margin(margin)
        return self.trust

    def next_fit_at(self, now: float | None = None) -> float | None:
        """When the timers fit the house next, or None before they start."""
        if self._started is None:
            return None
        now = time.time() if now is None else now
        first = self._started + FIRST_FIT_DELAY
        if self.result is None and now < first:
            return first
        interval = FIT_INTERVAL.total_seconds()
        passed = math.floor((now - self._started) / interval) + 1
        return self._started + passed * interval

    def progress(self, now: float | None = None) -> dict[str, Any]:
        """How far each thing trust needs has come, against what it needs.

        History and variation decide whether the house can be fitted at all;
        the number of forecasts judged and their skill decide trust. Only the
        first three move with time alone.
        """
        judged = self.trust.get("accuracy") or []
        longest = judged[-1] if judged else {}
        return {
            "history_hours": self.trust.get("history_hours", 0.0),
            "history_needed": MINIMUM_HOURS,
            "swing": self.trust.get("swing"),
            "swing_needed": MINIMUM_SWING,
            "forecasts": longest.get("count", 0),
            "forecasts_needed": FULL_TRUST_COUNT,
            "skill": longest.get("skill"),
            "skill_needed": FULL_TRUST_SKILL,
            "next_fit_at": self.next_fit_at(now),
        }

    async def async_refresh(self, hass: HomeAssistant) -> dict[str, Any]:
        """Fit the house to the history now and hand the result to the plan."""
        if self._running:
            return self.result or {}
        self._running = True
        try:
            now = time.time()
            rows = self._history.rows(now, RETENTION / 3600)
            regulator = self._planning.regulator
            floor = regulator.floor_heating
            start = regulator.parameters if regulator.fitted else None
            try:
                result = await hass.async_add_executor_job(
                    lambda: identify(
                        rows, prior(floor), regulator.settings_curve, start=start
                    )
                )
            except (ArithmeticError, ValueError, np.linalg.LinAlgError) as err:
                _LOGGER.warning("Could not fit the house to its history: %s", err)
                result = {"status": "failed", "reason": str(err)}
            result["fitted_at"] = now
            self.result = result
            if result.get("status") == "ok":
                await self._planning.async_apply_fit(result)
            self.update_trust(now)
            return result
        finally:
            self._running = False

    def start(self, hass: HomeAssistant) -> CALLBACK_TYPE:
        """Fit shortly after a start and then now and then. Returns the stop."""

        async def refresh(_now: datetime) -> None:
            await self.async_refresh(hass)

        async def judge(_now: datetime) -> None:
            self.update_trust()

        self._started = time.time()
        self.update_trust()
        stops = [
            async_call_later(hass, FIRST_FIT_DELAY, refresh),
            async_track_time_interval(
                hass, refresh, FIT_INTERVAL, cancel_on_shutdown=True
            ),
            async_track_time_interval(
                hass, judge, TRUST_INTERVAL, cancel_on_shutdown=True
            ),
        ]

        def stop() -> None:
            for unsub in stops:
                unsub()

        return stop
