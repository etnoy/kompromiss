"""Websocket commands used by the Kompromiss admin panel."""

from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN
from .controller import TemperatureController
from .settings import current_settings, describe_settings, validate_settings
from .state import ControllerState

_REGISTERED = "websocket_registered"


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    data = hass.data.setdefault(DOMAIN, {})
    if data.get(_REGISTERED):
        return
    for command in (_ws_entries, _ws_subscribe, _ws_save_settings):
        websocket_api.async_register_command(hass, command)
    data[_REGISTERED] = True


def _controller(hass: HomeAssistant, entry_id: str) -> TemperatureController | None:
    controller = hass.data.get(DOMAIN, {}).get(entry_id)
    return controller if isinstance(controller, TemperatureController) else None


def _plan(state: ControllerState) -> list[dict[str, Any]]:
    """Merge the regulator's projections into one row per time step."""
    series = {
        "indoor": state.projected_indoor_temperature,
        "medium": state.projected_medium_temperature,
        "power": state.projected_thermal_power,
        "simulated_outdoor": state.simulated_outdoor_temperatures,
        "offset": state.outdoor_temperature_offsets,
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


def _first(values: list[dict[str, Any]] | None) -> float | None:
    return float(values[0]["temperature"]) if values else None


def snapshot(entry: ConfigEntry, controller: TemperatureController) -> dict[str, Any]:
    """Return everything the panel shows for one config entry."""
    state = controller.state
    return {
        "entry_id": entry.entry_id,
        "title": entry.title,
        "solved_at": controller.solved_at,
        "computation_ms": state.computation_time,
        "sensors": {
            "outdoor": controller.outdoor_temperature_entity_id,
            "indoor": controller.indoor_temperature_entity_id,
        },
        "now": {
            "indoor": state.indoor_temperature,
            "outdoor": state.actual_outdoor_temperature,
            "simulated_outdoor": _first(state.simulated_outdoor_temperatures),
            "offset": _first(state.outdoor_temperature_offsets),
            "medium": _first(state.projected_medium_temperature),
            "power": _first(state.projected_thermal_power),
        },
        "plan": _plan(state),
        "readiness": controller.readiness(),
        "prices": [
            {"start": point.start_time, "end": point.end_time, "price": point.price}
            for point in (state.electricity_price or [])
        ],
        "price": {
            "enabled": controller.price_control_enabled,
            "currency": controller.price_currency,
        },
        "settings": current_settings(dict(entry.options)),
        "definitions": describe_settings(),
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

    @callback
    def forward(_state: ControllerState | None = None) -> None:
        connection.send_message(
            websocket_api.event_message(msg["id"], snapshot(entry, controller))
        )

    controller.async_subscribe_sensor(forward)
    remove_listener = entry.add_update_listener(
        lambda _hass, _entry: _async_forward(forward)
    )

    @callback
    def unsubscribe() -> None:
        controller.async_unsubscribe_sensor(forward)
        remove_listener()

    connection.subscriptions[msg["id"]] = unsubscribe
    connection.send_result(msg["id"])
    forward()


async def _async_forward(forward) -> None:
    forward()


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
