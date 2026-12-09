from typing import Any

from .models import ElectricityPriceData, ForecastPoint


class ControllerState:
    def __init__(self):
        self.timestamps: list[str] = []
        self.simulated_outdoor_temperatures: list[dict[str, Any]] | None = None
        self.actual_outdoor_temperature: float | None = None
        self.indoor_temperature: float | None = None
        self.cold_rooms: tuple[str, ...] = ()
        self.projected_indoor_temperature: list[dict[str, Any]] | None = None
        self.projected_heat: list[dict[str, Any]] | None = None
        self.outdoor_temperature_offsets: list[dict[str, Any]] | None = None
        self.computation_time: float | None = None
        self.projected_emitter_temperature: list[dict[str, Any]] | None = None
        self.projected_supply_temperature: list[dict[str, Any]] | None = None
        self.supply_status: str | None = None
        self.delivered_supply: float | None = None
        self.supply_trusted: bool = True
        self.hot_water: float | None = None
        self.learning: dict[str, Any] | None = None
        self.plan_savings: float | None = None
        self.electricity_price: list[ElectricityPriceData] = []
        self.priced: bool | None = None
        self.paused: bool = False
        self.handed_back: bool = False
        self.outdoor_forecast: list[ForecastPoint] = []
        self.projected_outdoor_temperature: list[dict[str, Any]] | None = None

    def is_valid(self) -> bool:
        return (
            self.actual_outdoor_temperature is not None
            and self.indoor_temperature is not None
        )
