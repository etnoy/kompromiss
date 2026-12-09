"""Make the plan and decide what the heat pump should be told.

The service reads the sensors and prices through repositories, runs the
regulator and keeps the result. It does not send anything or decide when to
plan: the controller does that and passes on what this service returns.
"""

from __future__ import annotations

import logging
import time
from collections.abc import Callable
from datetime import UTC, datetime
from typing import Any, Final

from ..const import (
    DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
    ELECTRICITY_PRICE_UPDATE_INTERVAL,
    HEATING_SETPOINT_SENSOR,
    MINIMUM_INDOOR_TEMPERATURE,
    REPORTED_TEMPERATURE_SENSOR,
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
from ..indoor import ColdRooms, combine, outlier
from ..models import OutputCommand, OutputSource, PriceSource, TrackedEntities
from ..price_data import ended
from ..regulator.mpc import MPCRegulator
from ..reported import ReportedCheck
from ..state import ControllerState
from ..supply import SupplyMonitor, SupplyStatus
from ..weather import WeatherForecast

_LOGGER: Final = logging.getLogger(__name__)

# Supply water readings closer than this to the last one shown are not news.
_SUPPLY_NEWS: Final = 0.5
# Seconds between writes of what was learned. A restart loses at most this much
# of the filter's progress; the fit is written as soon as it is applied.
STORE_INTERVAL: Final = 15 * 60


def _now() -> float:
    # Looked up on each call, so tests that freeze time.time reach it.
    return time.time()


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
    """Plans the heating and keeps what the panel and entities show about it."""

    def __init__(  # pylint: disable=too-many-arguments
        self,
        entities: EntityReader,
        prices: PriceReader,
        weather: WeatherReader,
        outdoor_entity_id: str | None,
        indoor_entity_ids: list[str],
        *,
        learned_model: LearnedModelStore,
        regulator: MPCRegulator | None = None,
        clock: Callable[[], float] = _now,
    ) -> None:
        self._entities = entities
        self._prices = prices
        self._learned_model = learned_model
        # When what was learned was last written. The filter moves with every
        # reading, so it is written at most every STORE_INTERVAL.
        self._stored_at: float | None = None
        self._clock = clock
        self._regulator = regulator or MPCRegulator(clock=clock)
        self._outdoor_entity_id = outdoor_entity_id
        # The plan follows the median of these.
        self._indoor_entity_ids = list(indoor_entity_ids)
        # Each indoor sensor's reading at the last plan.
        self._indoor_readings: dict[str, float | None] = {}
        # No room should be colder than this, median or not.
        self._minimum_indoor = DEFAULT_MINIMUM_INDOOR_TEMPERATURE
        self._cold_rooms = ColdRooms()
        # The last reading of the outdoor sensor and of the indoor median,
        # with when it was read, to plan through a short dropout.
        self._held: dict[str, tuple[float, float]] = {}
        # When the heat pump was last told a temperature, and which.
        self._told: tuple[float, float] | None = None
        self._state = ControllerState()
        # Off pauses Kompromiss: it keeps planning, but the heat pump gets the
        # real outdoor temperature.
        self._enabled = True
        self._price_control_enabled = False
        # The chosen price source's ID; empty until the user chooses one.
        self._price_source = ""
        self._price_last_updated_at: float | None = None
        self._price_error: str | None = None
        self._solved_at: float | None = None
        self._plan_error: str | None = None
        # The temperature of the current plan, or None without one.
        self._planned: float | None = None
        self._supply_entity_id: str | None = None
        self._setpoint_entity_id: str | None = None
        self._supply = SupplyMonitor()
        # Status and reading the panel last heard about.
        self._supply_notified: tuple[SupplyStatus, float | None] | None = None
        # The heat pump's outdoor reading and what it should be.
        self.reported = ReportedCheck()
        # The weather entity whose hourly forecast the plan follows.
        self.weather = WeatherForecast(weather)

    @property
    def state(self) -> ControllerState:
        """The latest readings and plan."""
        return self._state

    @property
    def solved_at(self) -> float | None:
        """Unix time of the last plan."""
        return self._solved_at

    @property
    def enabled(self) -> bool:
        """Whether the plan is sent to the heat pump."""
        return self._enabled

    @property
    def planned(self) -> float | None:
        """The temperature the current plan sends, or None without one."""
        return self._planned

    @property
    def told(self) -> float | None:
        """The temperature the last plan or fallback told the heat pump."""
        return self._told[1] if self._told else None

    @property
    def time_step(self) -> float:
        """Seconds between the steps of a plan."""
        return self._regulator.time_step

    def heat_for(self, told: float) -> float | None:
        """The heat the model expects from the heat pump when told `told`, in
        percent of what holds the target at today's outdoor temperature."""
        return self._regulator.heat_for(told)

    @property
    def regulator(self) -> MPCRegulator:
        """The planner, for what it has learned about the house."""
        return self._regulator

    def learning(self) -> dict[str, Any]:
        """What the planner knows about the house now; see MPCRegulator.learning."""
        return self._regulator.learning()

    async def async_apply_fit(self, result: dict[str, Any]) -> bool:
        """Use a fit of the house to its history; see MPCRegulator.apply_fit.

        The supply check then judges the supply against the learned supply
        curve too. Returns whether the house rates changed.
        """
        changed = await self._regulator.async_apply_fit(result)
        curve = self._regulator.base_curve
        self._supply.curve = (curve.slope, curve.intercept)
        self._state.learning = self._regulator.learning()
        await self._async_store_learned(force=True)
        return changed

    def set_trust(self, trust: float, probe: bool) -> None:
        """How much the plan may move the heat pump; see MPCRegulator.set_trust."""
        self._regulator.set_trust(trust, probe)

    def set_margin(self, margin: float) -> None:
        """How far the forecasts have erred; see MPCRegulator.set_margin."""
        self._regulator.set_margin(margin)

    @property
    def price_control_enabled(self) -> bool:
        return self._price_control_enabled

    def price_source(self) -> PriceSource | None:
        """The chosen price source, or None when none is chosen or it is gone."""
        return self._prices.source(self._price_source)

    def price_sources(self) -> list[PriceSource]:
        """Every source the user can choose prices from."""
        return self._prices.sources()

    @property
    def outdoor_temperature_entity_id(self) -> str | None:
        return self._outdoor_entity_id

    @property
    def indoor_temperature_entity_ids(self) -> list[str]:
        return list(self._indoor_entity_ids)

    @property
    def supply_temperature_entity_id(self) -> str | None:
        return self._supply_entity_id

    @property
    def supply(self) -> SupplyMonitor:
        """Smoothed supply water readings and what the heat curve expects."""
        return self._supply

    @property
    def heating_setpoint_entity_id(self) -> str | None:
        return self._setpoint_entity_id

    @property
    def heating_setpoint(self) -> float | None:
        """The supply temperature the heat pump reports it aims for."""
        return self._entities.value(self._setpoint_entity_id)

    def supply_status(self) -> SupplyStatus:
        """Whether the heat pump follows the temperature Kompromiss sends."""
        return self._supply.status(self._clock(), self._supply_entity_id is not None)

    def tracked_entities(self) -> TrackedEntities:
        return TrackedEntities(
            planning=tuple(
                entity_id
                for entity_id in (self._outdoor_entity_id, *self._indoor_entity_ids)
                if entity_id
            ),
            supply=self._supply_entity_id,
            reported=self.reported.entity_id,
            weather=self.weather.entity_id,
            setpoint=self._setpoint_entity_id,
        )

    def indoor_sensors(self) -> list[dict[str, Any]]:
        """Each indoor sensor's reading at the last plan, whether it is far
        from the others, and whether its room has stayed below the lowest
        allowed."""
        middle = self._state.indoor_temperature
        cold = self._state.cold_rooms
        sensors = []
        for entity_id in self._indoor_entity_ids:
            reading = self._entities.reading(entity_id)
            value = self._indoor_readings.get(entity_id)
            sensors.append(
                {
                    "entity_id": entity_id,
                    "name": reading.name if reading else None,
                    "value": value,
                    "outlier": outlier(value, middle),
                    "too_cold": entity_id in cold,
                }
            )
        return sensors

    def cold_room_names(self) -> list[str]:
        """The names of the rooms that have stayed below the lowest allowed."""
        return [self._name(entity_id) for entity_id in self._state.cold_rooms]

    @property
    def minimum_indoor_temperature(self) -> float:
        """The lowest temperature allowed in any room."""
        return self._minimum_indoor

    def silent_indoor_sensors(self) -> list[str]:
        """The names of the indoor sensors without a reading now.

        With several sensors the plan goes on without them, but nothing then
        watches their rooms, so Repairs says so.
        """
        return [
            self._name(entity_id)
            for entity_id in self._indoor_entity_ids
            if self._entities.value(entity_id) is None
        ]

    def _name(self, entity_id: str) -> str:
        reading = self._entities.reading(entity_id)
        return reading.name if reading and reading.name else entity_id

    def readiness(self, loaded: bool) -> list[dict[str, Any]]:
        """Each thing the first plan needs, in the order planning checks them.

        Status is done, waiting or failed. The panel shows this as a checklist
        until a plan exists. `loaded` says whether every integration has
        loaded, after which a missing entity is not coming.
        """
        steps = [
            self._sensor_step("outdoor_sensor", self._outdoor_entity_id, loaded),
            self._indoor_step(loaded),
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

    def _indoor_step(self, loaded: bool) -> dict[str, Any]:
        """Done once any indoor sensor reports; failed when none of them exist.

        Describes the first sensor that is not done, so the panel can say what
        it waits for.
        """
        steps = [
            self._sensor_step("indoor_sensor", entity_id, loaded)
            for entity_id in self._indoor_entity_ids
        ]
        if not steps:
            return self._sensor_step("indoor_sensor", None, loaded)
        if any(step["status"] == "done" for step in steps):
            return _step("indoor_sensor", "done")
        if all(step["status"] == "failed" for step in steps):
            return steps[0]
        return next(step for step in steps if step["status"] == "waiting")

    def set_sensors(self, outdoor: str, indoor: list[str]) -> None:
        self._outdoor_entity_id = outdoor
        self._indoor_entity_ids = list(indoor)
        # Readings from other sensors do not carry over.
        self._held.clear()

    def set_enabled(self, enabled: bool) -> None:
        self._enabled = enabled
        self._state.paused = not enabled

    def apply_options(self, options: dict) -> None:
        """Take the settings that planning uses from the config entry options."""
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
        setpoint = (
            options.get(HEATING_SETPOINT_SENSOR, self._setpoint_entity_id) or None
        )
        curve = self._regulator.base_curve
        heat_curve = (curve.slope, curve.intercept)
        if (supply, setpoint, heat_curve) != (
            self._supply_entity_id,
            self._setpoint_entity_id,
            self._supply.curve,
        ):
            self._supply.reset()
            self._supply_notified = None
        self._supply_entity_id = supply
        self._setpoint_entity_id = setpoint
        self._supply.curve = heat_curve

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
        """Continue from what was learned before the restart."""
        stored = await self._learned_model.async_load()
        if stored is not None:
            self._regulator.restore_learned(stored)
            curve = self._regulator.base_curve
            self._supply.curve = (curve.slope, curve.intercept)

    def learned(self) -> dict[str, Any]:
        """What was learned about the house, as kept over a restart."""
        return self._regulator.learned()

    async def async_clear_learned(self) -> None:
        """Forget what was learned, also in storage."""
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
        await self._learned_model.async_save(self._regulator.learned())

    async def async_plan(self) -> OutputCommand:
        """Plan if possible and return what the heat pump should be told."""
        if await self._async_try_plan() and self._enabled:
            plan = self._state.simulated_outdoor_temperatures
            self._planned = float(plan[0]["temperature"])
            return self._tell(OutputCommand(self._planned, OutputSource.PLAN))
        # Without a fresh plan, or while paused, the heat pump runs on its own
        # heat curve.
        self._planned = None
        if not self._enabled:
            # Paused on purpose, so it is handed back at once.
            return self._tell(self.fallback())
        return self._tell(self._ramped(self.fallback()))

    def fallback(self) -> OutputCommand:
        """The real outdoor temperature, which hands the heat pump back.

        Through a short dropout this is the sensor's last reading. Without a
        reading there is nothing to send: repeating an old value for longer
        would hold off the device's safety timer.
        """
        return OutputCommand(self._outdoor(), OutputSource.FALLBACK)

    def _outdoor(self) -> float | None:
        return self._hold("outdoor", self._entities.value(self._outdoor_entity_id))

    def _hold(self, name: str, value: float | None) -> float | None:
        """The reading, or the last one for SENSOR_GRACE_PERIOD after it."""
        now = self._clock()
        if value is not None:
            self._held[name] = (now, value)
            return value
        held = self._held.get(name)
        if held is not None and now - held[0] <= SENSOR_GRACE_PERIOD:
            return held[1]
        return None

    def _ramped(self, command: OutputCommand) -> OutputCommand:
        """Move from what the heat pump was last told toward the command's
        temperature no faster than a plan may move between its steps."""
        if command.value is None or self._told is None:
            return command
        told_at, told = self._told
        reach = self._regulator.reach(self._clock() - told_at)
        value = min(told + reach, max(told - reach, command.value))
        return OutputCommand(value, command.source)

    def _tell(self, command: OutputCommand) -> OutputCommand:
        """Note what the heat pump is told, for the next ramp."""
        self._told = None if command.value is None else (self._clock(), command.value)
        return command

    def update_reported(self, expected: float | None) -> bool:
        """Compare the heat pump's outdoor reading with what it should show.

        Returns whether the check changed, so the panel needs telling.
        """
        before = (self.reported.status(self._clock()), self.reported.value)
        self.reported.update(
            self._clock(), self._entities.value(self.reported.entity_id), expected
        )
        return (self.reported.status(self._clock()), self.reported.value) != before

    def update_supply(self) -> bool:
        """Take a new supply water reading.

        Returns whether the status changed or the reading moved enough for
        the panel to show it.
        """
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
            self._entities.value(self._supply_entity_id),
            sent,
            self._state.actual_outdoor_temperature,
            setpoint=self.heating_setpoint,
        )
        status = self._supply.status(now, self._supply_entity_id is not None)
        self._state.supply_status = status
        return status

    def take_readings(self) -> bool:
        """Read the outdoor and indoor sensors without planning.

        Returns whether that changes what to do: the readings ran out, or
        came back, or the rooms that are too cold changed, which changes how
        far the plan may hold back.
        """
        before = (self._state.is_valid(), self._state.cold_rooms)
        self._state.actual_outdoor_temperature = self._outdoor()
        self._indoor_readings = {
            entity_id: self._entities.value(entity_id)
            for entity_id in self._indoor_entity_ids
        }
        # The median hides one sensor's dropout; holding it covers the rest.
        self._state.indoor_temperature = self._hold(
            "indoor", combine(self._indoor_readings)
        )
        self._cold_rooms.update(
            self._clock(), self._indoor_readings, self._minimum_indoor
        )
        self._state.cold_rooms = self._cold_rooms.rooms
        return (self._state.is_valid(), self._state.cold_rooms) != before

    async def _async_try_plan(self) -> bool:
        """Run the regulator; return whether it made a plan."""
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
        # The plan's first step is now, so prices for quarter hours that are
        # over since the last fetch would shift every price by that much.
        moment = datetime.fromtimestamp(now, UTC)
        self._state.electricity_price = [
            point for point in self._state.electricity_price if not ended(point, moment)
        ]

        # Without prices the regulator plans for comfort alone, and the fetch
        # above is tried again on the next run.

        if self.weather.due(now):
            await self.weather.async_refresh(now)
        self._state.outdoor_forecast = self.weather.points

        # Judge the heat pump on the interval that just ended, before the
        # estimator learns from it.
        self._update_supply(now)
        interval = self._supply.take_interval()
        self._state.delivered_supply = interval.supply
        self._state.supply_trusted = interval.plausible
        self._state.hot_water = interval.hot_water
        self._regulator.set_state(self._state)
        # The plan moves from what the heat pump was last told.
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
        # From now on the heat pump is expected to follow the new plan.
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
