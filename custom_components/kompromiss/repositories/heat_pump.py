from __future__ import annotations

import voluptuous as vol
from homeassistant.const import (
    STATE_OFF,
    STATE_ON,
    STATE_UNAVAILABLE,
    UnitOfTemperature,
)
from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.util.unit_conversion import TemperatureConverter

from ..error import OutputError
from ..models import NumberState
from ..price_data import finite
from .entities import temperature_unit, value


class HeatPumpRepository:
    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def read(self, entity_id: str) -> NumberState | None:
        state = self._hass.states.get(entity_id)
        if state is None or state.state == STATE_UNAVAILABLE:
            return None
        to_celsius = TemperatureConverter.converter_factory_allow_none(
            temperature_unit(state), UnitOfTemperature.CELSIUS
        )
        step = finite(state.attributes.get("step"))
        return NumberState(
            value=to_celsius(value(state)),
            minimum=to_celsius(finite(state.attributes.get("min"))),
            maximum=to_celsius(finite(state.attributes.get("max"))),
            step=None if step is None else to_celsius(step) - to_celsius(0.0),
        )

    async def async_set(self, entity_id: str, number: float) -> None:
        domain = entity_id.split(".", 1)[0]
        unit = temperature_unit(self._hass.states.get(entity_id))
        if unit != UnitOfTemperature.CELSIUS:
            number = round(
                TemperatureConverter.convert(number, UnitOfTemperature.CELSIUS, unit), 4
            )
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
