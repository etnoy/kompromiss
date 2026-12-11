from __future__ import annotations

import time
from collections.abc import Callable
from dataclasses import asdict
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback

from ..const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    ADDON_HEATERS,
    COMPRESSOR_SENSOR,
    DOMAIN,
    HEATING_SETPOINT_SENSOR,
    HOT_WATER_TANK_SENSOR,
    INDOOR_TEMPERATURE_SENSOR,
    MAXIMUM_INDOOR_TEMPERATURE,
    MINIMUM_INDOOR_TEMPERATURE,
    OUTPUT_ENTITY,
    OUTPUT_SWITCH,
    POWER_SENSORS,
    REPORTED_TEMPERATURE_SENSOR,
    RETURN_TEMPERATURE_SENSOR,
    SUPPLY_TEMPERATURE_SENSOR,
    TARGET_TEMPERATURE,
    WEATHER_ENTITY,
)
from ..controller import TemperatureController
from ..history import LEADS, RETENTION, accuracy, measured_savings
from ..issues import listed
from ..models import ControllerState, PriceSource
from ..regulator.efficiency import expected_power
from ..repositories import EntityRepository, WeatherRepository
from ..services.indoor import entity_ids
from ..services.planning import power_sensor_ids
from ..status import problems, report, summary
from .settings import current_settings, describe_settings, validate_settings

_REGISTERED = "websocket_registered"
_CARD_LEAD = "3"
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
        _ws_power_sensors,
        _ws_addon_heaters,
        _ws_compressor_sensors,
        _ws_save_sensors,
        _ws_clear_learned,
    ):
        websocket_api.async_register_command(hass, command)
    data[_REGISTERED] = True


def _controller(hass: HomeAssistant, entry_id: str) -> TemperatureController | None:
    controller = hass.data.get(DOMAIN, {}).get(entry_id)
    return controller if isinstance(controller, TemperatureController) else None


