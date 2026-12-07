from typing import Any

from .electricity import ElectricityPriceData


class ControllerState:
    """Holds the current state of the controller."""

    def __init__(self):
        self.timestamps: list[str] = []
        self.simulated_outdoor_temperatures: list[dict[str, Any]] | None = None
        self.actual_outdoor_temperature: float | None = None
        self.indoor_temperature: float | None = None
        self.projected_indoor_temperature: list[dict[str, Any]] | None = None
        self.projected_thermal_power: list[dict[str, Any]] | None = None
        self.outdoor_temperature_offsets: list[dict[str, Any]] | None = None
        self.computation_time: float | None = None
        # Floor slab temperatures, only with floor heating.
        self.projected_floor_temperature: list[dict[str, Any]] | None = None
        # Whether the heat pump follows its input, from the supply water.
        self.supply_status: str | None = None
        # Heat the model does not explain (W), learned from the indoor sensor.
        self.unexplained_heat: float | None = None
        # Measured minus predicted indoor temperature over the last window.
        self.prediction_residual: float | None = None
        # Whether the last window was learned from.
        self.model_learning: bool | None = None
        self.electricity_price: list[ElectricityPriceData] = []

    def is_valid(self) -> bool:
        """Check if the state has valid temperature readings."""
        return (
            self.actual_outdoor_temperature is not None
            and self.indoor_temperature is not None
        )
