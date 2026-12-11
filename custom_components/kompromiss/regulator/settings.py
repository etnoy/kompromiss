from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass, fields, replace
from typing import Any

from ..const import (
    DEFAULT_ELECTRICITY_PRICE_ENABLED,
    DEFAULT_HEAT_CURVE_INTERCEPT,
    DEFAULT_HEAT_CURVE_SLOPE,
    DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
    DEFAULT_LEARNING_GATE,
    DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
    DEFAULT_MAXIMUM_INDOOR_TEMPERATURE,
    DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE,
    DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
    DEFAULT_OUTDOOR_RAMP_LIMIT,
    DEFAULT_PREDICTION_HORIZON,
    DEFAULT_SAVINGS,
    DEFAULT_TARGET_TEMPERATURE,
    DEFAULT_TIME_STEP,
)
from .identify import SupplyCurve
from .planner import PlannerSettings


@dataclass(frozen=True)
class MPCSettings:
    heat_curve_slope: float = float(DEFAULT_HEAT_CURVE_SLOPE)
    heat_curve_intercept: float = float(DEFAULT_HEAT_CURVE_INTERCEPT)
    maximum_supply_temperature: float = float(DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE)

    target_temperature: float = float(DEFAULT_TARGET_TEMPERATURE)
    minimum_indoor_temperature: float = float(DEFAULT_MINIMUM_INDOOR_TEMPERATURE)
    maximum_indoor_temperature: float = float(DEFAULT_MAXIMUM_INDOOR_TEMPERATURE)

    prediction_horizon: int = int(DEFAULT_PREDICTION_HORIZON)
    time_step: float = float(DEFAULT_TIME_STEP)
    outdoor_ramp_limit: float = float(DEFAULT_OUTDOOR_RAMP_LIMIT)
    lowest_simulated_temperature: float = float(DEFAULT_LOWEST_SIMULATED_TEMPERATURE)
    highest_simulated_temperature: float = float(DEFAULT_HIGHEST_SIMULATED_TEMPERATURE)

    savings: float = float(DEFAULT_SAVINGS)
    electricity_price_enabled: bool = bool(DEFAULT_ELECTRICITY_PRICE_ENABLED)
    learning_gate: bool = bool(DEFAULT_LEARNING_GATE)

    def with_options(self, options: Mapping[str, Any]) -> MPCSettings:
        changes = {
            setting.name: type(setting.default)(options[setting.name])
            for setting in fields(self)
            if setting.name in options
        }
        return replace(self, **changes)

    @property
    def curve(self) -> SupplyCurve:
        return SupplyCurve(self.heat_curve_slope, self.heat_curve_intercept, "settings")

    @property
    def comfort_margin(self) -> float:
        return max(self.target_temperature - self.minimum_indoor_temperature, 0.0)

    @property
    def hours(self) -> float:
        return self.time_step / 3600

    def reach(self, elapsed: float) -> float:
        return self.outdoor_ramp_limit * min(max(elapsed, 0.0) / self.time_step, 1.0)

    def bounds(self) -> tuple[float, float]:
        lowest = self.lowest_simulated_temperature
        highest = min(self.highest_simulated_temperature, self.target_temperature)
        if lowest > highest:
            raise RuntimeError(
                "No simulated outdoor temperature fits the configured range "
                f"({self.lowest_simulated_temperature} to "
                f"{self.highest_simulated_temperature} °C) below the target"
            )
        return lowest, highest

    def planner(self) -> PlannerSettings:
        return PlannerSettings(
            time_step=self.time_step,
            minimum=self.minimum_indoor_temperature,
            maximum=self.maximum_indoor_temperature,
            target=self.target_temperature,
            ramp=self.outdoor_ramp_limit,
        )
