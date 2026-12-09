"""Websocket commands used by the Kompromiss panel and dashboard card.

Everything is for admins except kompromiss/overview, which the dashboard card
uses. It is read-only and sends only what Kompromiss's and Nord Pool's
entities already show every user: temperatures, the plan, prices and status.
"""

from __future__ import annotations

import time
from collections.abc import Callable
from dataclasses import asdict
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback

from .const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    DOMAIN,
    HEATING_SETPOINT_SENSOR,
    INDOOR_TEMPERATURE_SENSOR,
    MAXIMUM_INDOOR_TEMPERATURE,
    MINIMUM_INDOOR_TEMPERATURE,
    OUTPUT_ENTITY,
    REPORTED_TEMPERATURE_SENSOR,
    SUPPLY_TEMPERATURE_SENSOR,
    TARGET_TEMPERATURE,
    WEATHER_ENTITY,
)
from .controller import TemperatureController
from .history import LEADS, RETENTION, accuracy
from .indoor import entity_ids
from .models import PriceSource
from .repositories import EntityRepository, WeatherRepository
from .settings import current_settings, describe_settings, validate_settings
from .state import ControllerState
from .status import report, summary

_REGISTERED = "websocket_registered"
# The 3-hour forecast is the one the card shows against the measurement.
_CARD_LEAD = "3"
# How far back the card may ask to look.
_CARD_HISTORY_HOURS = 12


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    data = hass.data.setdefault(DOMAIN, {})
    if data.get(_REGISTERED):
        return
    for command in (
        _ws_entries,
        _ws_subscribe,
        _ws_overview,
        _ws_history,
        _ws_save_settings,
        _ws_temperature_sensors,
        _ws_save_sensors,
        _ws_clear_learned,
    ):
        websocket_api.async_register_command(hass, command)
    data[_REGISTERED] = True


def _controller(hass: HomeAssistant, entry_id: str) -> TemperatureController | None:
    controller = hass.data.get(DOMAIN, {}).get(entry_id)
    return controller if isinstance(controller, TemperatureController) else None


def _plan(state: ControllerState) -> list[dict[str, Any]]:
    """Merge the regulator's projections into one row per time step.

    The supply water is what the learned supply curve gives for the
    temperature sent, or the emitter's temperature when the heat pump idles.
    Heat is in percent of what holds the target at today's outdoor
    temperature.
    """
    series = {
        "indoor": state.projected_indoor_temperature,
        "emitter": state.projected_emitter_temperature,
        "heat": state.projected_heat,
        "supply": state.projected_supply_temperature,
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
        rows.append(row)
    return rows


def _offset(row: dict[str, Any]) -> float | None:
    """How much warmer the heat pump was told it is than it was."""
    if row["told"] is None or row["outdoor"] is None:
        return None
    return row["told"] - row["outdoor"]


def _first(values: list[dict[str, Any]] | None) -> float | None:
    return float(values[0]["temperature"]) if values else None


def learning(controller: TemperatureController) -> dict[str, Any]:
    """What the plan knows about the house, and how far it may act on it."""
    judged = controller.learning.trust
    return controller.planning.learning() | {
        "accuracy": judged["accuracy"],
        "swing": judged["swing"],
        # Trust from the plans' own forecasts, and from the fit's.
        "live_trust": judged.get("live_trust"),
        "fit_trust": judged.get("fit_trust"),
        # The most trust the last day's forecasts allow, None with too few:
        # it falls at once to what they earn and rises slowly towards it.
        "recent_cap": judged.get("recent_cap"),
        "recent_earned": judged.get("recent_earned"),
        # Target less the lowest allowed indoor temperature, in K, which the
        # forecasts' error is judged against.
        "comfort_margin": judged.get("comfort_margin"),
        "progress": controller.learning.progress(),
    }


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
            "heat": _first(state.projected_heat),
        },
        "plan": _plan(state),
        # How much the plan saves against one for comfort alone; None
        # without prices.
        "savings": state.plan_savings,
        "supply": {
            "entity_id": controller.planning.supply_temperature_entity_id,
            "status": str(controller.planning.supply_status()),
            "measured": controller.planning.supply.measured,
            "expected": controller.planning.supply.expected,
            "expected_real": controller.planning.supply.expected_real,
            # The supply temperature the heat pump reports it aims for.
            "setpoint_entity_id": controller.planning.heating_setpoint_entity_id,
            "setpoint": controller.planning.heating_setpoint,
        },
        # What is known about the house and how far the plan may act; see
        # learning.py.
        "learning": learning(controller),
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


def _price_source(source: PriceSource) -> dict[str, Any]:
    return {
        "id": source.id,
        "provider": str(source.provider),
        "name": source.name,
        "currency": source.currency,
    }


