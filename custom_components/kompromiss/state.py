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
        # The heat the plan expects from the heat pump in each step, in
        # percent of what holds the target at today's outdoor temperature.
        self.projected_heat: list[dict[str, Any]] | None = None
        self.outdoor_temperature_offsets: list[dict[str, Any]] | None = None
        self.computation_time: float | None = None
        # The emitter's temperature in each step: the radiators, or the floor
        # slab with floor heating. No sensor measures it; the filter does.
        self.projected_emitter_temperature: list[dict[str, Any]] | None = None
        # The supply water the plan expects in each step.
        self.projected_supply_temperature: list[dict[str, Any]] | None = None
        # Whether the heat pump follows its input, from the supply water.
        self.supply_status: str | None = None
        # The mean measured supply water since the last plan while the heat
        # pump heated the house, whether it looked like space heating
        # throughout, and the share of that time that went to hot water
        # instead. None without a supply sensor or readings.
        self.delivered_supply: float | None = None
        self.supply_trusted: bool = True
        self.hot_water: float | None = None
        # What the filter and the fit know about the house now; see
        # MPCRegulator.learning.
        self.learning: dict[str, Any] | None = None
        # How much cheaper the plan is than one for comfort alone, as a share
        # of that plan's electricity cost; None without prices.
        self.plan_savings: float | None = None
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
