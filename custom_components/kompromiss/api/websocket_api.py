from __future__ import annotations

import time
from collections.abc import Callable
from dataclasses import asdict
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback
from homeassistant.util import dt as dt_util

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
    SENSOR_NAMES,
    SUPPLY_TEMPERATURE_SENSOR,
    TARGET_TEMPERATURE,
    WEATHER_ENTITY,
)
from ..controller import TemperatureController
from ..history import LEADS, RETENTION, accuracy, measured_savings
from ..issues import listed
from ..models import Plan, PriceSource
from ..regulator.efficiency import expected_power
from ..repositories import EntityRepository, WeatherRepository
from ..services.indoor import entity_ids, sensor_names
from ..services.sensors import power_sensor_ids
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
        _ws_spend,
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


def _plan(plan: Plan | None) -> list[dict[str, Any]]:
    if plan is None:
        return []
    series = {
        "indoor": plan.indoor,
        "emitter": plan.emitter,
        "heat": plan.heat,
        "supply": plan.supply,
        "simulated_outdoor": plan.sent,
        "offset": plan.offset,
        "outdoor": plan.outdoor,
        "power": plan.power,
    }
    rows = []
    for index, period in enumerate(plan.periods(plan.indoor) or []):
        row: dict[str, Any] = {"start": period["start_time"], "end": period["end_time"]}
        for name, values in series.items():
            row[name] = values[index] if values and index < len(values) else None
        rows.append(row)
    return rows


def _offset(row: dict[str, Any]) -> float | None:
    if row["told"] is None or row["outdoor"] is None:
        return None
    return row["told"] - row["outdoor"]


def _first(plan: Plan | None, name: str) -> float | None:
    values = getattr(plan, name) if plan else None
    return values[0] if values else None


def _compressor(controller: TemperatureController) -> dict[str, Any] | None:
    found = controller.planning.instruments.compressor()
    if found is None:
        return None
    share = controller.planning.regulator.house.compressor.share_of(found["reading"])
    return found | {"share": share}


