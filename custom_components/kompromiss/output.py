"""Send the planned temperature to the device that feeds the heat pump.

The device is a number entity, such as an Ohmigo Ohm on WiFi, that stands in
for the heat pump's outdoor sensor. Kompromiss sets it with number.set_value,
so the device's own integration (MQTT for Ohmigo) does the talking.

When there is no plan, the device gets the real outdoor temperature, so the
heat pump falls back on its own heat curve. The same happens when Home
Assistant shuts down or Kompromiss is unloaded, because the device keeps the
last value it was given.

The value is also sent again every REPEAT_INTERVAL, changed or not. An Ohmigo
goes to a safe default temperature when no command has reached it for a while
(900 seconds unless configured otherwise), which covers Home Assistant or MQTT
stopping unexpectedly. With nothing current to send, the repeats stop so
that the same timer takes over.
"""

from __future__ import annotations

import logging
from collections.abc import Awaitable, Callable
from datetime import datetime, timedelta
from enum import StrEnum
from math import isfinite
from typing import Final

import voluptuous as vol
from homeassistant.const import STATE_UNAVAILABLE, STATE_UNKNOWN
from homeassistant.core import Event, EventStateChangedData, HomeAssistant, State
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import (
    async_track_state_change_event,
    async_track_time_interval,
)

_LOGGER: Final = logging.getLogger(__name__)

# Domains with a set_value action that takes a number.
OUTPUT_DOMAINS: Final = ("number", "input_number")

# Well inside the device's safety timer, so a few lost commands do not trip it.
REPEAT_INTERVAL: Final = timedelta(seconds=60)


class OutputSource(StrEnum):
    """Where the value sent to the device came from."""

    PLAN = "plan"
    # No plan, so the real outdoor temperature.
    FALLBACK = "fallback"


def reading(state: State | None) -> float | None:
    """Return a state as a finite number, or None."""
    if state is None or state.state in (STATE_UNAVAILABLE, STATE_UNKNOWN):
        return None
    try:
        value = float(state.state)
    except ValueError:
        return None
    return value if isfinite(value) else None


def _attribute(state: State, name: str) -> float | None:
    try:
        value = float(state.attributes[name])
    except (KeyError, TypeError, ValueError):
        return None
    return value if isfinite(value) else None


def fit(state: State, value: float) -> float:
    """Clamp to the entity's range and round to its step."""
    low = _attribute(state, "min")
    high = _attribute(state, "max")
    step = _attribute(state, "step")
    if step and step > 0:
        value = round(value / step) * step
        # Keep 0.1 steps from turning into 21.400000000000002.
        value = round(value, 6)
    if low is not None:
        value = max(value, low)
    if high is not None:
        value = min(value, high)
    return value


class HeatPumpOutput:
    """Keeps one number entity at the temperature Kompromiss wants."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass
        self._entity_id: str | None = None
        self._unsub = None
        self._unsub_repeat = None
        # What Kompromiss wants the device to show, before fitting.
        self._wanted: float | None = None
        self.source: OutputSource | None = None
        # The value last set on the device, after fitting.
        self.sent: float | None = None
        self.error: str | None = None
        # Called when the device stops or starts taking values outside a plan,
        # so the status can follow it.
        self.on_error_change: Callable[[], Awaitable[None]] | None = None

    @property
    def entity_id(self) -> str | None:
        return self._entity_id

    def set_entity(self, entity_id: str | None) -> None:
        """Switch to another device, or none."""
        if entity_id == self._entity_id:
            return
        self.stop()
        self._entity_id = entity_id
        self.forget()

    def forget(self) -> None:
        """Stop sending a value, which leaves the device to its safety timer."""
        self._wanted = None
        self.source = None
        self.sent = None
        self.error = None

    def start(self) -> None:
        """Repeat the value, and set it again when the device comes back."""
        if self._unsub or not self._entity_id:
            return
        self._unsub = async_track_state_change_event(
            self._hass, [self._entity_id], self._handle_change
        )
        self._unsub_repeat = async_track_time_interval(
            self._hass, self._handle_repeat, REPEAT_INTERVAL, cancel_on_shutdown=True
        )

    def stop(self) -> None:
        if self._unsub:
            self._unsub()
            self._unsub = None
        if self._unsub_repeat:
            self._unsub_repeat()
            self._unsub_repeat = None

    async def async_send(self, value: float, source: OutputSource) -> None:
        """Set the device to this temperature."""
        self._wanted = value
        self.source = source
        await self._apply()

    async def _handle_change(self, _event: Event[EventStateChangedData]) -> None:
        if self._wanted is not None:
            await self._apply_and_report()

    async def _handle_repeat(self, _now: datetime) -> None:
        await self._apply_and_report(repeat=True)

    async def _apply_and_report(self, *, repeat: bool = False) -> None:
        before = self.error
        await self._apply(repeat=repeat)
        if self.error != before and self.on_error_change:
            await self.on_error_change()

    async def _apply(self, *, repeat: bool = False) -> None:
        entity_id = self._entity_id
        if not entity_id or self._wanted is None:
            return
        state = self._hass.states.get(entity_id)
        if state is None or state.state == STATE_UNAVAILABLE:
            # Sent again by _handle_change once the device is back.
            self.error = "unavailable"
            return

        value = fit(state, self._wanted)
        current = reading(state)
        step = _attribute(state, "step") or 0.0
        unchanged = current is not None and abs(current - value) <= max(step / 2, 1e-6)
        if unchanged and not repeat:
            self.sent = value
            self.error = None
            return

        domain = entity_id.split(".", 1)[0]
        try:
            await self._hass.services.async_call(
                domain,
                "set_value",
                {"entity_id": entity_id, "value": value},
                blocking=True,
            )
        except (HomeAssistantError, vol.Invalid, ValueError) as err:
            _LOGGER.warning("Could not set %s to %s: %s", entity_id, value, err)
            self.error = str(err) or type(err).__name__
            return
        self.sent = value
        self.error = None
