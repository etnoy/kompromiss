"""Read and set the number entity that stands in for the heat pump's outdoor sensor.

The device is a number entity, such as an Ohmigo Ohm on WiFi. Kompromiss sets
it with number.set_value, so the device's own integration (MQTT for Ohmigo)
does the talking.
"""

from __future__ import annotations

from math import isfinite

import voluptuous as vol
from homeassistant.const import STATE_UNAVAILABLE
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
    """The number entity Kompromiss sets to the temperature it wants."""

    def __init__(self, hass: HomeAssistant) -> None:
        self._hass = hass

    def read(self, entity_id: str) -> NumberState | None:
        """The entity's value and range, or None when it is missing or unavailable."""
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
        """Set the entity, raising OutputError when Home Assistant refuses."""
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
