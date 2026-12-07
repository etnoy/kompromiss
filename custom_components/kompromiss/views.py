"""What the panel and the dashboard card show.

These build the messages the websocket commands send, from the controller:
the plan and its checks from the planning service, and what was sent and
when the next plan is due from the controller itself.
"""

from __future__ import annotations

import time
from typing import Any

from homeassistant.config_entries import ConfigEntry

from .const import (
    MAXIMUM_INDOOR_TEMPERATURE,
    MINIMUM_INDOOR_TEMPERATURE,
    TARGET_TEMPERATURE,
)
from .controller import TemperatureController
from .settings import current_settings, describe_settings
from .state import ControllerState
from .status import report, summary
from .supply import heat_curve


def _plan(state: ControllerState, curve: tuple[float, float]) -> list[dict[str, Any]]:
    """Merge the regulator's projections into one row per time step.

    The supply water is what the heat curve gives for the temperature sent.
    """
    series = {
        "indoor": state.projected_indoor_temperature,
        "floor": state.projected_floor_temperature,
        "power": state.projected_thermal_power,
        "simulated_outdoor": state.simulated_outdoor_temperatures,
        "offset": state.outdoor_temperature_offsets,
        # Only when the plan followed a weather forecast.
        "outdoor": state.projected_outdoor_temperature,
    }
    steps = series["indoor"] or []
    rows = []
    for index, step in enumerate(steps):
        row: dict[str, Any] = {"start": step["start_time"], "end": step["end_time"]}
        for name, values in series.items():
            value = (
                values[index]["temperature"] if values and index < len(values) else None
            )
            row[name] = None if value is None else float(value)
        sent = row["simulated_outdoor"]
        row["supply"] = None if sent is None else heat_curve(*curve, sent)
        rows.append(row)
    return rows


def _first(values: list[dict[str, Any]] | None) -> float | None:
    return float(values[0]["temperature"]) if values else None


def snapshot(
    entry: ConfigEntry,
    controller: TemperatureController,
    panel_version: str | None = None,
) -> dict[str, Any]:
    """Return everything the panel shows for one config entry."""
    state = controller.planning.state
    return {
        # Hash of the panel bundle Home Assistant serves now.
        "panel_version": panel_version,
        "entry_id": entry.entry_id,
        "title": entry.title,
        # Off while paused with the Enabled switch.
        "enabled": controller.planning.enabled,
        "solved_at": controller.planning.solved_at,
        "next_plan_at": controller.next_plan_at,
        "computation_ms": state.computation_time,
        "sensors": {
            "outdoor": controller.planning.outdoor_temperature_entity_id,
            # The plan follows the median of these.
            "indoor": controller.planning.indoor_temperature_entity_ids,
        },
        "indoor_sensors": controller.planning.indoor_sensors(),
        "now": {
            "indoor": state.indoor_temperature,
            "outdoor": state.actual_outdoor_temperature,
            "simulated_outdoor": _first(state.simulated_outdoor_temperatures),
            "offset": _first(state.outdoor_temperature_offsets),
            "power": _first(state.projected_thermal_power),
        },
        "plan": _plan(state, controller.planning.supply.curve),
        "supply": {
            "entity_id": controller.planning.supply_temperature_entity_id,
            "status": str(controller.planning.supply_status()),
            "measured": controller.planning.supply.measured,
            "expected": controller.planning.supply.expected,
            "expected_real": controller.planning.supply.expected_real,
        },
        "model": {
            "unexplained_heat": state.unexplained_heat,
            "residual": state.prediction_residual,
            "learning": state.model_learning,
        },
        "readiness": controller.readiness(),
        "prices": [
            {"start": point.start_time, "end": point.end_time, "price": point.price}
            for point in (state.electricity_price or [])
        ],
        "price": _price(controller),
        "weather": controller.planning.weather.status(),
        "reported": {
            "entity_id": controller.planning.reported.entity_id,
            "status": str(controller.planning.reported.status(time.time())),
            "value": controller.planning.reported.value,
            "expected": controller.planning.reported.expected,
        },
        "output": {
            "entity_id": controller.output.entity_id,
            "value": controller.output.sent,
            "source": controller.output.source,
            "error": controller.output.error,
        },
        "settings": current_settings(dict(entry.options)),
        "definitions": describe_settings(),
    }


def _price(controller: TemperatureController) -> dict[str, Any]:
    """Where prices come from: Nord Pool's own area and currency."""
    source = controller.planning.price_source()
    return {
        "enabled": controller.planning.price_control_enabled,
        "area": source.area if source else None,
        "currency": source.currency if source else None,
        "areas": controller.planning.price_areas(),
    }


def overview(
    entry: ConfigEntry, controller: TemperatureController, language: str | None
) -> dict[str, Any]:
    """What the dashboard card shows. Every user may read this, so it leaves
    out the settings, entity IDs and error details the panel gets."""
    state = controller.planning.state
    status = report(controller)
    settings = current_settings(dict(entry.options))
    source = controller.planning.price_source()
    return {
        "title": entry.title,
        "status": str(status.status),
        "reason": status.reason,
        "summary": summary(status, language),
        "enabled": controller.planning.enabled,
        "solved_at": controller.planning.solved_at,
        "next_plan_at": controller.next_plan_at,
        "now": {
            "indoor": state.indoor_temperature,
            "outdoor": state.actual_outdoor_temperature,
            "simulated_outdoor": _first(state.simulated_outdoor_temperatures),
            "power": _first(state.projected_thermal_power),
        },
        "comfort": {
            "target": settings[TARGET_TEMPERATURE],
            "minimum": settings[MINIMUM_INDOOR_TEMPERATURE],
            "maximum": settings[MAXIMUM_INDOOR_TEMPERATURE],
        },
        "plan": [
            {
                "start": row["start"],
                "end": row["end"],
                "indoor": row["indoor"],
                "power": row["power"],
                "simulated_outdoor": row["simulated_outdoor"],
                # Only when the plan followed a weather forecast.
                "outdoor": row["outdoor"],
            }
            for row in _plan(state, controller.planning.supply.curve)
        ],
        "prices": [
            {"start": point.start_time, "end": point.end_time, "price": point.price}
            for point in (state.electricity_price or [])
        ]
        if controller.planning.price_control_enabled
        else [],
        "currency": source.currency if source else None,
    }
