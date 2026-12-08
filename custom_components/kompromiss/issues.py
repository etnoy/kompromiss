"""Which faults to show in Home Assistant's Repairs, and when.

The status sensor shows a fault the moment it is found. Repairs is a badge in
the sidebar that stays until the fault is gone, so a fault has to last before
it gets there: a device that restarts or a price provider that is down for a
few minutes fixes itself. The checks for the heat pump's reading and its
supply water already wait before they report anything, so they go straight
through.

This module has no Home Assistant in it. repositories/issues.py writes the
result to Home Assistant's issue registry.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass, field
from enum import StrEnum
from typing import Final

from .status import Report


class Severity(StrEnum):
    """Matches Home Assistant's IssueSeverity values."""

    ERROR = "error"
    WARNING = "warning"


@dataclass(frozen=True)
class Rule:
    severity: Severity
    # Seconds the fault has to last before it is shown.
    delay: float


RULES: Final[dict[str, Rule]] = {
    "output_unavailable": Rule(Severity.ERROR, 10 * 60),
    "output_failed": Rule(Severity.ERROR, 10 * 60),
    "reported_differs": Rule(Severity.ERROR, 0),
    "not_following": Rule(Severity.ERROR, 0),
    "sensor_missing": Rule(Severity.ERROR, 10 * 60),
    # Battery sensors often drop out for a few minutes.
    "indoor_sensor_silent": Rule(Severity.WARNING, 30 * 60),
    # Price outages at Nord Pool or Tibber are usually short.
    "prices_failed": Rule(Severity.WARNING, 2 * 60 * 60),
    "plan_failed": Rule(Severity.ERROR, 30 * 60),
}

# The status reason behind each issue, so the two cannot drift apart.
_REASONS: Final[dict[str, str]] = {
    "error_output_unavailable": "output_unavailable",
    "error_output_failed": "output_failed",
    "error_reported_differs": "reported_differs",
    "error_not_following": "not_following",
    "error_outdoor_sensor": "sensor_missing",
    "error_indoor_sensor": "sensor_missing",
    "error_indoor_sensors": "sensor_missing",
    # Only status.problems reports this, like error_prices.
    "error_indoor_silent": "indoor_sensor_silent",
    # Only status.problems reports this; the status itself just adds a note.
    "error_prices": "prices_failed",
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
    """The issue keys behind these status reports, with their placeholders."""
    found: dict[str, dict[str, str]] = {}
    for problem in problems:
        key = _REASONS.get(problem.reason)
        if key is None:
            continue
        placeholders = _placeholders(key, problem)
        if key in found and "entity" in placeholders:
            # Both the outdoor and indoor sensors can be missing.
            placeholders["entity"] = f"{found[key]['entity']}, {placeholders['entity']}"
        found[key] = placeholders
    return found


def _placeholders(key: str, problem: Report) -> dict[str, str]:
    values = problem.values
    if key == "reported_differs":
        return {
            "value": _temperature(values.get("value")),
            "expected": _temperature(values.get("expected")),
        }
    placeholders = {}
    if "entity" in values:
        placeholders["entity"] = str(values["entity"] or "?")
    if key in ("output_failed", "plan_failed"):
        placeholders["error"] = problem.detail or "?"
    return placeholders


def _temperature(value: float | str | None) -> str:
    if value is None:
        return "?"
    if isinstance(value, str):
        return value
    return f"{value:.1f}"


class IssueTracker:
    """Remembers when each fault was first seen and says which to show."""

    def __init__(self) -> None:
        self._since: dict[str, float] = {}

    def update(self, current: dict[str, dict[str, str]], now: float) -> list[Issue]:
        """The issues that should exist now, given the faults found now.

        A fault that is gone forgets its time, so when it comes back it has to
        last the full delay again.
        """
        self._since = {key: self._since.get(key, now) for key in current}
        return [
            Issue(key, RULES[key].severity, placeholders)
            for key, placeholders in current.items()
            if now - self._since[key] >= RULES[key].delay
        ]
