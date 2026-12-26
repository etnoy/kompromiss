from __future__ import annotations

import logging
import math
import time
from collections.abc import Callable, Mapping
from dataclasses import replace
from typing import Any, Final

from ..const import (
    ADDON_DETECTION,
    DEFAULT_ADDON_DETECTION,
    DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
    MINIMUM_INDOOR_TEMPERATURE,
)
from ..contracts import Sources
from ..models import OutputCommand, OutputSource, Plan, PlanInputs, Readings
from ..regulator.efficiency import Electricity
from ..regulator.mpc import MPCRegulator
from .compressor_check import CompressorCheck, Sample, levels
from .forecast import WeatherForecast
from .held import PowerRunning
from .indoor import Thermometers
from .instruments import Instruments
from .meter import MeterCheck
from .price_feed import PriceFeed
from .readiness import sensors_step, step
from .reported import ReportedCheck
from .sensors import Sensors
from .stuck import StuckSensors
from .supply import SupplyReading, SupplyStatus
from .water import WaterMonitor

_LOGGER: Final = logging.getLogger(__name__)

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


class PlanningService:
    def __init__(
        self,
        sources: Sources,
        sensors: Sensors | None = None,
        *,
        regulator: MPCRegulator | None = None,
        clock: Callable[[], float] = _now,
    ) -> None:
        self._entities = sources.entities
        self._learned_model = sources.learned_model
        self._clock = clock
        self.regulator = regulator or MPCRegulator(clock=clock)
        self.instruments = Instruments(sources.entities)
        self.weather = WeatherForecast(sources.weather)
        self.thermometers = Thermometers(sources.entities, self.weather.current)
        self.prices = PriceFeed(sources.prices)
        self.reported = ReportedCheck()
        self.meter = MeterCheck()
        self.compressor_check = CompressorCheck()
        self.power_running = PowerRunning()
        self.stuck = StuckSensors()
        self.water = WaterMonitor()
        self.plan: Plan | None = None
        self.inputs: PlanInputs | None = None
        self.minimum_indoor_temperature = DEFAULT_MINIMUM_INDOOR_TEMPERATURE
        self.addon_detection = bool(DEFAULT_ADDON_DETECTION)
        self.enabled = True
        self.handed_back = False
        self.planned: float | None = None
        self.solved_at: float | None = None
        self._plan_error: str | None = None
        self._stored_at: float | None = None
        self._told: tuple[float, float] | None = None
        self._rewire(sensors or Sensors())

    @property
    def sensors(self) -> Sensors:
        return self.instruments.sensors

    @property
    def told(self) -> float | None:
        return self._told[1] if self._told else None

    @property
    def readings(self) -> Readings:
        return self.thermometers.readings

    def readiness(self, loaded: bool) -> list[dict[str, Any]]:
        sensors = self.sensors
        steps = [
            sensors_step(self._entities, "outdoor_sensor", sensors.outdoor, loaded),
            sensors_step(self._entities, "indoor_sensor", sensors.indoor, loaded),
        ]
        if self.prices.enabled:
            steps.append(step("prices", self.prices.status(), error=self.prices.error))
        if self._plan_error is not None:
            status = "failed"
        else:
            status = "done" if self.solved_at is not None else "waiting"
        steps.append(step("plan", status, error=self._plan_error))
        return steps

    def set_sensors(
        self, outdoor: list[str], indoor: list[str], names: Mapping[str, str]
    ) -> None:
        self._rewire(
            replace(
                self.sensors,
                outdoor=tuple(outdoor),
                indoor=tuple(indoor),
                names=tuple(names.items()),
            )
        )

    def apply_options(self, options: Mapping[str, Any]) -> None:
        self.regulator.apply_options(options)
        self.minimum_indoor_temperature = float(
            options.get(MINIMUM_INDOOR_TEMPERATURE, self.minimum_indoor_temperature)
        )
        self.addon_detection = bool(options.get(ADDON_DETECTION, self.addon_detection))
        sensors = self.sensors.with_options(options)
        self._bind_house(sensors)
        self._rewire(sensors)
        self.prices.configure(
            bool(options.get(ELECTRICITY_PRICE_ENABLED, self.prices.enabled)),
            str(options.get(ELECTRICITY_PRICE_SOURCE, self.prices.source_id)).strip(),
        )

    def _bind_house(self, sensors: Sensors) -> None:
        house = self.regulator.house
        house.use_water_sensor(sensors.water)
        if sensors.setpoint != self.sensors.setpoint:
            house.forget_setpoint_curve()
        house.use_power_sensors(sensors.power)
        house.use_addon_heaters(sensors.addon)
        house.compressor.use(sensors.compressor)

    def _rewire(self, sensors: Sensors) -> None:
        curve = self.regulator.base_curve
        self.water.rewire(self.sensors, sensors, (curve.slope, curve.intercept))
        if sensors.power != self.sensors.power:
            self.meter.reset()
            self.power_running.reset()
        if (sensors.power, sensors.compressor, sensors.addon) != (
            self.sensors.power,
            self.sensors.compressor,
            self.sensors.addon,
        ):
            self.compressor_check.reset()
        self.stuck.rewire(self.sensors, sensors)
        if sensors.reported != self.reported.entity_id:
            self.reported.entity_id = sensors.reported
            self.reported.reset()
        self.weather.set_entity(sensors.weather)
        self.thermometers.watch(sensors.outdoor, sensors.indoor)
        self.thermometers.names = dict(sensors.names)
        self.instruments.sensors = sensors

    def _follow_curve(self) -> None:
        curve = self.regulator.base_curve
        self.water.supply.curve = (curve.slope, curve.intercept)

    async def async_restore(self) -> None:
        stored = await self._learned_model.async_load()
        if stored is None:
            return
        self.regulator.house.restore(stored)
        self._bind_house(self.sensors)
        self._follow_curve()
        self._told = kept_told(stored.get("told"), self._clock())

    async def async_apply_electricity(self, electricity: Electricity) -> None:
        self.regulator.house.electricity = electricity
        await self._async_store_learned(force=True)

    async def async_apply_fit(self, result: dict[str, Any]) -> bool:
        changed = self.regulator.house.apply_fit(result)
        self._follow_curve()
        await self._async_store_learned(force=True)
        return changed

    async def async_clear_learned(self) -> None:
        self.regulator.house.clear()
        self._follow_curve()
        await self._async_store_learned(force=True)

    async def async_store_told(self) -> None:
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
        saved = self.regulator.house.saved()
        await self._learned_model.async_save(saved | {"told": told})

    async def async_plan(self) -> OutputCommand:
        if await self._async_try_plan() and self.enabled and self.plan is not None:
            self.planned = self.plan.sent[0]
            return self._tell(OutputCommand(self.planned, OutputSource.PLAN))
        self.planned = None
        if not self.enabled:
            return self._tell(self.fallback())
        return self._tell(self._ramped(self.fallback()))

    def fallback(self) -> OutputCommand:
        return OutputCommand(
            self.thermometers.outdoor(self._clock()), OutputSource.FALLBACK
        )

    def _ramped(self, command: OutputCommand) -> OutputCommand:
        if command.value is None or self._told is None:
            return command
        told_at, told = self._told
        reach = self.regulator.settings.reach(self._clock() - told_at)
        value = min(told + reach, max(told - reach, command.value))
        return OutputCommand(value, command.source)

    def _tell(self, command: OutputCommand) -> OutputCommand:
        self._told = None if command.value is None else (self._clock(), command.value)
        return command

    def take_readings(self) -> bool:
        return self.thermometers.take(self._clock(), self.minimum_indoor_temperature)

    def update_reported(self, expected: float | None) -> bool:
        before = (self.reported.status(self._clock()), self.reported.value)
        self.reported.update(
            self._clock(), self.instruments.value(self.reported.entity_id), expected
        )
        return (self.reported.status(self._clock()), self.reported.value) != before

    def update_checks(self) -> None:
        now = self._clock()
        instruments = self.instruments
        sensors = self.sensors
        machine = self._machine_running()
        reading = instruments.compressor_reading
        self.meter.update(
            now,
            instruments.power_readings,
            running=bool(machine),
            water=instruments.water,
        )
        house = self.regulator.house
        heaters = bool(sensors.addon)
        self.compressor_check.update(
            now,
            Sample(
                reading=reading,
                share=house.compressor.share_of(reading),
                power=instruments.power,
                addon=instruments.addon_stages,
                heaters=heaters,
            ),
            levels(house.electricity, heaters),
            frozen=self.meter.frozen(now),
        )
        power = self.power_running.update(instruments.power)
        running = machine if sensors.compressor or sensors.addon else power
        self.stuck.update(
            now,
            instruments,
            running=running,
            indoor=self.readings.indoor,
            expected=self._expected_setpoint(),
        )

    def _machine_running(self) -> bool | None:
        readings = [
            reading
            for reading in (
                self.instruments.compressor_reading,
                self.instruments.addon_stages,
            )
            if reading is not None
        ]
        return any(reading > 0 for reading in readings) if readings else None

    def _expected_setpoint(self) -> float | None:
        curve = self.regulator.base_curve
        if curve.source != "setpoint":
            return None
        if self.sensors.reported:
            outdoor = self.instruments.value(self.sensors.reported)
        else:
            outdoor = self.told
        return None if outdoor is None else float(curve(outdoor))

    def update_supply(self) -> bool:
        return self.water.news(self._observe_water(self._clock()))

    def update_tank(self) -> bool:
        return self.water.update_tank(self._clock(), self.instruments.tank)

    def update_addon(self) -> float | None:
        value = self.instruments.addon_stages
        self.water.addon.update(self._clock(), value)
        return value

    def update_compressor(self) -> float | None:
        value = self.instruments.compressor_reading
        self.water.compressor.update(self._clock(), value)
        return value

    def _observe_water(self, now: float) -> SupplyStatus:
        if self.handed_back:
            sent = self.readings.outdoor
        else:
            sent = self.plan.sent[0] if self.plan is not None else None
        instruments = self.instruments
        reading = SupplyReading(
            measured=instruments.water,
            sent=sent,
            outdoor=self.readings.outdoor,
            setpoint=instruments.setpoint,
            return_water=instruments.return_water if self.sensors.supply else None,
        )
        return self.water.observe(now, reading, instruments.tank)

    async def _async_try_plan(self) -> bool:
        self.take_readings()
        readings = self.readings
        if readings.outdoor is None or readings.indoor is None:
            _LOGGER.debug("Readings are missing, skipping the plan")
            return False

        now = self._clock()
        prices = await self.prices.async_refresh(now)
        if self.weather.due(now):
            await self.weather.async_refresh(now)
        self._observe_water(now)
        self.update_addon()
        self.update_compressor()
        self.inputs = PlanInputs(
            outdoor=readings.outdoor,
            indoor=readings.indoor,
            cold_room=bool(readings.cold_rooms),
            told=self._told,
            handed_back=self.handed_back,
            prices=tuple(prices),
            forecast=tuple(self.weather.points),
            delivery=self.water.take(now),
        )
        try:
            self.plan = await self.regulator.async_plan(self.inputs)
        except (ArithmeticError, RuntimeError, TypeError, ValueError) as err:
            _LOGGER.exception("Kompromiss could not make a plan")
            self._plan_error = str(err) or type(err).__name__
            return False
        self.solved_at = self._clock()
        self._plan_error = None
        await self._async_store_learned()
        self.handed_back = not self.enabled
        self._observe_water(self.solved_at)
        return bool(self.plan.sent)
