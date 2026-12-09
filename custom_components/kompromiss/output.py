from __future__ import annotations

import logging
from collections.abc import Awaitable, Callable
from datetime import datetime, timedelta
from typing import Final

from homeassistant.core import Event, EventStateChangedData, HomeAssistant
from homeassistant.helpers.event import (
    async_track_state_change_event,
    async_track_time_interval,
)

from .error import OutputError
from .models import NumberState, OutputSource
from .repositories import HeatPumpRepository

_LOGGER: Final = logging.getLogger(__name__)

REPEAT_INTERVAL: Final = timedelta(seconds=60)


def fit(number: NumberState, value: float) -> float:
    if number.step and number.step > 0:
        value = round(value / number.step) * number.step
        value = round(value, 6)
    if number.minimum is not None:
        value = max(value, number.minimum)
    if number.maximum is not None:
        value = min(value, number.maximum)
    return value


class HeatPumpOutput:
    def __init__(self, hass: HomeAssistant, device: HeatPumpRepository) -> None:
        self._hass = hass
        self._device = device
        self._entity_id: str | None = None
        self._unsub = None
        self._unsub_repeat = None
        self._wanted: float | None = None
        self.source: OutputSource | None = None
        self.sent: float | None = None
        self.error: str | None = None
        self.on_error_change: Callable[[], Awaitable[None]] | None = None

    @property
    def entity_id(self) -> str | None:
        return self._entity_id

    def set_entity(self, entity_id: str | None) -> None:
        if entity_id == self._entity_id:
            return
        self.stop()
        self._entity_id = entity_id
        self.forget()

    def forget(self) -> None:
        self._wanted = None
        self.source = None
        self.sent = None
        self.error = None

    def start(self) -> None:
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
        number = self._device.read(entity_id)
        if number is None:
            self.error = "unavailable"
            return

        value = fit(number, self._wanted)
        step = number.step or 0.0
        unchanged = number.value is not None and abs(number.value - value) <= max(
            step / 2, 1e-6
        )
        if unchanged and not repeat:
            self.sent = value
            self.error = None
            return

        try:
            await self._device.async_set(entity_id, value)
        except OutputError as err:
            _LOGGER.warning("Could not set %s to %s: %s", entity_id, value, err)
            self.error = str(err)
            return
        self.sent = value
        self.error = None
