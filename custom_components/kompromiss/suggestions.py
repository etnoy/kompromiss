"""Suggest thermal settings fitted to the house's own history.

The fit in regulator/fit.py runs off the event loop once an hour, and fresh
for the diagnostics. Its result goes to the panel and the diagnostics file;
the settings themselves are left for the user to change.
"""

from __future__ import annotations

import logging
import time
from datetime import datetime, timedelta
from typing import Any, Final

from homeassistant.core import CALLBACK_TYPE, HomeAssistant
from homeassistant.helpers.event import async_call_later, async_track_time_interval

from . import const
from .history import RETENTION, PlanHistory
from .regulator.fit import FitParameters, fit
from .settings import SETTINGS, current_settings

_LOGGER: Final = logging.getLogger(__name__)

# The history changes by four quarters an hour, so fitting more often says
# nothing new.
FIT_INTERVAL: Final = timedelta(hours=1)
# The first fit waits until Home Assistant has settled after a start.
FIRST_FIT_DELAY: Final = 300.0

_RANGES: Final = {setting.key: setting for setting in SETTINGS}


def fit_parameters(options: dict[str, Any]) -> FitParameters:
    """The settings the fit replays with, from the config entry options."""
    settings = current_settings(options)
    return FitParameters(
        target_temperature=float(settings[const.TARGET_TEMPERATURE]),
        heater_thermal_power=float(settings[const.HEATER_THERMAL_POWER]),
        thermal_resistance=float(settings[const.THERMAL_RESISTANCE]),
        thermal_capacitance=float(settings[const.THERMAL_CAPACITANCE]),
        floor_heating=bool(settings[const.FLOOR_HEATING]),
        floor_thermal_resistance=float(settings[const.FLOOR_THERMAL_RESISTANCE]),
        floor_thermal_capacitance=float(settings[const.FLOOR_THERMAL_CAPACITANCE]),
    )


def _outside_range(suggested: dict[str, float] | None) -> list[str]:
    """Suggested values the settings do not accept."""
    outside = []
    for key, value in (suggested or {}).items():
        setting = _RANGES[key]
        if (setting.minimum is not None and value < setting.minimum) or (
            setting.maximum is not None and value > setting.maximum
        ):
            outside.append(key)
    return outside


class SettingsSuggestions:
    """Fits the thermal settings to the history now and then."""

    def __init__(self, history: PlanHistory) -> None:
        self._history = history
        self._options: dict[str, Any] = {}
        # The last fit, or None before the first.
        self.result: dict[str, Any] | None = None

    def set_options(self, options: dict[str, Any]) -> None:
        """Fit against these settings from now on."""
        self._options = dict(options)

    async def async_refresh(self, hass: HomeAssistant) -> dict[str, Any]:
        """Fit to the history now and keep the result."""
        now = time.time()
        rows = self._history.rows(now, RETENTION / 3600)
        try:
            result = await hass.async_add_executor_job(
                fit, rows, fit_parameters(self._options)
            )
        except (ArithmeticError, ValueError) as err:
            _LOGGER.warning("Could not fit the thermal settings: %s", err)
            result = {"status": "failed", "reason": str(err)}
        result["outside_settings_range"] = _outside_range(result.get("suggested"))
        result["fitted_at"] = now
        self.result = result
        return result

    def start(self, hass: HomeAssistant) -> CALLBACK_TYPE:
        """Fit shortly after a start and then every hour. Returns the stop."""

        async def refresh(_now: datetime) -> None:
            await self.async_refresh(hass)

        stops = [
            async_call_later(hass, FIRST_FIT_DELAY, refresh),
            async_track_time_interval(
                hass, refresh, FIT_INTERVAL, cancel_on_shutdown=True
            ),
        ]

        def stop() -> None:
            for unsub in stops:
                unsub()

        return stop
