from typing import Any

from .models import ElectricityPriceData, ForecastPoint


class ControllerState:
    """Holds the current state of the controller."""

    def __init__(self):
        self.timestamps: list[str] = []
        self.simulated_outdoor_temperatures: list[dict[str, Any]] | None = None
        self.actual_outdoor_temperature: float | None = None
        self.indoor_temperature: float | None = None
        # Indoor sensors that have stayed below the lowest allowed (see
        # indoor.ColdRooms). While there are any, the plan holds back no heat.
        self.cold_rooms: tuple[str, ...] = ()
        self.projected_indoor_temperature: list[dict[str, Any]] | None = None
        self.projected_thermal_power: list[dict[str, Any]] | None = None
        self.outdoor_temperature_offsets: list[dict[str, Any]] | None = None
        self.computation_time: float | None = None
        # Floor slab temperatures, only with floor heating.
        self.projected_floor_temperature: list[dict[str, Any]] | None = None
        # Whether the heat pump follows its input, from the supply water.
        self.supply_status: str | None = None
        # The outdoor temperature whose heat the measured supply water stood
        # for since the last plan, while it plausibly all went to heating the
        # house. None without a supply sensor or when it did something else.
        self.delivered_outdoor_temperature: float | None = None
        # Heat the model does not explain (W), learned from the indoor sensor.
        self.unexplained_heat: float | None = None
        # Measured minus predicted indoor temperature over the last window.
        self.prediction_residual: float | None = None
        # Whether the last window was learned from; None before the first.
        self.model_learning: bool | None = None
        # Start and end of the last window the estimator closed.
        self.learning_window: tuple[float, float] | None = None
        self.electricity_price: list[ElectricityPriceData] = []
        # Whether the last plan followed electricity prices. False when price
        # control is off or prices were missing; None before the first plan.
        self.priced: bool | None = None
        # Paused with the Enabled switch: Kompromiss still plans, but the heat
        # pump gets the real outdoor temperature.
        self.paused: bool = False
        # Whether the heat pump has had the real outdoor temperature since the
        # last plan because Kompromiss was paused. Lags `paused` by one plan,
        # so the estimator judges each interval by what was really sent.
        self.handed_back: bool = False
        # Hourly outdoor forecast from the weather entity; empty without one.
        self.outdoor_forecast: list[ForecastPoint] = []
        # Outdoor temperature the plan expected for each step. None when the
        # plan had no forecast and held today's reading.
        self.projected_outdoor_temperature: list[dict[str, Any]] | None = None

    def is_valid(self) -> bool:
        """Check if the state has valid temperature readings."""
        return (
            self.actual_outdoor_temperature is not None
            and self.indoor_temperature is not None
        )
