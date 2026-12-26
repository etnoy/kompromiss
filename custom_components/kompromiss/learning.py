from __future__ import annotations

import logging
import math
import time
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any, Final

import numpy as np
from homeassistant.core import CALLBACK_TYPE, HomeAssistant
from homeassistant.helpers.event import async_call_later, async_track_time_interval

from .history import BUCKET, RETENTION, PlanHistory, accuracy
from .models import RecordedPower
from .regulator.daily import with_daily
from .regulator.efficiency import Addon, Electricity, fit_electricity
from .regulator.identify import MINIMUM_HOURS, MINIMUM_SWING, identify
from .regulator.stops import Stop, find_stops, without_stops
from .regulator.weights import DEFAULT_MARGIN
from .services.planning import PlanningService

_LOGGER: Final = logging.getLogger(__name__)

FIT_INTERVAL: Final = timedelta(hours=6)
CONFIDENCE_INTERVAL: Final = timedelta(hours=1)
FIRST_FIT_DELAY: Final = 300.0
FULL_CONFIDENCE_SHARE: Final = 0.25
FULL_CONFIDENCE_COUNT: Final = 96
CONFIDENCE_WINDOW_HOURS: Final = 7 * 24
RECENT_HOURS: Final = 24
RECENT_MINIMUM_COUNT: Final = 48
CAP_RISE_PER_HOUR: Final = 1.0 / RECENT_HOURS
FIT_CONFIDENCE_SHARE: Final = {"high": 1.0, "medium": 0.5}
PROBE_WINDOW_HOURS: Final = 48
SENT_STEP: Final = 0.05
MARGIN_MINIMUM_COUNT: Final = 48


def full_confidence_error(margin: float) -> float:
    return max(margin, 0.0) * FULL_CONFIDENCE_SHARE


def earned(judged: list[dict[str, Any]], margin: float) -> float | None:
    mean_abs = judged[-1].get("mean_abs")
    full = full_confidence_error(margin)
    if mean_abs is None or judged[-1]["count"] == 0:
        return None
    if full <= 0:
        return 0.0
    return min(max(2.0 - mean_abs / full, 0.0), 1.0)


def margin_from(judged: list[dict[str, Any]]) -> float:
    longest = judged[-1] if judged else {}
    error = longest.get("mean_abs")
    if error is None or longest.get("count", 0) < MARGIN_MINIMUM_COUNT:
        return DEFAULT_MARGIN
    return float(error)


def confidence_from(judged: list[dict[str, Any]], margin: float) -> float:
    close = earned(judged, margin)
    if close is None:
        return 0.0
    believed = min(judged[-1]["count"] / FULL_CONFIDENCE_COUNT, 1.0)
    return close * believed


def recent_cap(judged: list[dict[str, Any]], margin: float) -> float | None:
    if judged[-1]["count"] < RECENT_MINIMUM_COUNT:
        return None
    return earned(judged, margin)


def held_cap(
    cap: float | None, previous: tuple[float, float] | None, now: float
) -> float | None:
    if cap is None or previous is None:
        return cap
    held, at = previous
    hours = max(now - at, 0.0) / 3600
    return min(cap, held + CAP_RISE_PER_HOUR * hours)


def fit_confidence(result: dict[str, Any] | None, in_use: bool, margin: float) -> float:
    if not result or not in_use or "skill" not in result:
        return 0.0
    share = FIT_CONFIDENCE_SHARE.get(str(result.get("confidence")), 0.0)
    return share * confidence_from(result["skill"], margin)


def readable_hours(rows: list[dict[str, Any]]) -> float:
    readable = sum(
        1
        for row in rows
        if row.get("indoor") is not None and row.get("outdoor") is not None
    )
    return readable * BUCKET / 3600


def offset_swing(rows: list[dict[str, Any]]) -> float:
    offsets = [
        row["told"] - row["outdoor"]
        for row in rows
        if row.get("told") is not None and row.get("outdoor") is not None
    ]
    if not offsets:
        return 0.0
    return float(np.percentile(offsets, 95) - np.percentile(offsets, 5))