def learning(controller: TemperatureController) -> dict[str, Any]:
    judged = controller.learning.confidence
    return controller.planning.regulator.learning() | {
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
    planning = controller.planning
    plan = planning.plan
    sensors = planning.sensors
    instruments = planning.instruments
    now = time.time()
    return {
        "panel_version": panel_version,
        "entry_id": entry.entry_id,
        "title": entry.title,
        "enabled": controller.planning.enabled,
        "solved_at": controller.planning.solved_at,
        "next_plan_at": controller.next_plan_at,
        "computation_ms": plan.computation_ms if plan else None,
        "problems": listed(problems(controller, time.time())),
        "sensors": {
            "outdoor": list(sensors.outdoor),
            "indoor": list(sensors.indoor),
            "names": dict(sensors.names),
        },
        "outdoor_sensors": planning.thermometers.outdoor_sensors(),
        "indoor_sensors": planning.thermometers.indoor_sensors(),
        "now": {
            "indoor": planning.readings.indoor,
            "outdoor": planning.readings.outdoor,
            "simulated_outdoor": _first(plan, "sent"),
            "offset": _first(plan, "offset"),
            "heat": _first(plan, "heat"),
        },
        "plan": _plan(plan),
        "measured_savings": measured_savings(
            controller.metered(time.time()), dt_util.get_default_time_zone()
        ),
        "energy": plan.energy if plan else None,
        "power": {
            "entity_ids": list(sensors.power),
            "watts": instruments.power,
            "scales": instruments.power_scales,
        },
        "addon": {
            "entity_ids": list(sensors.addon),
            "heaters": instruments.addon_heaters(),
            "stages": instruments.addon_stages,
        },
        "compressor": _compressor(controller),
        "tank": {
            "entity_id": sensors.tank,
            "temperature": instruments.tank,
            "heating": planning.water.tank_heating(now),
        },
        "supply": {
            "entity_id": sensors.supply,
            "return_entity_id": sensors.return_water,
            "return": instruments.return_water,
            "input": sensors.water_input,
            "status": str(planning.water.supply_status(now)),
            "measured": planning.water.supply.measured,
            "expected": planning.water.supply.expected,
            "expected_real": planning.water.supply.expected_real,
            "setpoint_entity_id": sensors.setpoint,
            "setpoint": instruments.setpoint,
        },
        "learning": learning(controller),
        "readiness": controller.readiness(),
        "prices": [
            {"start": point.start_time, "end": point.end_time, "price": point.price}
            for point in planning.prices.points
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
    prices = controller.planning.prices
    source = prices.source()
    plan = controller.planning.plan
    return {
        "enabled": prices.enabled,
        "source": _price_source(source) if source else None,
        "sources": [_price_source(choice) for choice in prices.sources()],
        "followed": plan.priced if plan else None,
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
    if entry is None or _controller(hass, msg["entry_id"]) is None:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return

    _follow(
        hass,
        connection,
        msg["id"],
        entry,
        lambda controller: snapshot(
            entry, controller, hass.data[DOMAIN].get("panel_version")
        ),
    )


def _follow(
    hass: HomeAssistant,
    connection,
    msg_id: int,
    entry: ConfigEntry,
    build: Callable[[TemperatureController], dict[str, Any]],
) -> None:
    followed: TemperatureController | None = None

    @callback
    def forward() -> None:
        if followed:
            connection.send_message(
                websocket_api.event_message(msg_id, build(followed))
            )

    @callback
    def follow(controller: TemperatureController | None) -> None:
        nonlocal followed
        if controller is followed:
            return
        if followed:
            followed.async_unsubscribe_sensor(forward)
        followed = controller
        if followed:
            followed.async_subscribe_sensor(forward)
            forward()

    remove_state_listener = entry.async_on_state_change(
        lambda: follow(_controller(hass, entry.entry_id))
    )
    remove_update_listener = entry.add_update_listener(
        lambda _hass, _entry: _async_forward(forward)
    )

    @callback
    def unsubscribe() -> None:
        follow(None)
        remove_state_listener()
        remove_update_listener()

    connection.subscriptions[msg_id] = unsubscribe
    connection.send_result(msg_id)
    follow(_controller(hass, entry.entry_id))


def overview(
    entry: ConfigEntry,
    controller: TemperatureController,
    language: str | None,
    history_hours: float = 0,
) -> dict[str, Any]:
    planning = controller.planning
    plan = planning.plan
    status = report(controller)
    settings = current_settings(dict(entry.options))
    source = planning.prices.source()
    return {
        "title": entry.title,
        "status": str(status.status),
        "reason": status.reason,
        "summary": summary(status, language),
        "enabled": controller.planning.enabled,
        "solved_at": controller.planning.solved_at,
        "next_plan_at": controller.next_plan_at,
        "now": {
            "indoor": planning.readings.indoor,
            "outdoor": planning.readings.outdoor,
            "simulated_outdoor": _first(plan, "sent"),
            "heat": _first(plan, "heat"),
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
            for row in _plan(plan)
        ],
        "prices": [
            {"start": point.start_time, "end": point.end_time, "price": point.price}
            for point in planning.prices.points
        ]
        if planning.prices.enabled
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
        entry
        for entry in hass.config_entries.async_entries(DOMAIN)
        if _controller(hass, entry.entry_id)
        and msg.get("entry_id", entry.entry_id) == entry.entry_id
    ]
    if not loaded:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return
    entry = loaded[0]
    language = msg.get("language") or hass.config.language
    _follow(
        hass,
        connection,
        msg["id"],
        entry,
        lambda controller: overview(entry, controller, language, msg["history_hours"]),
    )


async def _async_forward(forward) -> None:
    forward()


def history(controller: TemperatureController, hours: float) -> dict[str, Any]:
    rows = controller.history.rows(time.time(), hours)
    regulator = controller.planning.regulator
    curve = regulator.base_curve
    house = regulator.house
    water = house.parameters.water
    used_rows = controller.planning.sensors.water_rows(rows)
    for row, used in zip(rows, used_rows, strict=True):
        told = row["told"]
        row["supply_expected"] = None if told is None else float(curve(told))
        row["power_expected"] = expected_power(
            house.electricity, used, water, regulator.curve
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
        vol.Required("type"): "kompromiss/spend",
        vol.Required("entry_id"): str,
    }
)
@websocket_api.require_admin
@callback
def _ws_spend(hass: HomeAssistant, connection, msg: dict[str, Any]) -> None:
    controller = _controller(hass, msg["entry_id"])
    if controller is None:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return
    connection.send_result(msg["id"], controller.spend(time.time()))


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
        vol.Optional("names"): {str: str},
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

    names = sensor_names(
        msg.get("names", entry.data.get(SENSOR_NAMES)), [*outdoor, *indoor]
    )
    hass.config_entries.async_update_entry(
        entry,
        data={
            **entry.data,
            ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: outdoor,
            INDOOR_TEMPERATURE_SENSOR: indoor,
            SENSOR_NAMES: names,
        },
    )
    await controller.async_set_sensors(outdoor, indoor, names)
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
