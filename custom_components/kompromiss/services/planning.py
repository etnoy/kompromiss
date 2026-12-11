from __future__ import annotations

import logging
import math
import time
from collections.abc import Callable
from datetime import UTC, datetime
from typing import Any, Final

from ..const import (
    ADDON_HEATERS,
    COMPRESSOR_SENSOR,
    DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
    ELECTRICITY_PRICE_UPDATE_INTERVAL,
    HEATING_SETPOINT_SENSOR,
    HOT_WATER_TANK_SENSOR,
    MINIMUM_INDOOR_TEMPERATURE,
    POWER_SENSORS,
    REPORTED_TEMPERATURE_SENSOR,
    RETURN_TEMPERATURE_SENSOR,
    SENSOR_GRACE_PERIOD,
    SUPPLY_TEMPERATURE_SENSOR,
    WEATHER_ENTITY,
)
from ..contracts import (
    EntityReader,
    LearnedModelStore,
    PriceReader,
    WeatherReader,
)
from ..error import PriceError
from ..models import (
    ControllerState,
    OutputCommand,
    OutputSource,
    PriceSource,
    TrackedEntities,
)
from ..price_data import ended
from ..regulator.efficiency import Electricity
from ..regulator.mpc import MPCRegulator
from .addon import stages
from .forecast import WeatherForecast
from .indoor import ColdRooms, combine, outlier
from .reported import ReportedCheck
from .supply import SupplyMonitor, SupplyStatus
from .tank import TankMonitor
from .timed import TimeWeightedMean

_LOGGER: Final = logging.getLogger(__name__)

_SUPPLY_NEWS: Final = 0.5
STORE_INTERVAL: Final = 15 * 60
TOLD_KEPT: Final = 3600.0


def _now() -> float:
    # Looked up on each call, so tests that freeze time.time reach it.
    return time.time()


def kept_told(saved: object, now: float) -> tuple[float, float] | None:
    if not isinstance(saved, (list, tuple)) or len(saved) != 2:
        return None
    try:
        told_at, value = float(saved[0]), float(saved[1])
    except (TypeError, ValueError):
        return None
    if not (math.isfinite(told_at) and math.isfinite(value)):
        return None
    if not 0 <= now - told_at <= TOLD_KEPT:
        return None
    return told_at, value


def power_sensor_ids(value: object) -> tuple[str, ...]:
    if isinstance(value, (list, tuple)):
        parts = [str(part) for part in value]
    else:
        parts = str(value or "").split(",")
    found: list[str] = []
    for part in parts:
        entity_id = part.strip()
        if entity_id and entity_id not in found:
            found.append(entity_id)
    return tuple(found)


def _step(step: str, status: str, **details: str | None) -> dict[str, Any]:
    return {
        "step": step,
        "status": status,
        "entity_id": None,
        "name": None,
        "state": None,
        "error": None,
    } | details