def _price(controller: TemperatureController) -> dict[str, Any]:
    """The chosen price source, and every one the user can choose."""
    source = controller.planning.price_source()
    return {
        "enabled": controller.planning.price_control_enabled,
        # None until the user chooses one.
        "source": _price_source(source) if source else None,
        "sources": [
            _price_source(choice) for choice in controller.planning.price_sources()
        ],
        # False when the last plan had no prices to follow.
        "followed": controller.planning.state.priced,
    }


@websocket_api.websocket_command({vol.Required("type"): "kompromiss/entries"})
@websocket_api.require_admin
@callback
def _ws_entries(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    connection.send_result(
        msg["id"],
        [
            {"entry_id": entry.entry_id, "title": entry.title}
            for entry in hass.config_entries.async_entries(DOMAIN)
            if _controller(hass, entry.entry_id)
        ],
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "kompromiss/subscribe", vol.Required("entry_id"): str}
)
@websocket_api.require_admin
@callback
def _ws_subscribe(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    controller = _controller(hass, msg["entry_id"])
    if entry is None or controller is None:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return

    _follow(
        connection,
        msg["id"],
        entry,
        controller,
        lambda: snapshot(entry, controller, hass.data[DOMAIN].get("panel_version")),
    )


def _follow(
    connection,
    msg_id: int,
    entry: ConfigEntry,
    controller: TemperatureController,
    build: Callable[[], dict[str, Any]],
) -> None:
    """Send what build returns now, and again whenever the plan or the options
    change, until the subscription ends."""

    @callback
    def forward(_state: ControllerState | None = None) -> None:
        connection.send_message(websocket_api.event_message(msg_id, build()))

    controller.async_subscribe_sensor(forward)
    remove_listener = entry.add_update_listener(
        lambda _hass, _entry: _async_forward(forward)
    )

    @callback
    def unsubscribe() -> None:
        controller.async_unsubscribe_sensor(forward)
        remove_listener()

    connection.subscriptions[msg_id] = unsubscribe
    connection.send_result(msg_id)
    forward()


def overview(
    entry: ConfigEntry,
    controller: TemperatureController,
    language: str | None,
    history_hours: float = 0,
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
            "heat": _first(state.projected_heat),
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
                "heat": row["heat"],
                "simulated_outdoor": row["simulated_outdoor"],
                # Positive when the heat pump is told it is warmer than it is.
                "offset": row["offset"],
                # Only when the plan followed a weather forecast.
                "outdoor": row["outdoor"],
            }
            for row in _plan(state)
        ],
        "prices": [
            {"start": point.start_time, "end": point.end_time, "price": point.price}
            for point in (state.electricity_price or [])
        ]
        if controller.planning.price_control_enabled
        else [],
        "currency": source.currency if source else None,
        # For the hours before now: the measured indoor temperature, the
        # forecast made three hours earlier and how far the temperature told
        # the heat pump was from the real one.
        "history": [
            {
                "start": row["start"],
                "end": row["end"],
                "indoor": row["indoor"],
                "predicted": row["predicted"][_CARD_LEAD],
                "offset": _offset(row),
            }
            for row in controller.history.rows(time.time(), history_hours)
        ]
        if history_hours > 0
        else [],
    }