def _plan(state: ControllerState) -> list[dict[str, Any]]:
    series = {
        "indoor": state.projected_indoor_temperature,
        "emitter": state.projected_emitter_temperature,
        "heat": state.projected_heat,
        "supply": state.projected_supply_temperature,
        "simulated_outdoor": state.simulated_outdoor_temperatures,
        "offset": state.outdoor_temperature_offsets,
        "outdoor": state.projected_outdoor_temperature,
        "power": state.projected_power,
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
    if row["told"] is None or row["outdoor"] is None:
        return None
    return row["told"] - row["outdoor"]


def _first(values: list[dict[str, Any]] | None) -> float | None:
    return float(values[0]["temperature"]) if values else None


def learning(controller: TemperatureController) -> dict[str, Any]:
    judged = controller.learning.confidence
    return controller.planning.learning() | {
        "accuracy": judged["accuracy"],
        "swing": judged["swing"],
        "live_confidence": judged.get("live_confidence"),
        "fit_confidence": judged.get("fit_confidence"),
        "recent_cap": judged.get("recent_cap"),
        "recent_earned": judged.get("recent_earned"),
        "comfort_margin": judged.get("comfort_margin"),
        "progress": controller.learning.progress(),
    }


def snapshot(
    entry: ConfigEntry,
    controller: TemperatureController,
    panel_version: str | None = None,
) -> dict[str, Any]:
    state = controller.planning.state
    return {
        "panel_version": panel_version,
        "entry_id": entry.entry_id,
        "title": entry.title,
        "enabled": controller.planning.enabled,
        "solved_at": controller.planning.solved_at,
        "next_plan_at": controller.next_plan_at,
        "computation_ms": state.computation_time,
        "problems": listed(problems(controller, time.time())),
        "sensors": {
            "outdoor": controller.planning.outdoor_temperature_entity_ids,
            "indoor": controller.planning.indoor_temperature_entity_ids,
        },
        "outdoor_sensors": controller.planning.outdoor_sensors(),
        "indoor_sensors": controller.planning.indoor_sensors(),
        "now": {
            "indoor": state.indoor_temperature,
            "outdoor": state.actual_outdoor_temperature,
            "simulated_outdoor": _first(state.simulated_outdoor_temperatures),
            "offset": _first(state.outdoor_temperature_offsets),
            "heat": _first(state.projected_heat),
        },
        "plan": _plan(state),
        "measured_savings": measured_savings(controller.metered(time.time())),
        "energy": state.plan_energy,
        "power": {
            "entity_ids": list(controller.planning.power_entity_ids),
            "watts": controller.planning.power,
            "scales": controller.planning.power_scales,
        },
        "addon": {
            "entity_ids": list(controller.planning.addon_entity_ids),
            "heaters": controller.planning.addon_heaters(),
            "stages": controller.planning.addon_stages,
        },
        "compressor": controller.planning.compressor(),
        "tank": {
            "entity_id": controller.planning.tank_entity_id,
            "temperature": controller.planning.tank_temperature,
            "heating": controller.planning.tank_heating(),
        },
        "supply": {
            "entity_id": controller.planning.supply_temperature_entity_id,
            "return_entity_id": controller.planning.return_temperature_entity_id,
            "return": controller.planning.return_temperature,
            "input": controller.planning.water_input,
            "status": str(controller.planning.supply_status()),
            "measured": controller.planning.supply.measured,
            "expected": controller.planning.supply.expected,
            "expected_real": controller.planning.supply.expected_real,
            "setpoint_entity_id": controller.planning.heating_setpoint_entity_id,
            "setpoint": controller.planning.heating_setpoint,
        },
        "learning": learning(controller),
        "readiness": controller.readiness(),
        "prices": [
            {"start": point.start_time, "end": point.end_time, "price": point.price}
            for point in (state.electricity_price or [])
        ],
        "price": _price(controller),
        "weather": controller.planning.weather.status()
        | {"now": controller.planning.weather.at(time.time())},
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
    source = controller.planning.price_source()
    return {
        "enabled": controller.planning.price_control_enabled,
        "source": _price_source(source) if source else None,
        "sources": [
            _price_source(choice) for choice in controller.planning.price_sources()
        ],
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
                "offset": row["offset"],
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
        vol.Optional("entry_id"): str,
        vol.Optional("language"): str,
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
    rows = controller.history.rows(time.time(), hours)
    regulator = controller.planning.regulator
    curve = regulator.base_curve
    water = regulator.parameters.water
    for row, used in zip(rows, controller.planning.water_rows(rows), strict=True):
        told = row["told"]
        row["supply_expected"] = None if told is None else float(curve(told))
        row["power_expected"] = expected_power(
            regulator.electricity, used, water, regulator.curve
        )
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
            RETURN_TEMPERATURE_SENSOR,
            HOT_WATER_TANK_SENSOR,
            HEATING_SETPOINT_SENSOR,
            REPORTED_TEMPERATURE_SENSOR,
        ):
            chosen = msg["settings"].get(key)
            if chosen and chosen not in temperatures:
                raise vol.Invalid("not_a_sensor", path=[key])
        if POWER_SENSORS in msg["settings"]:
            meters = {sensor.entity_id for sensor in entities.power_sensors()}
            chosen = power_sensor_ids(options[POWER_SENSORS])
            if any(entity_id not in meters for entity_id in chosen):
                raise vol.Invalid("not_a_power_sensor", path=[POWER_SENSORS])
        if ADDON_HEATERS in msg["settings"]:
            switches = {heater.entity_id for heater in entities.on_off_entities()}
            chosen = power_sensor_ids(options[ADDON_HEATERS])
            if any(entity_id not in switches for entity_id in chosen):
                raise vol.Invalid("not_an_on_off_entity", path=[ADDON_HEATERS])
        chosen = msg["settings"].get(COMPRESSOR_SENSOR)
        if chosen:
            compressors = {found.entity_id for found in entities.compressor_sensors()}
            if chosen not in compressors:
                raise vol.Invalid("not_a_compressor_sensor", path=[COMPRESSOR_SENSOR])
        for key in (OUTPUT_ENTITY, OUTPUT_SWITCH):
            chosen = msg["settings"].get(key)
            if chosen and not entities.exists(chosen):
                raise vol.Invalid("no_such_entity", path=[key])
        weather = msg["settings"].get(WEATHER_ENTITY)
        if weather:
            if not entities.exists(weather):
                raise vol.Invalid("no_such_entity", path=[WEATHER_ENTITY])
            if not WeatherRepository(hass).has_hourly_forecast(weather):
                raise vol.Invalid("no_hourly_forecast", path=[WEATHER_ENTITY])
    except vol.Invalid as err:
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


@websocket_api.websocket_command({vol.Required("type"): "kompromiss/power_sensors"})
@websocket_api.require_admin
@callback
def _ws_power_sensors(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    connection.send_result(
        msg["id"],
        [asdict(sensor) for sensor in EntityRepository(hass).power_sensors()],
    )


@websocket_api.websocket_command({vol.Required("type"): "kompromiss/addon_heaters"})
@websocket_api.require_admin
@callback
def _ws_addon_heaters(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    connection.send_result(
        msg["id"],
        [asdict(heater) for heater in EntityRepository(hass).on_off_entities()],
    )


@websocket_api.websocket_command(
    {vol.Required("type"): "kompromiss/compressor_sensors"}
)
@websocket_api.require_admin
@callback
def _ws_compressor_sensors(
    hass: HomeAssistant, connection, msg: dict[str, Any]
) -> None:
    connection.send_result(
        msg["id"],
        [asdict(found) for found in EntityRepository(hass).compressor_sensors()],
    )


@websocket_api.websocket_command(
    {
        vol.Required("type"): "kompromiss/save_sensors",
        vol.Required("entry_id"): str,
        vol.Required("outdoor"): vol.Any([str], str),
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

    outdoor = entity_ids(msg["outdoor"])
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
    hass: HomeAssistant, outdoor: list[str], indoor: list[str]
) -> tuple[str, str] | None:
    if not outdoor:
        return "outdoor", "sensor_required"
    if not indoor:
        return "indoor", "sensor_required"
    available = {
        sensor.entity_id for sensor in EntityRepository(hass).temperature_sensors()
    }
    if any(entity_id not in available for entity_id in outdoor):
        return "outdoor", "not_a_sensor"
    if any(entity_id not in available for entity_id in indoor):
        return "indoor", "not_a_sensor"
    if set(outdoor) & set(indoor):
        return "indoor", "same_sensor"
    return None
