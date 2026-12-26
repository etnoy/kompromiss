from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any

import voluptuous as vol

from .. import const
from ..services.sensors import power_sensor_ids
from ..services.supply import coldest_for_supply


@dataclass(frozen=True)
class Setting:
    key: str
    group: str
    kind: str
    default: Any
    minimum: float | None = None
    maximum: float | None = None
    step: float | None = None
    unit: str | None = None

    def validator(self) -> Any:
        if self.kind == "boolean":
            return bool
        if self.kind == "text":
            return vol.All(str, vol.Strip, vol.Length(max=16))
        if self.kind == "power_sensors":
            return vol.All(
                str,
                _sensor_list,
                vol.Any("", vol.Match(r"^sensor\.[a-z0-9_]+(,sensor\.[a-z0-9_]+)*$")),
            )
        if self.kind == "addon_heaters":
            return vol.All(
                str,
                _sensor_list,
                vol.Any("", vol.Match(rf"^{_ON_OFF}(,{_ON_OFF})*$")),
            )
        if self.kind in _CHOICES:
            return vol.All(str, vol.Strip, vol.Any("", vol.Match(_CHOICES[self.kind])))
        coerce = int if self.kind == "integer" else float
        return vol.All(
            vol.Coerce(coerce), vol.Range(min=self.minimum, max=self.maximum)
        )


_ON_OFF = r"(binary_sensor|switch|input_boolean)\.[a-z0-9_]+"


def _sensor_list(value: str) -> str:
    return ",".join(power_sensor_ids(value))


_CHOICES: dict[str, str] = {
    "sensor": r"^sensor\.[a-z0-9_]+$",
    "compressor_sensor": r"^(sensor|binary_sensor|switch|input_boolean)\.[a-z0-9_]+$",
    "output": r"^(number|input_number)\.[a-z0-9_]+$",
    "switch": r"^(switch|input_boolean)\.[a-z0-9_]+$",
    "weather": r"^weather\.[a-z0-9_]+$",
    "price_source": r"^(nordpool:\S+|tibber|sensor\.[a-z0-9_]+)$",
}


SETTINGS: tuple[Setting, ...] = (
    Setting(
        const.TARGET_TEMPERATURE,
        "comfort",
        "number",
        const.DEFAULT_TARGET_TEMPERATURE,
        5.0,
        30.0,
        0.1,
        "°C",
    ),
    Setting(
        const.MINIMUM_INDOOR_TEMPERATURE,
        "comfort",
        "number",
        const.DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
        5.0,
        30.0,
        0.1,
        "°C",
    ),
    Setting(
        const.MAXIMUM_INDOOR_TEMPERATURE,
        "comfort",
        "number",
        const.DEFAULT_MAXIMUM_INDOOR_TEMPERATURE,
        5.0,
        30.0,
        0.1,
        "°C",
    ),
    Setting(
        const.SAVINGS,
        "comfort",
        "slider",
        const.DEFAULT_SAVINGS,
        0.0,
        100.0,
        5.0,
        "%",
    ),
    Setting(
        const.ELECTRICITY_PRICE_ENABLED,
        "price",
        "boolean",
        const.DEFAULT_ELECTRICITY_PRICE_ENABLED,
    ),
    Setting(
        const.ELECTRICITY_PRICE_SOURCE,
        "price",
        "price_source",
        const.DEFAULT_ELECTRICITY_PRICE_SOURCE,
    ),
    Setting(
        const.OUTPUT_ENTITY,
        "output",
        "output",
        const.DEFAULT_OUTPUT_ENTITY,
    ),
    Setting(
        const.OUTPUT_SWITCH,
        "output",
        "switch",
        const.DEFAULT_OUTPUT_SWITCH,
    ),
    Setting(
        const.REPORTED_TEMPERATURE_SENSOR,
        "output",
        "sensor",
        const.DEFAULT_REPORTED_TEMPERATURE_SENSOR,
    ),
    Setting(
        const.WEATHER_ENTITY,
        "weather",
        "weather",
        const.DEFAULT_WEATHER_ENTITY,
    ),
    Setting(
        const.SUPPLY_TEMPERATURE_SENSOR,
        "heat_pump",
        "sensor",
        const.DEFAULT_SUPPLY_TEMPERATURE_SENSOR,
    ),
    Setting(
        const.RETURN_TEMPERATURE_SENSOR,
        "heat_pump",
        "sensor",
        const.DEFAULT_RETURN_TEMPERATURE_SENSOR,
    ),
    Setting(
        const.HOT_WATER_TANK_SENSOR,
        "heat_pump",
        "sensor",
        const.DEFAULT_HOT_WATER_TANK_SENSOR,
    ),
    Setting(
        const.POWER_SENSORS,
        "heat_pump",
        "power_sensors",
        const.DEFAULT_POWER_SENSORS,
    ),
    Setting(
        const.ADDON_HEATERS,
        "heat_pump",
        "addon_heaters",
        const.DEFAULT_ADDON_HEATERS,
    ),
    Setting(
        const.ADDON_DETECTION,
        "heat_pump",
        "boolean",
        const.DEFAULT_ADDON_DETECTION,
    ),
    Setting(
        const.COMPRESSOR_SENSOR,
        "heat_pump",
        "compressor_sensor",
        const.DEFAULT_COMPRESSOR_SENSOR,
    ),
    Setting(
        const.HEATING_SETPOINT_SENSOR,
        "heat_pump",
        "sensor",
        const.DEFAULT_HEATING_SETPOINT_SENSOR,
    ),
    Setting(
        const.HEAT_CURVE_SLOPE,
        "heat_pump",
        "number",
        const.DEFAULT_HEAT_CURVE_SLOPE,
        -3.0,
        0.0,
        0.05,
    ),
    Setting(
        const.HEAT_CURVE_INTERCEPT,
        "heat_pump",
        "number",
        const.DEFAULT_HEAT_CURVE_INTERCEPT,
        15.0,
        70.0,
        0.5,
        "°C",
    ),
    Setting(
        const.MAXIMUM_SUPPLY_TEMPERATURE,
        "heat_pump",
        "number",
        const.DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE,
        25.0,
        80.0,
        1.0,
        "°C",
    ),
    Setting(
        const.LOWEST_SIMULATED_TEMPERATURE,
        "heat_pump",
        "number",
        const.DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
        -50.0,
        10.0,
        1.0,
        "°C",
    ),
    Setting(
        const.HIGHEST_SIMULATED_TEMPERATURE,
        "heat_pump",
        "number",
        const.DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
        10.0,
        50.0,
        1.0,
        "°C",
    ),
    Setting(
        const.PREDICTION_HORIZON,
        "optimizer",
        "integer",
        const.DEFAULT_PREDICTION_HORIZON,
        1,
        1000,
        1,
    ),
    Setting(
        const.TIME_STEP,
        "optimizer",
        "number",
        const.DEFAULT_TIME_STEP,
        60.0,
        7200.0,
        60.0,
        "s",
    ),
    Setting(
        const.OUTDOOR_RAMP_LIMIT,
        "optimizer",
        "number",
        const.DEFAULT_OUTDOOR_RAMP_LIMIT,
        0.1,
        50.0,
        0.1,
        "°C",
    ),
    Setting(
        const.LEARNING_GATE,
        "optimizer",
        "boolean",
        const.DEFAULT_LEARNING_GATE,
    ),
)

