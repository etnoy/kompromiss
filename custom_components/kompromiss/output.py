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
from .services.sensor_input import InputMapping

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
        self._switch_id: str | None = None
        self._active = True
        self._switched: bool | None = None
        self._wanted: float | None = None
        self._outdoor: float | None = None
        self.mapping = InputMapping()
        self.source: OutputSource | None = None
        self.sent: float | None = None
        self.device_value: float | None = None
        self.error: str | None = None
        self.on_error_change: Callable[[], Awaitable[None]] | None = None

    @property
    def entity_id(self) -> str | None:
        return self._entity_id

    @property
    def switch_id(self) -> str | None:
        return self._switch_id

    def set_entity(self, entity_id: str | None) -> None:
        if entity_id == self._entity_id:
            return
        self.stop()
        self._entity_id = entity_id
        self.forget()

    def set_switch(self, entity_id: str | None) -> None:
        if entity_id == self._switch_id:
            return
        self.stop()
        self._switch_id = entity_id
        self._switched = None

    def set_mapping(self, mapping: InputMapping) -> None:
        self.mapping = mapping

    def forget(self) -> None:
        self._wanted = None
        self._outdoor = None
        self.source = None
        self.sent = None
        self.device_value = None
        self.error = None

    def start(self) -> None:
        if self._unsub or not self._entity_id:
            return
        watched = [self._entity_id]
        if self._switch_id:
            watched.append(self._switch_id)
        self._unsub = async_track_state_change_event(
            self._hass, watched, self._handle_change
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

    async def async_send(
        self,
        value: float | None,
        source: OutputSource,
        *,
        active: bool = True,
        outdoor: float | None = None,
    ) -> None:
        self._active = active
        if value is None:
            self.forget()
        else:
            self._wanted = value
            self._outdoor = outdoor
            self.source = source
        await self._apply()

    async def async_release_switch(self) -> None:
        self._active = False
        await self._apply_switch(renew=False)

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
        placed = await self._apply_number(repeat=repeat)
        if placed is not None or not self._active:
            await self._apply_switch(renew=bool(placed))

    async def _apply_number(self, *, repeat: bool) -> bool | None:
        entity_id = self._entity_id
        if not entity_id or self._wanted is None:
            return None
        number = self._device.read(entity_id)
        if number is None:
            self.error = "unavailable"
            return None

        value = fit(number, self.mapping.to_device(self._wanted, self._outdoor))
        step = number.step or 0.0
        unchanged = number.value is not None and abs(number.value - value) <= max(
            step / 2, 1e-6
        )
        written = repeat or not unchanged
        if written:
            try:
                await self._device.async_set(entity_id, value)
            except OutputError as err:
                _LOGGER.warning("Could not set %s to %s: %s", entity_id, value, err)
                self.error = str(err)
                return None
        self.sent = self.mapping.from_device(value, self._outdoor)
        self.device_value = value
        self.error = None
        return written

    async def _apply_switch(self, *, renew: bool) -> None:
        switch_id = self._switch_id
        if not switch_id or not self._entity_id:
            return
        if self._active:
            on = self._device.switch_on(switch_id)
            if on is None:
                self.error = f"{switch_id} is unavailable"
                return
            if on and not renew:
                self._switched = True
                return
        elif self._switched is False:
            return
        self._switched = self._active
        try:
            await self._device.async_switch(switch_id, self._active)
        except OutputError as err:
            _LOGGER.warning(
                "Could not turn %s %s: %s",
                switch_id,
                "on" if self._active else "off",
                err,
            )
            self._switched = None
            self.error = f"{switch_id}: {err}"
