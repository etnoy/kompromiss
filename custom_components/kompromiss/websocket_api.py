"""Websocket commands used by the Kompromiss panel and dashboard card.

The commands only check who may call them and pass the message on: views.py
builds what they send, and SettingsService checks and saves changes.

Everything is for admins except kompromiss/overview, which the dashboard card
uses. It is read-only and sends only what Kompromiss's and Nord Pool's
entities already show every user: temperatures, the plan, prices and status.
"""

from __future__ import annotations

from collections.abc import Callable
from dataclasses import asdict
from typing import Any

import voluptuous as vol
from homeassistant.components import websocket_api
from homeassistant.config_entries import ConfigEntry
from homeassistant.core import HomeAssistant, callback

from .const import DOMAIN
from .controller import TemperatureController
from .error import EntryNotFoundError
from .indoor import entity_ids
from .repositories import Repositories
from .services.settings import SettingsService
from .state import ControllerState
from .views import overview, snapshot

_REGISTERED = "websocket_registered"


@callback
def async_register_websocket_commands(hass: HomeAssistant) -> None:
    data = hass.data.setdefault(DOMAIN, {})
    if data.get(_REGISTERED):
        return
    for command in (
        _ws_entries,
        _ws_subscribe,
        _ws_overview,
        _ws_save_settings,
        _ws_temperature_sensors,
        _ws_save_sensors,
    ):
        websocket_api.async_register_command(hass, command)
    data[_REGISTERED] = True


def _controller(hass: HomeAssistant, entry_id: str) -> TemperatureController | None:
    controller = hass.data.get(DOMAIN, {}).get(entry_id)
    return controller if isinstance(controller, TemperatureController) else None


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


@websocket_api.websocket_command(
    {
        vol.Required("type"): "kompromiss/overview",
        # The first loaded entry when left out; the card does not know the IDs.
        vol.Optional("entry_id"): str,
        # For the summary sentence; Home Assistant's language when left out.
        vol.Optional("language"): str,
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
        lambda: overview(entry, controller, language),
    )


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
    try:
        result = _settings(hass).save_settings(msg["entry_id"], msg["settings"])
    except EntryNotFoundError:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry not found")
        return
    connection.send_result(msg["id"], result.as_message())


@websocket_api.websocket_command(
    {vol.Required("type"): "kompromiss/temperature_sensors"}
)
@websocket_api.require_admin
@callback
def _ws_temperature_sensors(
    hass: HomeAssistant, connection, msg: dict[str, Any]
) -> None:
    connection.send_result(
        msg["id"], [asdict(sensor) for sensor in _settings(hass).temperature_sensors()]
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
    controller = _controller(hass, msg["entry_id"])
    outdoor = msg["outdoor"]
    indoor = entity_ids(msg["indoor"])
    try:
        if controller is None:
            raise EntryNotFoundError(msg["entry_id"])
        result = _settings(hass).save_sensors(msg["entry_id"], outdoor, indoor)
    except EntryNotFoundError:
        connection.send_error(msg["id"], "not_found", "Kompromiss entry is not loaded")
        return
    if result.saved:
        # Sensors live in the entry's data, which does not reload the options,
        # so the controller hears about them here.
        await controller.async_set_sensors(outdoor, indoor)
    connection.send_result(msg["id"], result.as_message())


def _settings(hass: HomeAssistant) -> SettingsService:
    repositories = Repositories.create(hass)
    return SettingsService(
        repositories.entries, repositories.entities, repositories.weather
    )