SETTINGS_BY_KEY: dict[str, Setting] = {setting.key: setting for setting in SETTINGS}

SETTINGS_SCHEMA = vol.Schema(
    {vol.Optional(setting.key): setting.validator() for setting in SETTINGS}
)


_COMFORT_LIMITS = {
    const.TARGET_TEMPERATURE,
    const.MINIMUM_INDOOR_TEMPERATURE,
    const.MAXIMUM_INDOOR_TEMPERATURE,
}
_SIMULATED_LIMITS = {
    const.LOWEST_SIMULATED_TEMPERATURE,
    const.HIGHEST_SIMULATED_TEMPERATURE,
}
_SUPPLY_LIMITS = {
    const.HEAT_CURVE_SLOPE,
    const.HEAT_CURVE_INTERCEPT,
    const.MAXIMUM_SUPPLY_TEMPERATURE,
    const.HIGHEST_SIMULATED_TEMPERATURE,
}


def current_settings(options: dict[str, Any]) -> dict[str, Any]:
    return {
        setting.key: options.get(setting.key, setting.default) for setting in SETTINGS
    }


def describe_settings() -> list[dict[str, Any]]:
    return [asdict(setting) for setting in SETTINGS]


def validate_settings(
    changes: dict[str, Any], options: dict[str, Any]
) -> dict[str, Any]:
    cleaned = SETTINGS_SCHEMA(changes)
    merged = {**options, **cleaned}
    resolved = current_settings(merged)

    if cleaned.keys() & _COMFORT_LIMITS:
        _check_comfort(resolved)
    if cleaned.keys() & _SIMULATED_LIMITS:
        _check_simulated(resolved)
    if cleaned.keys() & _SUPPLY_LIMITS:
        _check_supply(resolved)

    return merged


def _check_comfort(resolved: dict[str, Any]) -> None:
    if resolved[const.MINIMUM_INDOOR_TEMPERATURE] > resolved[const.TARGET_TEMPERATURE]:
        raise vol.Invalid(
            "minimum_above_target", path=[const.MINIMUM_INDOOR_TEMPERATURE]
        )
    if resolved[const.MAXIMUM_INDOOR_TEMPERATURE] < resolved[const.TARGET_TEMPERATURE]:
        raise vol.Invalid(
            "maximum_below_target", path=[const.MAXIMUM_INDOOR_TEMPERATURE]
        )


def _check_simulated(resolved: dict[str, Any]) -> None:
    if (
        resolved[const.LOWEST_SIMULATED_TEMPERATURE]
        >= resolved[const.HIGHEST_SIMULATED_TEMPERATURE]
    ):
        raise vol.Invalid(
            "lowest_above_highest", path=[const.LOWEST_SIMULATED_TEMPERATURE]
        )


def _check_supply(resolved: dict[str, Any]) -> None:
    coldest = coldest_for_supply(
        resolved[const.HEAT_CURVE_SLOPE],
        resolved[const.HEAT_CURVE_INTERCEPT],
        resolved[const.MAXIMUM_SUPPLY_TEMPERATURE],
    )
    if coldest is not None and coldest >= resolved[const.HIGHEST_SIMULATED_TEMPERATURE]:
        raise vol.Invalid(
            "supply_limit_above_highest", path=[const.MAXIMUM_SUPPLY_TEMPERATURE]
        )
