from __future__ import annotations

from math import isfinite

import voluptuous as vol
from homeassistant.const import STATE_OFF, STATE_ON, STATE_UNAVAILABLE
from homeassistant.core import HomeAssistant, State
from homeassistant.exceptions import HomeAssistantError

from ..error import OutputError
from ..models import NumberState
from .entities import value


def _attribute(state: State, name: str) -> float | None:
    try:
        number = float(state.attributes[name])
    except (KeyError, TypeError, ValueError):
        return None
    return number if isfinite(number) else None


class HeatPumpRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def read(self, entity_id: str) -> NumberState | None:
        state = self._hass.states.get(entity_id)
        if state is None or state.state == STATE_UNAVAILABLE:
            return None
        return NumberState(
            value=value(state),
            minimum=_attribute(state, "min"),
            maximum=_attribute(state, "max"),
            step=_attribute(state, "step"),
        )

    async def async_set(self, entity_id: str, number: float) -> None:
        domain = entity_id.split(".", 1)[0]
        try:
            await self._hass.services.async_call(
                domain,
                "set_value",
                {"entity_id": entity_id, "value": number},
                blocking=True,
            )
        except (HomeAssistantError, vol.Invalid, ValueError) as err:
            raise OutputError(str(err) or type(err).__name__) from err

    def switch_on(self, entity_id: str) -> bool | None:
        state = self._hass.states.get(entity_id)
        if state is None or state.state == STATE_UNAVAILABLE:
            return None
        return state.state == STATE_ON

    def switch_off(self, entity_id: str) -> bool:
        state = self._hass.states.get(entity_id)
        return state is not None and state.state == STATE_OFF

    async def async_switch(self, entity_id: str, on: bool) -> None:
        domain = entity_id.split(".", 1)[0]
        try:
            await self._hass.services.async_call(
                domain,
                "turn_on" if on else "turn_off",
                {"entity_id": entity_id},
                blocking=True,
            )
        except (HomeAssistantError, vol.Invalid, ValueError) as err:
            raise OutputError(str(err) or type(err).__name__) from err
