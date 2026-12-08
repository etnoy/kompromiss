"""Settings the admin panel can read and change.

Each setting is stored in the config entry options and passed to the regulator.
Bounds match the options flow so both editors accept the same values.
"""

from __future__ import annotations

from dataclasses import asdict, dataclass
from typing import Any

import voluptuous as vol

from . import const
from .supply import coldest_for_supply


@dataclass(frozen=True)
class Setting:
    """One editable option."""

    key: str
    group: str
    # "number", "integer", "boolean", "text", "sensor", "price_source" (a
    # Nord Pool area, Tibber or a price sensor), "output" (a number entity)
    # or "weather" (a weather entity with an hourly forecast)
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
        if self.kind in _CHOICES:
            # An entity ID or another choice of this kind, or empty for none.
            return vol.All(str, vol.Strip, vol.Any("", vol.Match(_CHOICES[self.kind])))
        coerce = int if self.kind == "integer" else float
        return vol.All(
            vol.Coerce(coerce), vol.Range(min=self.minimum, max=self.maximum)
        )


_CHOICES: dict[str, str] = {
    "sensor": r"^sensor\.[a-z0-9_]+$",
    "output": r"^(number|input_number)\.[a-z0-9_]+$",
    "weather": r"^weather\.[a-z0-9_]+$",
    # "nordpool:<area>", "tibber" or a price sensor.
    "price_source": r"^(nordpool:\S+|tibber|sensor\.[a-z0-9_]+)$",
}


SETTINGS: tuple[Setting, ...] = (
    # Comfort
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
    # Electricity price
    Setting(
        const.ELECTRICITY_PRICE_ENABLED,
        "price",
        "boolean",
        const.DEFAULT_ELECTRICITY_PRICE_ENABLED,
    ),
    # The user always chooses; empty plans without prices until they do.
    Setting(
        const.ELECTRICITY_PRICE_SOURCE,
        "price",
        "price_source",
        const.DEFAULT_ELECTRICITY_PRICE_SOURCE,
    ),
    # Sending the temperature
    Setting(
        const.OUTPUT_ENTITY,
        "output",
        "output",
        const.DEFAULT_OUTPUT_ENTITY,
    ),
    Setting(
        const.REPORTED_TEMPERATURE_SENSOR,
        "output",
        "sensor",
        const.DEFAULT_REPORTED_TEMPERATURE_SENSOR,
    ),
    # Weather forecast
    Setting(
        const.WEATHER_ENTITY,
        "weather",
        "weather",
        const.DEFAULT_WEATHER_ENTITY,
    ),
    # Heat pump
    Setting(
        const.SUPPLY_TEMPERATURE_SENSOR,
        "heat_pump",
        "sensor",
        const.DEFAULT_SUPPLY_TEMPERATURE_SENSOR,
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
        const.HEATER_THERMAL_POWER,
        "heat_pump",
        "number",
        const.DEFAULT_HEATER_THERMAL_POWER,
        0.0,
        100000.0,
        100.0,
        "W",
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
    # Building model
    Setting(
        const.THERMAL_RESISTANCE,
        "building",
        "number",
        const.DEFAULT_THERMAL_RESISTANCE,
        0.001,
        0.1,
        0.001,
        "K/W",
    ),
    Setting(
        const.THERMAL_CAPACITANCE,
        "building",
        "number",
        const.DEFAULT_THERMAL_CAPACITANCE,
        1e6,
        5e8,
        1e5,
        "J/K",
    ),
    Setting(
        const.FLOOR_HEATING,
        "building",
        "boolean",
        const.DEFAULT_FLOOR_HEATING,
    ),
    Setting(
        const.FLOOR_THERMAL_RESISTANCE,
        "building",
        "number",
        const.DEFAULT_FLOOR_THERMAL_RESISTANCE,
        0.00005,
        0.01,
        0.00005,
        "K/W",
    ),
    Setting(
        const.FLOOR_THERMAL_CAPACITANCE,
        "building",
        "number",
        const.DEFAULT_FLOOR_THERMAL_CAPACITANCE,
        1e6,
        1e8,
        1e5,
        "J/K",
    ),
    # Optimizer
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
        const.TEMPERATURE_DEVIATION_PENALTY,
        "optimizer",
        "number",
        const.DEFAULT_TEMPERATURE_DEVIATION_PENALTY,
        0.0,
        1e6,
        1.0,
    ),
    Setting(
        const.COMFORT_BAND_VIOLATION_PENALTY,
        "optimizer",
        "number",
        const.DEFAULT_COMFORT_BAND_VIOLATION_PENALTY,
        0.0,
        1e6,
        1.0,
    ),
    Setting(
        const.ENERGY_COST_PENALTY,
        "optimizer",
        "number",
        const.DEFAULT_ENERGY_COST_PENALTY,
        0.0,
        100000.0,
        1.0,
    ),
    Setting(
        const.SIMULATED_OUTDOOR_MOVE_PENALTY,
        "optimizer",
        "number",
        const.DEFAULT_SIMULATED_OUTDOOR_MOVE_PENALTY,
        0.0,
        1000.0,
        1.0,
    ),
)

SETTINGS_BY_KEY: dict[str, Setting] = {setting.key: setting for setting in SETTINGS}

SETTINGS_SCHEMA = vol.Schema(
    {vol.Optional(setting.key): setting.validator() for setting in SETTINGS}
)


def current_settings(options: dict[str, Any]) -> dict[str, Any]:
    """Return every setting, falling back to its default."""
    return {
        setting.key: options.get(setting.key, setting.default) for setting in SETTINGS
    }


def describe_settings() -> list[dict[str, Any]]:
    """Return the setting definitions for the panel."""
    return [asdict(setting) for setting in SETTINGS]


def validate_settings(
    changes: dict[str, Any], options: dict[str, Any]
) -> dict[str, Any]:
    """Validate a partial update and return the merged options.

    Raises vol.Invalid when a value is out of range or the combination is unusable.
    """
    cleaned = SETTINGS_SCHEMA(changes)
    merged = {**options, **cleaned}
    resolved = current_settings(merged)

    if resolved[const.MINIMUM_INDOOR_TEMPERATURE] > resolved[const.TARGET_TEMPERATURE]:
        raise vol.Invalid(
            "minimum_above_target", path=[const.MINIMUM_INDOOR_TEMPERATURE]
        )
    if resolved[const.MAXIMUM_INDOOR_TEMPERATURE] < resolved[const.TARGET_TEMPERATURE]:
        raise vol.Invalid(
            "maximum_below_target", path=[const.MAXIMUM_INDOOR_TEMPERATURE]
        )
    if (
        resolved[const.LOWEST_SIMULATED_TEMPERATURE]
        >= resolved[const.HIGHEST_SIMULATED_TEMPERATURE]
    ):
        raise vol.Invalid(
            "lowest_above_highest", path=[const.LOWEST_SIMULATED_TEMPERATURE]
        )
    coldest = coldest_for_supply(
        resolved[const.HEAT_CURVE_SLOPE],
        resolved[const.HEAT_CURVE_INTERCEPT],
        resolved[const.MAXIMUM_SUPPLY_TEMPERATURE],
    )
    if coldest is not None and coldest >= resolved[const.HIGHEST_SIMULATED_TEMPERATURE]:
        # The curve asks for more than the heat pump makes even at the warmest
        # temperature the plan may send, so no temperature is left to send.
        raise vol.Invalid(
            "supply_limit_above_highest", path=[const.MAXIMUM_SUPPLY_TEMPERATURE]
        )

    return merged
