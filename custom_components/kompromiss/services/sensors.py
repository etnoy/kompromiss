from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, replace
from typing import Any

from ..const import (
    ADDON_HEATERS,
    COMPRESSOR_SENSOR,
    HEATING_SETPOINT_SENSOR,
    HOT_WATER_TANK_SENSOR,
    POWER_SENSORS,
    REPORTED_TEMPERATURE_SENSOR,
    RETURN_TEMPERATURE_SENSOR,
    SUPPLY_TEMPERATURE_SENSOR,
    WEATHER_ENTITY,
)

_SINGLE = {
    "supply": SUPPLY_TEMPERATURE_SENSOR,
    "return_water": RETURN_TEMPERATURE_SENSOR,
    "setpoint": HEATING_SETPOINT_SENSOR,
    "tank": HOT_WATER_TANK_SENSOR,
    "compressor": COMPRESSOR_SENSOR,
    "reported": REPORTED_TEMPERATURE_SENSOR,
    "weather": WEATHER_ENTITY,
}
_SEVERAL = {"power": POWER_SENSORS, "addon": ADDON_HEATERS}


def power_sensor_ids(value: object) -> tuple[str, ...]:
    if isinstance(value, (list, tuple)):
        parts = [str(part) for part in value]
    else:
        parts = str(value or "").split(",")
    return tuple(dict.fromkeys(part.strip() for part in parts if part.strip()))


@dataclass(frozen=True)
class Sensors:
    outdoor: tuple[str, ...] = ()
    indoor: tuple[str, ...] = ()
    supply: str | None = None
    return_water: str | None = None
    setpoint: str | None = None
    power: tuple[str, ...] = ()
    tank: str | None = None
    addon: tuple[str, ...] = ()
    compressor: str | None = None
    reported: str | None = None
    weather: str | None = None
    names: tuple[tuple[str, str], ...] = ()

    def with_options(self, options: Mapping[str, Any]) -> Sensors:
        changes: dict[str, Any] = {
            name: options[key] or None
            for name, key in _SINGLE.items()
            if key in options
        }
        changes |= {
            name: power_sensor_ids(options[key])
            for name, key in _SEVERAL.items()
            if key in options
        }
        return replace(self, **changes)

    @property
    def planning(self) -> tuple[str, ...]:
        return tuple(
            entity_id for entity_id in (*self.outdoor, *self.indoor) if entity_id
        )

    @property
    def water(self) -> str | None:
        return self.supply or self.return_water

    @property
    def water_input(self) -> str | None:
        if self.supply:
            return "supply"
        return "return" if self.return_water else None

    def water_rows(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if self.water_input != "return":
            return rows
        return [row | {"supply": row.get("return")} for row in rows]