class PlanningService:  # pylint: disable=too-many-public-methods
    def __init__(  # pylint: disable=too-many-arguments
        self,
        entities: EntityReader,
        prices: PriceReader,
        weather: WeatherReader,
        outdoor_entity_ids: list[str],
        indoor_entity_ids: list[str],
        *,
        learned_model: LearnedModelStore,
        regulator: MPCRegulator | None = None,
        clock: Callable[[], float] = _now,
    ) -> None:
        self._entities = entities
        self._prices = prices
        self._learned_model = learned_model
        self._stored_at: float | None = None
        self._clock = clock
        self._regulator = regulator or MPCRegulator(clock=clock)
        self._outdoor_entity_ids = list(outdoor_entity_ids)
        self._indoor_entity_ids = list(indoor_entity_ids)
        self._outdoor_readings: dict[str, float | None] = {}
        self._indoor_readings: dict[str, float | None] = {}
        self._minimum_indoor = DEFAULT_MINIMUM_INDOOR_TEMPERATURE
        self._cold_rooms = ColdRooms()
        self._held: dict[str, tuple[float, float]] = {}
        self._told: tuple[float, float] | None = None
        self._state = ControllerState()
        self._enabled = True
        self._price_control_enabled = False
        self._price_source = ""
        self._price_last_updated_at: float | None = None
        self._price_error: str | None = None
        self._solved_at: float | None = None
        self._plan_error: str | None = None
        self._planned: float | None = None
        self._supply_entity_id: str | None = None
        self._return_entity_id: str | None = None
        self._setpoint_entity_id: str | None = None
        self._power_entity_ids: tuple[str, ...] = ()
        self._tank_entity_id: str | None = None
        self._addon_entity_ids: tuple[str, ...] = ()
        self._addon = TimeWeightedMean()
        self._compressor_entity_id: str | None = None
        self._compressor = TimeWeightedMean()
        self._supply = SupplyMonitor()
        self._tank = TankMonitor()
        self._supply_notified: tuple[SupplyStatus, float | None] | None = None
        self.reported = ReportedCheck()
        self.weather = WeatherForecast(weather)

    @property
    def state(self) -> ControllerState:
        return self._state

    @property
    def solved_at(self) -> float | None:
        return self._solved_at

    @property
    def enabled(self) -> bool:
        return self._enabled

    @property
    def planned(self) -> float | None:
        return self._planned

    @property
    def told(self) -> float | None:
        return self._told[1] if self._told else None

    @property
    def time_step(self) -> float:
        return self._regulator.time_step

    def heat_for(self, told: float) -> float | None:
        return self._regulator.heat_for(told)

    @property
    def regulator(self) -> MPCRegulator:
        return self._regulator

    def learning(self) -> dict[str, Any]:
        return self._regulator.learning()

    async def async_apply_electricity(self, electricity: Electricity) -> None:
        await self._regulator.async_apply_electricity(electricity)
        self._state.learning = self._regulator.learning()
        await self._async_store_learned(force=True)

    async def async_apply_fit(self, result: dict[str, Any]) -> bool:
        changed = await self._regulator.async_apply_fit(result)
        curve = self._regulator.base_curve
        self._supply.curve = (curve.slope, curve.intercept)
        self._state.learning = self._regulator.learning()
        await self._async_store_learned(force=True)
        return changed

    def set_confidence(self, confidence: float, probe: bool) -> None:
        self._regulator.set_confidence(confidence, probe)

    def set_margin(self, margin: float) -> None:
        self._regulator.set_margin(margin)

    @property
    def price_control_enabled(self) -> bool:
        return self._price_control_enabled

    def price_source(self) -> PriceSource | None:
        return self._prices.source(self._price_source)

    def price_sources(self) -> list[PriceSource]:
        return self._prices.sources()

    @property
    def outdoor_temperature_entity_ids(self) -> list[str]:
        return list(self._outdoor_entity_ids)

    @property
    def indoor_temperature_entity_ids(self) -> list[str]:
        return list(self._indoor_entity_ids)

    @property
    def supply_temperature_entity_id(self) -> str | None:
        return self._supply_entity_id

    @property
    def return_temperature_entity_id(self) -> str | None:
        return self._return_entity_id

    @property
    def supply_temperature(self) -> float | None:
        return self._entities.value(self._supply_entity_id)

    @property
    def return_temperature(self) -> float | None:
        return self._entities.value(self._return_entity_id)

    @property
    def water_input(self) -> str | None:
        if self._supply_entity_id:
            return "supply"
        return "return" if self._return_entity_id else None

    @property
    def water_entity_id(self) -> str | None:
        return self._supply_entity_id or self._return_entity_id

    def water_rows(self, rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
        if self.water_input != "return":
            return rows
        return [row | {"supply": row.get("return")} for row in rows]

    @property
    def supply(self) -> SupplyMonitor:
        return self._supply

    @property
    def heating_setpoint_entity_id(self) -> str | None:
        return self._setpoint_entity_id

    @property
    def heating_setpoint(self) -> float | None:
        return self._entities.value(self._setpoint_entity_id)

    @property
    def power_entity_ids(self) -> tuple[str, ...]:
        return self._power_entity_ids

    @property
    def power_scales(self) -> dict[str, float]:
        scales = {
            entity_id: self._entities.watt_scale(entity_id)
            for entity_id in self._power_entity_ids
        }
        return {
            entity_id: scale for entity_id, scale in scales.items() if scale is not None
        }

    @property
    def power(self) -> float | None:
        if not self._power_entity_ids:
            return None
        readings = [
            self._entities.watts(entity_id) for entity_id in self._power_entity_ids
        ]
        if any(reading is None for reading in readings):
            return None
        return float(sum(readings))

    @property
    def addon_entity_ids(self) -> tuple[str, ...]:
        return self._addon_entity_ids

    @property
    def addon_stages(self) -> float | None:
        if not self._addon_entity_ids:
            return None
        return stages(
            reading.state if reading else None
            for reading in map(self._entities.reading, self._addon_entity_ids)
        )

    def addon_heaters(self) -> list[dict[str, Any]]:
        heaters = []
        for entity_id in self._addon_entity_ids:
            reading = self._entities.reading(entity_id)
            heaters.append(
                {
                    "entity_id": entity_id,
                    "name": reading.name if reading else None,
                    "state": reading.state if reading else None,
                }
            )
        return heaters

    def update_addon(self) -> float | None:
        value = self.addon_stages
        self._addon.update(self._clock(), value)
        return value

    @property
    def compressor_entity_id(self) -> str | None:
        return self._compressor_entity_id

    @property
    def compressor_reading(self) -> float | None:
        if self._compressor_entity_id is None:
            return None
        return self._entities.compressor_reading(self._compressor_entity_id)

    def compressor(self) -> dict[str, Any] | None:
        if self._compressor_entity_id is None:
            return None
        reading = self._entities.reading(self._compressor_entity_id)
        return {
            "entity_id": self._compressor_entity_id,
            "name": reading.name if reading else None,
            "state": reading.state if reading else None,
            "unit": reading.unit if reading else None,
            "reading": self.compressor_reading,
            "share": self._regulator.compressor_share(self.compressor_reading),
        }

    def update_compressor(self) -> float | None:
        value = self.compressor_reading
        self._compressor.update(self._clock(), value)
        return value

    @property
    def tank_entity_id(self) -> str | None:
        return self._tank_entity_id

    @property
    def tank_temperature(self) -> float | None:
        return self._entities.value(self._tank_entity_id)

    def tank_heating(self) -> bool | None:
        if self._tank_entity_id is None:
            return None
        return self._tank.heating(self._clock())

    def update_tank(self) -> bool:
        if self._tank_entity_id is None:
            return False
        now = self._clock()
        before = self._tank.heating(now)
        self._tank.update(now, self.tank_temperature)
        return self._tank.heating(now) != before

    def supply_status(self) -> SupplyStatus:
        return self._supply.status(self._clock(), self.water_entity_id is not None)

    def tracked_entities(self) -> TrackedEntities:
        return TrackedEntities(
            planning=tuple(
                entity_id
                for entity_id in (*self._outdoor_entity_ids, *self._indoor_entity_ids)
                if entity_id
            ),
            supply=self._supply_entity_id,
            return_water=self._return_entity_id,
            reported=self.reported.entity_id,
            weather=self.weather.entity_id,
            setpoint=self._setpoint_entity_id,
            power=self._power_entity_ids,
            tank=self._tank_entity_id,
            addon=self._addon_entity_ids,
            compressor=self._compressor_entity_id,
        )

    def indoor_sensors(self) -> list[dict[str, Any]]:
        cold = self._state.cold_rooms
        return [
            sensor | {"too_cold": sensor["entity_id"] in cold}
            for sensor in self._sensors(
                self._indoor_entity_ids,
                self._indoor_readings,
                self._state.indoor_temperature,
            )
        ]

    def outdoor_sensors(self) -> list[dict[str, Any]]:
        return self._sensors(
            self._outdoor_entity_ids,
            self._outdoor_readings,
            self._state.actual_outdoor_temperature,
        )

    def _sensors(
        self,
        entity_ids: list[str],
        readings: dict[str, float | None],
        middle: float | None,
    ) -> list[dict[str, Any]]:
        sensors = []
        for entity_id in entity_ids:
            reading = self._entities.reading(entity_id)
            value = readings.get(entity_id)
            sensors.append(
                {
                    "entity_id": entity_id,
                    "name": reading.name if reading else None,
                    "value": value,
                    "outlier": outlier(value, middle),
                }
            )
        return sensors

    def cold_room_names(self) -> list[str]:
        return [self._name(entity_id) for entity_id in self._state.cold_rooms]

    @property
    def minimum_indoor_temperature(self) -> float:
        return self._minimum_indoor

    def silent_indoor_sensors(self) -> list[str]:
        return self._silent(self._indoor_entity_ids)

    def silent_outdoor_sensors(self) -> list[str]:
        return self._silent(self._outdoor_entity_ids)

    def _silent(self, entity_ids: list[str]) -> list[str]:
        return [
            self._name(entity_id)
            for entity_id in entity_ids
            if self._entities.value(entity_id) is None
        ]

    def _name(self, entity_id: str) -> str:
        reading = self._entities.reading(entity_id)
        return reading.name if reading and reading.name else entity_id

    def readiness(self, loaded: bool) -> list[dict[str, Any]]:
        steps = [
            self._sensors_step("outdoor_sensor", self._outdoor_entity_ids, loaded),
            self._sensors_step("indoor_sensor", self._indoor_entity_ids, loaded),
        ]
        if self._price_control_enabled:
            if self._state.electricity_price:
                status = "done"
            elif self._price_last_updated_at is not None:
                status = "failed"
            else:
                status = "waiting"
            steps.append(_step("prices", status, error=self._price_error))
        if self._plan_error is not None:
            status = "failed"
        else:
            status = "done" if self._solved_at is not None else "waiting"
        steps.append(_step("plan", status, error=self._plan_error))
        return steps

    def _sensor_step(
        self, step: str, entity_id: str | None, loaded: bool
    ) -> dict[str, Any]:
        reading = self._entities.reading(entity_id)
        if reading is not None and reading.value is not None:
            status = "done"
        elif entity_id and reading is None and loaded:
            status = "failed"
        else:
            status = "waiting"
        return _step(
            step,
            status,
            entity_id=entity_id,
            name=reading.name if reading else None,
            state=reading.state if reading else None,
        )

    def _sensors_step(
        self, name: str, entity_ids: list[str], loaded: bool
    ) -> dict[str, Any]:
        steps = [self._sensor_step(name, entity_id, loaded) for entity_id in entity_ids]
        if not steps:
            return self._sensor_step(name, None, loaded)
        if any(step["status"] == "done" for step in steps):
            return _step(name, "done")
        if all(step["status"] == "failed" for step in steps):
            return steps[0]
        return next(step for step in steps if step["status"] == "waiting")

    def set_sensors(self, outdoor: list[str], indoor: list[str]) -> None:
        self._outdoor_entity_ids = list(outdoor)
        self._indoor_entity_ids = list(indoor)
        self._held.clear()

    def set_enabled(self, enabled: bool) -> None:
        self._enabled = enabled
        self._state.paused = not enabled

    def apply_options(self, options: dict) -> None:
        price_control_enabled = options.get(
            ELECTRICITY_PRICE_ENABLED, self._price_control_enabled
        )
        price_source = str(
            options.get(ELECTRICITY_PRICE_SOURCE, self._price_source)
        ).strip()

        self._regulator.update_parameters_from_options(options)
        self._minimum_indoor = float(
            options.get(MINIMUM_INDOOR_TEMPERATURE, self._minimum_indoor)
        )

        supply = options.get(SUPPLY_TEMPERATURE_SENSOR, self._supply_entity_id) or None
        return_water = (
            options.get(RETURN_TEMPERATURE_SENSOR, self._return_entity_id) or None
        )
        setpoint = (
            options.get(HEATING_SETPOINT_SENSOR, self._setpoint_entity_id) or None
        )
        self._regulator.use_water_sensor(supply or return_water)
        curve = self._regulator.base_curve
        heat_curve = (curve.slope, curve.intercept)
        if (supply, return_water, setpoint, heat_curve) != (
            self._supply_entity_id,
            self._return_entity_id,
            self._setpoint_entity_id,
            self._supply.curve,
        ):
            self._supply.reset()
            self._supply_notified = None
        self._supply_entity_id = supply
        self._return_entity_id = return_water
        self._setpoint_entity_id = setpoint
        self._supply.curve = heat_curve

        power = power_sensor_ids(options.get(POWER_SENSORS, self._power_entity_ids))
        self._regulator.use_power_sensors(power)
        self._power_entity_ids = power
        tank = options.get(HOT_WATER_TANK_SENSOR, self._tank_entity_id) or None
        if tank != self._tank_entity_id:
            self._tank.reset()
        self._tank_entity_id = tank
        addon = power_sensor_ids(options.get(ADDON_HEATERS, self._addon_entity_ids))
        self._regulator.use_addon_heaters(addon)
        if addon != self._addon_entity_ids:
            self._addon.reset()
        self._addon_entity_ids = addon
        compressor = options.get(COMPRESSOR_SENSOR, self._compressor_entity_id) or None
        self._regulator.use_compressor_sensor(compressor)
        if compressor != self._compressor_entity_id:
            self._compressor.reset()
        self._compressor_entity_id = compressor

        reported = (
            options.get(REPORTED_TEMPERATURE_SENSOR, self.reported.entity_id) or None
        )
        if reported != self.reported.entity_id:
            self.reported.entity_id = reported
            self.reported.reset()

        weather = options.get(WEATHER_ENTITY, self.weather.entity_id) or None
        if self.weather.set_entity(weather):
            self._state.outdoor_forecast = []

        if price_source != self._price_source:
            self._state.electricity_price = []
            self._price_last_updated_at = None
            self._price_error = None
        self._price_control_enabled = price_control_enabled
        self._price_source = price_source

    async def async_restore(self) -> None:
        stored = await self._learned_model.async_load()
        if stored is not None:
            self._regulator.restore_learned(stored)
            self._regulator.use_water_sensor(self.water_entity_id)
            self._regulator.use_power_sensors(self._power_entity_ids)
            self._regulator.use_addon_heaters(self._addon_entity_ids)
            self._regulator.use_compressor_sensor(self._compressor_entity_id)
            curve = self._regulator.base_curve
            self._supply.curve = (curve.slope, curve.intercept)
            self._told = kept_told(stored.get("told"), self._clock())

    def learned(self) -> dict[str, Any]:
        return self._regulator.learned()

    async def async_clear_learned(self) -> None:
        self._regulator.clear_learned()
        curve = self._regulator.base_curve
        self._supply.curve = (curve.slope, curve.intercept)
        await self._async_store_learned(force=True)

    async def _async_store_learned(self, *, force: bool = False) -> None:
        now = self._clock()
        if (
            not force
            and self._stored_at is not None
            and now - self._stored_at < STORE_INTERVAL
        ):
            return
        self._stored_at = now
        told = None if self._told is None else list(self._told)
        await self._learned_model.async_save(self._regulator.learned() | {"told": told})

    async def async_store_told(self) -> None:
        await self._async_store_learned(force=True)

    async def async_plan(self) -> OutputCommand:
        if await self._async_try_plan() and self._enabled:
            plan = self._state.simulated_outdoor_temperatures
            self._planned = float(plan[0]["temperature"])
            return self._tell(OutputCommand(self._planned, OutputSource.PLAN))
        self._planned = None
        if not self._enabled:
            return self._tell(self.fallback())
        return self._tell(self._ramped(self.fallback()))

    def fallback(self) -> OutputCommand:
        return OutputCommand(self._outdoor(), OutputSource.FALLBACK)

    def _outdoor(self) -> float | None:
        self._outdoor_readings = {
            entity_id: self._entities.value(entity_id)
            for entity_id in self._outdoor_entity_ids
        }
        return self._hold("outdoor", combine(self._outdoor_readings))

    def _hold(self, name: str, value: float | None) -> float | None:
        now = self._clock()
        if value is not None:
            self._held[name] = (now, value)
            return value
        held = self._held.get(name)
        if held is not None and now - held[0] <= SENSOR_GRACE_PERIOD:
            return held[1]
        return None

    def _ramped(self, command: OutputCommand) -> OutputCommand:
        if command.value is None or self._told is None:
            return command
        told_at, told = self._told
        reach = self._regulator.reach(self._clock() - told_at)
        value = min(told + reach, max(told - reach, command.value))
        return OutputCommand(value, command.source)

    def _tell(self, command: OutputCommand) -> OutputCommand:
        self._told = None if command.value is None else (self._clock(), command.value)
        return command

    def update_reported(self, expected: float | None) -> bool:
        before = (self.reported.status(self._clock()), self.reported.value)
        self.reported.update(
            self._clock(), self._entities.value(self.reported.entity_id), expected
        )
        return (self.reported.status(self._clock()), self.reported.value) != before

    def update_supply(self) -> bool:
        status = self._update_supply(self._clock())
        reading = self._supply.latest
        if self._supply_notified is not None:
            last_status, last_reading = self._supply_notified
            if (
                status is last_status
                and reading is not None
                and last_reading is not None
                and abs(reading - last_reading) < _SUPPLY_NEWS
            ):
                return False
        self._supply_notified = (status, reading)
        return True

    def _update_supply(self, now: float) -> SupplyStatus:
        plan = self._state.simulated_outdoor_temperatures
        if self._state.handed_back:
            sent = self._state.actual_outdoor_temperature
        else:
            sent = plan[0]["temperature"] if plan else None
        self._supply.update(
            now,
            self._entities.value(self.water_entity_id),
            sent,
            self._state.actual_outdoor_temperature,
            setpoint=self.heating_setpoint,
            return_water=self.return_temperature if self._supply_entity_id else None,
            tank_heating=self._tank_heating_at(now),
        )
        status = self._supply.status(now, self.water_entity_id is not None)
        self._state.supply_status = status
        return status

    def _tank_heating_at(self, now: float) -> bool:
        if self._tank_entity_id is None:
            return False
        self._tank.update(now, self.tank_temperature)
        return self._tank.heating(now)

    def take_readings(self) -> bool:
        before = (self._state.is_valid(), self._state.cold_rooms)
        self._state.actual_outdoor_temperature = self._outdoor()
        self._indoor_readings = {
            entity_id: self._entities.value(entity_id)
            for entity_id in self._indoor_entity_ids
        }
        self._state.indoor_temperature = self._hold(
            "indoor", combine(self._indoor_readings)
        )
        self._cold_rooms.update(
            self._clock(), self._indoor_readings, self._minimum_indoor
        )
        self._state.cold_rooms = self._cold_rooms.rooms
        return (self._state.is_valid(), self._state.cold_rooms) != before

    async def _async_try_plan(self) -> bool:
        self.take_readings()
        self._state.paused = not self._enabled
        if not self._state.is_valid():
            _LOGGER.debug("Readings are missing, skipping the plan")
            return False

        now = self._clock()
        if self._price_control_enabled and (
            not self._state.electricity_price
            or self._price_last_updated_at is None
            or now - self._price_last_updated_at >= ELECTRICITY_PRICE_UPDATE_INTERVAL
        ):
            await self._async_update_prices()
        moment = datetime.fromtimestamp(now, UTC)
        self._state.electricity_price = [
            point for point in self._state.electricity_price if not ended(point, moment)
        ]

        if self.weather.due(now):
            await self.weather.async_refresh(now)
        self._state.outdoor_forecast = self.weather.points

        self._update_supply(now)
        interval = self._supply.take_interval()
        hot_water = interval.hot_water
        tank_share = (
            self._tank.take_share(now) if self._tank_entity_id is not None else None
        )
        if tank_share is not None:
            hot_water = tank_share if hot_water is None else max(hot_water, tank_share)
        self._state.delivered_supply = interval.supply
        self._state.delivered_setpoint = (
            None
            if self._state.supply_status is SupplyStatus.COLDER
            else interval.setpoint
        )
        self._state.supply_trusted = interval.plausible and not tank_share
        self._state.hot_water = hot_water
        self.update_addon()
        self._state.addon = self._addon.take_mean(now)
        self.update_compressor()
        self._state.compressor = self._compressor.take_mean(now)
        self._regulator.set_state(self._state)
        self._regulator.set_told(self._told)
        try:
            await self._regulator.async_regulate()
        except (ArithmeticError, RuntimeError, TypeError, ValueError) as err:
            _LOGGER.exception("Kompromiss could not make a plan")
            self._plan_error = str(err) or type(err).__name__
            return False
        self._state = self._regulator.get_state()
        self._solved_at = self._clock()
        self._plan_error = None
        await self._async_store_learned()
        self._state.handed_back = not self._enabled
        self._update_supply(self._solved_at)
        return bool(self._state.simulated_outdoor_temperatures)

    async def _async_update_prices(self) -> None:
        try:
            self._state.electricity_price = await self._prices.async_next_24h(
                self._price_source
            )
            if not self._state.electricity_price:
                _LOGGER.error("No electricity price data was fetched")
            self._price_error = None
        except PriceError as err:
            _LOGGER.error("Failed to fetch electricity price data: %s", err)
            self._state.electricity_price = []
            self._price_error = str(err)
        self._price_last_updated_at = self._clock()
