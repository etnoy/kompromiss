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
  out of the first.

While trust is low and the last two days hold too little variation in what
the heat pump was told, the plan adds a slow square wave (see mpc.py), so the
fit gets the data it needs.
"""

from __future__ import annotations

import logging
import time
from datetime import datetime, timedelta
from typing import Any, Final

import numpy as np
from homeassistant.core import CALLBACK_TYPE, HomeAssistant
from homeassistant.helpers.event import async_call_later, async_track_time_interval

from .history import RETENTION, PlanHistory, accuracy
from .regulator.house import prior
from .regulator.identify import MINIMUM_SWING, identify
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
# How much of a fit's own forecast skill counts as trust, by its confidence.
FIT_CONFIDENCE_SHARE: Final = {"high": 1.0, "medium": 0.5}
PROBE_WINDOW_HOURS: Final = 48


def trust_from(judged: list[dict[str, Any]]) -> float:
    """Trust from the accuracy at the longest lead, between 0 and 1."""
    longest = judged[-1]
    skill = longest.get("skill")
    if skill is None or longest["count"] == 0:
        return 0.0
    earned = min(max(skill / FULL_TRUST_SKILL, 0.0), 1.0)
    believed = min(longest["count"] / FULL_TRUST_COUNT, 1.0)
    return earned * believed


def fit_trust(result: dict[str, Any] | None, in_use: bool) -> float:
    """Trust from the forecasts of the fit the plan uses, replayed over the
    history: whole with high confidence, half with medium, none otherwise."""
    if not result or not in_use or "skill" not in result:
        return 0.0
    share = FIT_CONFIDENCE_SHARE.get(str(result.get("confidence")), 0.0)
    return share * trust_from(result["skill"])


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
        # The last fit, or None before the first.
        self.result: dict[str, Any] | None = None
        # How trust was last judged.
        self.trust: dict[str, Any] = {
            "trust": 0.0,
            "probe": False,
            "accuracy": None,
            "swing": None,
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
        trust = max(live, fitted)
        confident = (self.result or {}).get("confidence") == "high"
        probe = swing < MINIMUM_SWING and not confident
        self.trust = {
            "trust": trust,
            "live_trust": live,
            "fit_trust": fitted,
            "probe": probe,
            "accuracy": judged,
            "swing": swing,
        }
        self._planning.set_trust(trust, probe)
        return self.trust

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
