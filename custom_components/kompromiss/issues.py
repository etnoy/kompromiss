from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass, field
from enum import StrEnum
from typing import Final

from .status import Report


class Severity(StrEnum):
    ERROR = "error"
    WARNING = "warning"


@dataclass(frozen=True)
class Rule:
    severity: Severity
    delay: float


RULES: Final[dict[str, Rule]] = {
    "output_unavailable": Rule(Severity.ERROR, 10 * 60),
    "output_failed": Rule(Severity.ERROR, 10 * 60),
    "output_stuck": Rule(Severity.ERROR, 0),
    "relay_stuck": Rule(Severity.ERROR, 0),
    "reported_differs": Rule(Severity.ERROR, 0),
    "not_following": Rule(Severity.ERROR, 0),
    "heating_stopped": Rule(Severity.WARNING, 0),
    "sensor_missing": Rule(Severity.ERROR, 10 * 60),
    "outdoor_sensor_silent": Rule(Severity.WARNING, 30 * 60),
    "indoor_sensor_silent": Rule(Severity.WARNING, 30 * 60),
    "power_frozen": Rule(Severity.WARNING, 0),
    "power_missing": Rule(Severity.WARNING, 0),
    "compressor_stuck_off": Rule(Severity.WARNING, 0),
    "compressor_stuck_on": Rule(Severity.WARNING, 0),
    "sensor_stuck": Rule(Severity.WARNING, 0),
    "outdoor_sensor_frozen": Rule(Severity.WARNING, 0),
    "indoor_sensor_frozen": Rule(Severity.WARNING, 0),
    "prices_failed": Rule(Severity.WARNING, 30 * 60),
    "weather_failed": Rule(Severity.WARNING, 2 * 60 * 60),
    "weather_stale": Rule(Severity.WARNING, 0),
    "plan_failed": Rule(Severity.ERROR, 30 * 60),
}

_REASONS: Final[dict[str, str]] = {
    "error_output_unavailable": "output_unavailable",
    "error_output_failed": "output_failed",
    "error_output_stuck": "output_stuck",
    "error_relay_stuck": "relay_stuck",
    "error_reported_differs": "reported_differs",
    "error_not_following": "not_following",
    "error_heating_stopped": "heating_stopped",
    "error_outdoor_sensor": "sensor_missing",
    "error_outdoor_sensors": "sensor_missing",
    "error_indoor_sensor": "sensor_missing",
    "error_indoor_sensors": "sensor_missing",
    "error_outdoor_silent": "outdoor_sensor_silent",
    "error_indoor_silent": "indoor_sensor_silent",
    "error_power_frozen": "power_frozen",
    "error_power_missing": "power_missing",
    "error_compressor_stuck_off": "compressor_stuck_off",
    "error_compressor_stuck_on": "compressor_stuck_on",
    "error_sensor_stuck": "sensor_stuck",
    "error_outdoor_frozen": "outdoor_sensor_frozen",
    "error_indoor_frozen": "indoor_sensor_frozen",
    "error_prices": "prices_failed",
    "error_weather": "weather_failed",
    "error_weather_stale": "weather_stale",
    "error_plan": "plan_failed",
}


@dataclass(frozen=True)
class Issue:
    key: str
    severity: Severity
    placeholders: dict[str, str] = field(default_factory=dict)

    @property
    def translation_key(self) -> str:
        return self.key


def active(problems: Iterable[Report]) -> dict[str, dict[str, str]]:
    found: dict[str, dict[str, str]] = {}
    for problem in problems:
        key = _REASONS.get(problem.reason)
        if key is None:
            continue
        placeholders = _placeholders(key, problem)
        if key in found and "entity" in placeholders:
            placeholders["entity"] = f"{found[key]['entity']}, {placeholders['entity']}"
        found[key] = placeholders
    return found


def listed(problems: Iterable[Report]) -> list[dict[str, object]]:
    return [
        {"key": key, "severity": str(RULES[key].severity), "values": values}
        for key, values in active(problems).items()
    ]


def _placeholders(key: str, problem: Report) -> dict[str, str]:
    values = problem.values
    placeholders = {}
    if "entity" in values:
        placeholders["entity"] = str(values["entity"] or "?")
    if key in ("reported_differs", "output_stuck"):
        placeholders["value"] = _temperature(values.get("value"))
        placeholders["expected"] = _temperature(values.get("expected"))
    if key == "heating_stopped":
        placeholders["value"] = _temperature(values.get("value"))
    if key == "power_frozen":
        watts = values.get("watts")
        placeholders["watts"] = f"{watts:.0f}" if isinstance(watts, float) else "?"
    if key in ("output_failed", "plan_failed", "prices_failed", "weather_failed"):
        placeholders["error"] = problem.detail or "?"
    return placeholders


def _temperature(value: float | str | None) -> str:
    if value is None:
        return "?"
    if isinstance(value, str):
        return value
    return f"{value:.1f}"


class IssueTracker:
    def __init__(self) -> None:
        self._since: dict[str, float] = {}

    def update(self, current: dict[str, dict[str, str]], now: float) -> list[Issue]:
        self._since = {key: self._since.get(key, now) for key in current}
        return [
            Issue(key, RULES[key].severity, placeholders)
            for key, placeholders in current.items()
            if now - self._since[key] >= RULES[key].delay
        ]