@websocket_api.websocket_command(
    {
        vol.Required("type"): "kompromiss/overview",
        # The first loaded entry when left out; the card does not know the IDs.
        vol.Optional("entry_id"): str,
        # For the summary sentence; Home Assistant's language when left out.
        vol.Optional("language"): str,
        # Hours of history before now; none when left out.
        vol.Optional("history_hours", default=0): vol.All(
            vol.Coerce(float), vol.Range(min=0, max=_CARD_HISTORY_HOURS)
        ),
    }
)
@callback
def _ws_overview(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    loaded = [
        (entry, controller)
        for entry in hass.config_entries.async_entries(DOMAIN)
        if (controller := _controller(hass, entry.entry_id))
        and msg.get("entry_id", entry.entry_id) == entry.entry_id
    ]
    if not loaded:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return
    entry, controller = loaded[0]
    language = msg.get("language") or hass.config.language
    _follow(
        connection,
        msg["id"],
        entry,
        controller,
        lambda: overview(entry, controller, language, msg["history_hours"]),
    )


async def _async_forward(forward) -> None:
    forward()


def history(controller: TemperatureController, hours: float) -> dict[str, Any]:
    """What was measured, told the heat pump and forecast over the last hours."""
    rows = controller.history.rows(time.time(), hours)
    curve = controller.planning.regulator.base_curve
    for row in rows:
        # What the supply curve gives for what the heat pump was told, to
        # set the measured supply water against.
        told = row["told"]
        row["supply_expected"] = None if told is None else float(curve(told))
    return {"leads": list(LEADS), "rows": rows, "accuracy": accuracy(rows)}


@websocket_api.websocket_command(
    {
        vol.Required("type"): "kompromiss/history",
        vol.Required("entry_id"): str,
        vol.Optional("hours", default=24): vol.All(
            vol.Coerce(float), vol.Range(min=1, max=RETENTION / 3600)
        ),
    }
)
@websocket_api.require_admin
@callback
def _ws_history(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    controller = _controller(hass, msg["entry_id"])
    if controller is None:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return
    connection.send_result(msg["id"], history(controller, msg["hours"]))


@websocket_api.websocket_command(
    {
        vol.Required("type"): "kompromiss/save_settings",
        vol.Required("entry_id"): str,
        vol.Required("settings"): dict,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_save_settings(
    hass: HomeAssistant, connection, msg: dict[str, Any]
) -> None:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    if entry is None or entry.domain != DOMAIN:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry not found")
        return

    try:
        options = validate_settings(msg["settings"], dict(entry.options))
        entities = EntityRepository(hass)
        temperatures = {sensor.entity_id for sensor in entities.temperature_sensors()}
        for key in (
            SUPPLY_TEMPERATURE_SENSOR,
            HEATING_SETPOINT_SENSOR,
            REPORTED_TEMPERATURE_SENSOR,
        ):
            chosen = msg["settings"].get(key)
            if chosen and chosen not in temperatures:
                raise vol.Invalid("not_a_sensor", path=[key])
        output = msg["settings"].get(OUTPUT_ENTITY)
        if output and not entities.exists(output):
            raise vol.Invalid("no_such_entity", path=[OUTPUT_ENTITY])
        weather = msg["settings"].get(WEATHER_ENTITY)
        if weather:
            if not entities.exists(weather):
                raise vol.Invalid("no_such_entity", path=[WEATHER_ENTITY])
            if not WeatherRepository(hass).has_hourly_forecast(weather):
                raise vol.Invalid("no_hourly_forecast", path=[WEATHER_ENTITY])
    except vol.Invalid as err:
        # Validation failures are an expected answer, so they are a result the
        # panel can attach to the offending field rather than a command error.
        connection.send_result(
            msg["id"],
            {
                "saved": False,
                "field": str(err.path[0]) if err.path else None,
                "error": err.error_message,
            },
        )
        return

    hass.config_entries.async_update_entry(entry, options=options)
    connection.send_result(
        msg["id"], {"saved": True, "settings": current_settings(options)}
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "kompromiss/temperature_sensors"}
)
@websocket_api.require_admin
@callback
def _ws_temperature_sensors(
    hass: HomeAssistant, connection, msg: dict[str, Any]
) -> None:
    connection.send_result(
        msg["id"],
        [asdict(sensor) for sensor in EntityRepository(hass).temperature_sensors()],
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "kompromiss/save_sensors",
        vol.Required("entry_id"): str,
        vol.Required("outdoor"): str,
        # One or more sensors; the plan follows their median.
        vol.Required("indoor"): vol.Any([str], str),
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_save_sensors(
    hass: HomeAssistant, connection, msg: dict[str, Any]
) -> None:
    entry = hass.config_entries.async_get_entry(msg["entry_id"])
    controller = _controller(hass, msg["entry_id"])
    if entry is None or controller is None:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return

    outdoor = msg["outdoor"]
    indoor = entity_ids(msg["indoor"])
    if error := _sensors_error(hass, outdoor, indoor):
        field, message = error
        connection.send_result(
            msg["id"], {"saved": False, "field": field, "error": message}
        )
        return

    hass.config_entries.async_update_entry(
        entry,
        data={
            **entry.data,
            ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: outdoor,
            INDOOR_TEMPERATURE_SENSOR: indoor,
        },
    )
    await controller.async_set_sensors(outdoor, indoor)
    connection.send_result(msg["id"], {"saved": True})


@websocket_api.websocket_command(
    {
        vol.Required("type"): "kompromiss/clear_learned",
        vol.Required("entry_id"): str,
    }
)
@websocket_api.require_admin
@websocket_api.async_response
async def _ws_clear_learned(
    hass: HomeAssistant, connection, msg: dict[str, Any]
) -> None:
    controller = _controller(hass, msg["entry_id"])
    if controller is None:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return

    await controller.async_clear_learned()
    connection.send_result(msg["id"])


def _sensors_error(
    hass: HomeAssistant, outdoor: str, indoor: list[str]
) -> tuple[str, str] | None:
    """The field and error that stop these sensors being saved, if any."""
    if not indoor:
        return "indoor", "sensor_required"
    available = {
        sensor.entity_id for sensor in EntityRepository(hass).temperature_sensors()
    }
    if outdoor not in available:
        return "outdoor", "not_a_sensor"
    if any(entity_id not in available for entity_id in indoor):
        return "indoor", "not_a_sensor"
    if outdoor in indoor:
        return "indoor", "same_sensor"
    return None