class HouseLearning:
    def __init__(
        self,
        history: PlanHistory,
        planning: PlanningService,
        recorded: Callable[[], RecordedPower] | None = None,
    ) -> None:
        self._history = history
        self._planning = planning
        self._recorded = recorded or RecordedPower
        self._running = False
        self._started: float | None = None
        self.result: dict[str, Any] | None = None
        self._cap: tuple[float, float] | None = None
        self._stops: list[Stop] = []
        self.confidence: dict[str, Any] = {
            "confidence": 0.0,
            "probe": False,
            "accuracy": None,
            "swing": None,
            "history_hours": 0.0,
        }

    def update_confidence(self, now: float | None = None) -> dict[str, Any]:
        now = time.time() if now is None else now
        rows = self._history.rows(now, CONFIDENCE_WINDOW_HOURS)
        self._stops = find_stops(
            self._planning.sensors.water_rows(rows), self._planning.regulator.base_curve
        )
        judged = accuracy(rows)
        swing = offset_swing(rows[-int(PROBE_WINDOW_HOURS * 4) :])
        regulator = self._planning.regulator
        comfort = regulator.settings.comfort_margin
        live = confidence_from(judged, comfort)
        fitted = fit_confidence(
            self.result, regulator.house.fitted is not None, comfort
        )
        recent = accuracy(rows[-int(RECENT_HOURS * 3600 / BUCKET) :])
        earned_recently = recent_cap(recent, comfort)
        cap = held_cap(earned_recently, self._cap, now)
        self._cap = None if cap is None else (cap, now)
        confidence = max(live, fitted)
        if cap is not None:
            confidence = min(confidence, cap)
        confident = (self.result or {}).get("confidence") == "high"
        probe = swing < MINIMUM_SWING and not confident
        margin = margin_from(judged)
        self.confidence = {
            "confidence": confidence,
            "live_confidence": live,
            "fit_confidence": fitted,
            "recent_cap": cap,
            "recent_earned": earned_recently,
            "comfort_margin": comfort,
            "probe": probe,
            "accuracy": judged,
            "swing": swing,
            "history_hours": readable_hours(rows),
            "margin": margin,
        }
        regulator.set_confidence(confidence, probe)
        regulator.set_margin(margin)
        return self.confidence

    def stopped_at(self) -> float | None:
        highest = self._planning.regulator.settings.highest_simulated_temperature
        told = min((stop.told for stop in self._stops if stop.told_mild), default=None)
        return None if told is None or told > highest + SENT_STEP else told

    def next_fit_at(self, now: float | None = None) -> float | None:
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
        judged = self.confidence.get("accuracy") or []
        longest = judged[-1] if judged else {}
        return {
            "history_hours": self.confidence.get("history_hours", 0.0),
            "history_needed": MINIMUM_HOURS,
            "swing": self.confidence.get("swing"),
            "swing_needed": MINIMUM_SWING,
            "forecasts": longest.get("count", 0),
            "forecasts_needed": FULL_CONFIDENCE_COUNT,
            "error": longest.get("mean_abs") if longest.get("count") else None,
            "error_needed": full_confidence_error(
                self._planning.regulator.settings.comfort_margin
            ),
            "next_fit_at": self.next_fit_at(now),
        }

    async def async_refresh(self, hass: HomeAssistant) -> dict[str, Any]:
        if self._running:
            return self.result or {}
        self._running = True
        try:
            setup = None
            while setup != self._setup():
                setup, now = self._setup(), time.time()
                rows = self._rows(now)
                result = await self._async_fitted_house(hass, rows)
            result["fitted_at"] = now
            self.result = result
            if result.get("status") == "ok":
                await self._planning.async_apply_fit(result)
            await self._async_fit_electricity(hass, rows, setup)
            self.update_confidence(now)
            return result
        finally:
            self._running = False

    def _setup(self) -> tuple[Any, ...]:
        sensors = self._planning.sensors
        return (
            sensors.supply,
            sensors.return_water,
            sensors.setpoint,
            sensors.tank,
            sensors.compressor,
            sensors.power,
            sensors.addon,
            self._planning.addon_detection,
        )

    async def _async_fitted_house(
        self, hass: HomeAssistant, rows: list[dict[str, Any]]
    ) -> dict[str, Any]:
        regulator = self._planning.regulator
        start = regulator.house.fitted
        curve = regulator.settings.curve
        zone = regulator.house.zone
        try:
            return await hass.async_add_executor_job(
                lambda: with_daily(identify(rows, curve, start=start), rows, zone)
            )
        except (ArithmeticError, ValueError, np.linalg.LinAlgError) as err:
            _LOGGER.warning("Could not fit the house to its history: %s", err)
            return {"status": "failed", "reason": str(err)}

    def _rows(self, now: float) -> list[dict[str, Any]]:
        recorded = self._recorded()
        return self._planning.sensors.water_rows(
            self._history.rows(
                now,
                RETENTION / 3600,
                recorded=recorded.energy,
                peaks=recorded.peak,
            )
        )

    async def async_refit_electricity(self, hass: HomeAssistant) -> None:
        if self._running:
            return
        self._running = True
        try:
            await self._async_fit_electricity(
                hass, self._rows(time.time()), self._setup()
            )
        finally:
            self._running = False

    async def _async_fit_electricity(
        self, hass: HomeAssistant, rows: list[dict[str, Any]], setup: tuple[Any, ...]
    ) -> None:
        while self._planning.sensors.power:
            if (current := self._setup()) != setup:
                rows, setup = self._rows(time.time()), current
            electricity = await self._async_fitted_electricity(hass, rows)
            if self._setup() == setup:
                if electricity is not None:
                    await self._planning.async_apply_electricity(electricity)
                return

    async def _async_fitted_electricity(
        self, hass: HomeAssistant, rows: list[dict[str, Any]]
    ) -> Electricity | None:
        regulator = self._planning.regulator
        water = regulator.house.parameters.water
        curve = regulator.curve
        rows = without_stops(rows, find_stops(rows, regulator.base_curve))
        addon = Addon(
            heaters=len(self._planning.sensors.addon),
            detect=self._planning.addon_detection,
            known=regulator.house.electricity,
        )
        try:
            return await hass.async_add_executor_job(
                lambda: fit_electricity(rows, water, curve, addon)
            )
        except (ArithmeticError, ValueError, np.linalg.LinAlgError) as err:
            _LOGGER.warning("Could not fit the heat pump's electricity: %s", err)
            return None

    def start(self, hass: HomeAssistant) -> CALLBACK_TYPE:
        async def refresh(_now: datetime) -> None:
            await self.async_refresh(hass)

        async def judge(_now: datetime) -> None:
            self.update_confidence()

        self._started = time.time()
        self.update_confidence()
        stops = [
            async_call_later(hass, FIRST_FIT_DELAY, refresh),
            async_track_time_interval(
                hass, refresh, FIT_INTERVAL, cancel_on_shutdown=True
            ),
            async_track_time_interval(
                hass, judge, CONFIDENCE_INTERVAL, cancel_on_shutdown=True
            ),
        ]

        def stop() -> None:
            for unsub in stops:
                unsub()

        return stop
