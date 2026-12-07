"""Controller for computing simulated outdoor temperature."""

import asyncio
import logging
import time
from collections.abc import Callable
from datetime import datetime
from typing import Any, Final

from homeassistant.core import (
    CoreState,
    Event,
    EventStateChangedData,
    HassJob,
    HomeAssistant,
)
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
)
from homeassistant.helpers.start import async_at_started

from .const import (
    ELECTRICITY_PRICE_AREA,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_UPDATE_INTERVAL,
    HEAT_CURVE_INTERCEPT,
    HEAT_CURVE_SLOPE,
    OUTPUT_ENTITY,
    REPLAN_INTERVAL,
    REPORTED_TEMPERATURE_SENSOR,
    SUPPLY_TEMPERATURE_SENSOR,
    WEATHER_ENTITY,
)
from .error import PriceError
from .indoor import combine, outlier
from .models import PriceSource
from .output import HeatPumpOutput, OutputSource
from .regulator.mpc import MPCRegulator
from .reported import ReportedCheck
from .repositories import Repositories
from .state import ControllerState
from .supply import SupplyMonitor, SupplyStatus
from .weather import WeatherForecast

_LOGGER: Final = logging.getLogger(__name__)


def _step(step: str, status: str, **details: str | None) -> dict[str, Any]:
    return {
        "step": step,
        "status": status,
        "entity_id": None,
        "name": None,
        "state": None,
        "error": None,
    } | details


class TemperatureController:  # pylint: disable=too-many-public-methods
    """Coordinates data flow between sensors and regulator.

    The entities, the panel and the card all read from here, which is why it
    has many small read-only properties.

    It reads and writes Home Assistant only through the repositories. What it
    still uses Home Assistant for directly is deciding when to act: listening
    for state changes, timers, startup and shutdown.
    """

    def __init__(
        self,
        hass: HomeAssistant,
        repositories: Repositories,
        actual_temperature_entity_id: str | None,
        indoor_temperature_entity_ids: list[str],
    ):
        self._hass = hass
        self._entities = repositories.entities
        self._prices = repositories.prices
        self._learned_heat = repositories.learned_heat
        self._actual_outdoor_temperature_entity_id = actual_temperature_entity_id
        # The plan follows the median of these.
        self._indoor_temperature_entity_ids = list(indoor_temperature_entity_ids)
        # Each indoor sensor's reading at the last plan.
        self._indoor_readings: dict[str, float | None] = {}
        self._regulator: MPCRegulator = MPCRegulator()
        # What is stored of the learned heat, to write only changes.
        self._stored: dict[str, Any] | None = None
        self._regulation_lock = asyncio.Lock()
        self._unsub = None
        self._started = False
        self._unsub_dispatchers = []
        self._subscribers: list[Callable[[float | None], Any]] = []
        self._state = ControllerState()
        self._price_control_enabled = False
        # The Nord Pool area to use when it has several; empty for the first.
        self._price_area: str = ""
        self._price_last_updated_at: float | None = None
        self._solved_at: float | None = None
        self._price_error: str | None = None
        self._plan_error: str | None = None
        self._supply_entity_id: str | None = None
        self._supply = SupplyMonitor()
        self._unsub_supply = None
        self._unsub_timer = None
        # Unix time of the next plan if no sensor changes before then.
        self._next_plan_at: float | None = None
        # Status and reading the panel last heard about.
        self._supply_notified: tuple[SupplyStatus, float | None] | None = None
        self._output = HeatPumpOutput(hass, repositories.heat_pump)
        self._output.on_error_change = self._notify_subscribers
        # Off pauses Kompromiss: it keeps planning, but the heat pump gets the
        # real outdoor temperature.
        self._enabled = True
        self._unsub_shutdown = None
        # The temperature of the current plan, or None without one.
        self._planned: float | None = None
        # The heat pump's outdoor reading and what it should be.
        self.reported = ReportedCheck()
        self._unsub_reported = None
        # The weather entity whose hourly forecast the plan follows.
        self.weather = WeatherForecast(repositories.weather)
        self._unsub_weather = None

    @property
    def state(self) -> ControllerState:
        """Return the latest controller state."""
        return self._state

    @property
    def solved_at(self) -> float | None:
        """Return the Unix time of the last completed regulation."""
        return self._solved_at

    @property
    def enabled(self) -> bool:
        """Whether the plan is sent to the heat pump."""
        return self._enabled

    @property
    def price_control_enabled(self) -> bool:
        return self._price_control_enabled

    def price_source(self) -> PriceSource | None:
        """The Nord Pool area and currency prices come from."""
        return self._prices.source(self._price_area)

    def price_areas(self) -> list[str]:
        """The areas Nord Pool has, for choosing between them."""
        return [source.area for source in self._prices.sources()]

    @property
    def outdoor_temperature_entity_id(self) -> str | None:
        return self._actual_outdoor_temperature_entity_id

    @property
    def indoor_temperature_entity_ids(self) -> list[str]:
        return list(self._indoor_temperature_entity_ids)

    def indoor_sensors(self) -> list[dict[str, Any]]:
        """Each indoor sensor's reading at the last plan, and whether it is far
        from the others."""
        middle = self._state.indoor_temperature
        sensors = []
        for entity_id in self._indoor_temperature_entity_ids:
            reading = self._entities.reading(entity_id)
            value = self._indoor_readings.get(entity_id)
            sensors.append(
                {
                    "entity_id": entity_id,
                    "name": reading.name if reading else None,
                    "value": value,
                    "outlier": outlier(value, middle),
                }
            )
        return sensors

    @property
    def supply_temperature_entity_id(self) -> str | None:
        return self._supply_entity_id

    @property
    def next_plan_at(self) -> float | None:
        """Return when the next plan is due if no sensor changes first."""
        return self._next_plan_at

    @property
    def output(self) -> HeatPumpOutput:
        """The device the planned temperature is sent to."""
        return self._output

    @property
    def supply(self) -> SupplyMonitor:
        """Smoothed supply water readings and what the heat curve expects."""
        return self._supply

    def supply_status(self) -> SupplyStatus:
        """Whether the heat pump follows the temperature Kompromiss sends."""
        return self._supply.status(time.time(), self._supply_entity_id is not None)

    def async_subscribe_sensor(self, callback: Callable[[float | None], Any]) -> None:
        """Subscribe a sensor to state change notifications."""
        if callback not in self._subscribers:
            self._subscribers.append(callback)

    def async_unsubscribe_sensor(self, callback: Callable[[float | None], Any]) -> None:
        """Unsubscribe a sensor from state change notifications."""
        if callback in self._subscribers:
            self._subscribers.remove(callback)

    def readiness(self) -> list[dict[str, Any]]:
        """Each thing the first plan needs, in the order regulation checks them.

        Status is done, waiting or failed. The panel shows this as a checklist
        until a plan exists.
        """
        steps = [
            self._sensor_step(
                "outdoor_sensor", self._actual_outdoor_temperature_entity_id
            ),
            self._indoor_step(),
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

    def _sensor_step(self, step: str, entity_id: str | None) -> dict[str, Any]:
        reading = self._entities.reading(entity_id)
        if reading is not None and reading.value is not None:
            status = "done"
        elif entity_id and reading is None and self._hass.state is CoreState.running:
            # Every integration has loaded, so the entity is not coming.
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

    def _indoor_step(self) -> dict[str, Any]:
        """Done once any indoor sensor reports; failed when none of them exist.

        Describes the first sensor that is not done, so the panel can say what
        it waits for.
        """
        steps = [
            self._sensor_step("indoor_sensor", entity_id)
            for entity_id in self._indoor_temperature_entity_ids
        ]
        if not steps:
            return self._sensor_step("indoor_sensor", None)
        if any(step["status"] == "done" for step in steps):
            return _step("indoor_sensor", "done")
        if all(step["status"] == "failed" for step in steps):
            return steps[0]
        return next(step for step in steps if step["status"] == "waiting")

    async def _notify_subscribers(self) -> None:
        """Notify all subscribers of state changes."""
        for callback in self._subscribers:
            callback(self._state)

    def _track_sensors(self) -> None:
        if self._unsub:
            self._unsub()
            self._unsub = None
        entity_ids = [
            entity_id
            for entity_id in (
                self._actual_outdoor_temperature_entity_id,
                *self._indoor_temperature_entity_ids,
            )
            if entity_id
        ]
        if entity_ids:
            self._unsub = async_track_state_change_event(
                self._hass, entity_ids, self._handle_state_change
            )

        # The supply water changes every few seconds. It only feeds the check
        # that the heat pump follows its input, so it does not trigger a plan.
        if self._unsub_supply:
            self._unsub_supply()
            self._unsub_supply = None
        if self._supply_entity_id:
            self._unsub_supply = async_track_state_change_event(
                self._hass, [self._supply_entity_id], self._handle_supply_change
            )

        # A weather entity changes state when its integration updates, which
        # is when a new forecast may be out. The next plan fetches it.
        if self._unsub_weather:
            self._unsub_weather()
            self._unsub_weather = None
        if self.weather.entity_id:
            self._unsub_weather = async_track_state_change_event(
                self._hass, [self.weather.entity_id], self._handle_weather_change
            )

        # Only checks that the sent temperature arrived, so no plan either.
        if self._unsub_reported:
            self._unsub_reported()
            self._unsub_reported = None
        if self.reported.entity_id:
            self._unsub_reported = async_track_state_change_event(
                self._hass, [self.reported.entity_id], self._handle_reported_change
            )

    async def _handle_weather_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        self.weather.invalidate()

    def _update_reported(self) -> None:
        # Without a device, whoever sends the temperature uses the plan.
        expected = self._output.sent if self._output.entity_id else self._planned
        self.reported.update(
            time.time(),
            self._entities.value(self.reported.entity_id),
            expected,
        )

    async def _handle_reported_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        before = (self.reported.status(time.time()), self.reported.value)
        self._update_reported()
        if (self.reported.status(time.time()), self.reported.value) != before:
            await self._notify_subscribers()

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
        )
        status = self._supply.status(now, self._supply_entity_id is not None)
        self._state.supply_status = status
        return status

    async def _handle_supply_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        status = self._update_supply(time.time())
        reading = self._supply.latest
        if self._supply_notified is not None:
            last_status, last_reading = self._supply_notified
            if (
                status is last_status
                and reading is not None
                and last_reading is not None
                and abs(reading - last_reading) < 0.5
            ):
                return
        self._supply_notified = (status, reading)
        await self._notify_subscribers()

    async def _handle_timer(self, _now: datetime) -> None:
        self._unsub_timer = None
        await self._handle_state_change()

    def _schedule_next_plan(self) -> None:
        """Plan again REPLAN_INTERVAL after this one.

        A steady sensor sends no changes, but the plan moves on in time and the
        estimator needs regular readings. Sensor changes plan sooner and push
        this back.
        """
        if self._unsub_timer:
            self._unsub_timer()
            self._unsub_timer = None
        if not self._started:
            self._next_plan_at = None
            return
        self._next_plan_at = time.time() + REPLAN_INTERVAL
        self._unsub_timer = async_call_later(
            self._hass, REPLAN_INTERVAL, self._handle_timer
        )

    async def async_restore(self) -> None:
        """Continue from the heat learned before the restart."""
        self._stored = await self._learned_heat.async_load()
        if self._stored is not None:
            self._regulator.restore_learned_heat(self._stored)

    async def _async_store_learned_heat(self) -> None:
        # It changes at most once per learning window, so write it right away.
        learned = self._regulator.learned_heat()
        if learned == self._stored:
            return
        self._stored = learned
        await self._learned_heat.async_save(learned)

    async def async_clear_learned_heat(self) -> None:
        """Forget the learned heat and plan without it."""
        async with self._regulation_lock:
            self._regulator.clear_learned_heat()
            await self._async_store_learned_heat()
            if self._started:
                await self._regulate()
            else:
                await self._notify_subscribers()

    async def async_subscribe(self) -> None:
        """Track sensor changes and plan from readings already available in HA."""
        self._started = True
        self._track_sensors()
        self._output.start()
        # Shutdown jobs run before integrations such as MQTT stop, so the
        # device still hears about it.
        self._unsub_shutdown = self._hass.async_add_shutdown_job(
            HassJob(self.async_release, "Hand the heat pump back")
        )
        # During startup Nord Pool or a sensor's integration may still be
        # loading. Plan again once Home Assistant has started instead of
        # waiting for the next sensor change.
        if self._hass.state is not CoreState.running:
            self._unsub_dispatchers.append(
                async_at_started(self._hass, self._async_started)
            )
        await self._handle_state_change()

    async def _async_started(self, _hass: HomeAssistant) -> None:
        await self._handle_state_change()

    async def async_set_sensors(self, outdoor: str, indoor: list[str]) -> None:
        """Switch to other temperature sensors and plan from their readings."""
        async with self._regulation_lock:
            self._actual_outdoor_temperature_entity_id = outdoor
            self._indoor_temperature_entity_ids = list(indoor)
            if self._started:
                self._track_sensors()
            await self._regulate()

    async def async_set_enabled(self, enabled: bool) -> None:
        """Send the plan to the heat pump, or pause and hand it back."""
        async with self._regulation_lock:
            self._enabled = enabled
            self._state.paused = not enabled
            if self._started:
                await self._regulate()
            else:
                await self._notify_subscribers()

    async def async_release(self) -> None:
        """Send the real outdoor temperature before Kompromiss stops.

        The device keeps the last value it got, so without this the heat pump
        would hold Kompromiss's last temperature while nothing updates it.
        """
        async with self._regulation_lock:
            await self._send_fallback()

    async def _send_fallback(self) -> None:
        actual = self._entities.value(self._actual_outdoor_temperature_entity_id)
        if actual is None:
            # Repeating an old value would hold off the device's safety timer.
            self._output.forget()
            return
        await self._output.async_send(actual, OutputSource.FALLBACK)

    def async_unsubscribe(self) -> None:
        self._started = False
        self._output.stop()
        if self._unsub_shutdown:
            self._unsub_shutdown()
            self._unsub_shutdown = None
        if getattr(self, "_unsub", None):
            self._unsub()
            self._unsub = None
        if self._unsub_supply:
            self._unsub_supply()
            self._unsub_supply = None
        if self._unsub_reported:
            self._unsub_reported()
            self._unsub_reported = None
        if self._unsub_weather:
            self._unsub_weather()
            self._unsub_weather = None
        if self._unsub_timer:
            self._unsub_timer()
            self._unsub_timer = None
        self._next_plan_at = None
        self._started = False

        # Unsubscribe from all dispatcher signals
        for unsub in self._unsub_dispatchers:
            unsub()
        self._unsub_dispatchers.clear()

    async def _handle_state_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        async with self._regulation_lock:
            await self._regulate()

    async def _regulate(self) -> None:
        """Plan if possible, send the result, then tell subscribers."""
        if await self._try_regulate() and self._enabled:
            sent = self._state.simulated_outdoor_temperatures
            self._planned = float(sent[0]["temperature"])
            await self._output.async_send(self._planned, OutputSource.PLAN)
        else:
            # Without a fresh plan, or while paused, the heat pump runs on its
            # own heat curve.
            self._planned = None
            await self._send_fallback()
        self._update_reported()
        self._schedule_next_plan()
        await self._notify_subscribers()

    async def _try_regulate(self) -> bool:
        """Invoke the regulator; return whether it made a plan."""

        self._state.actual_outdoor_temperature = self._entities.value(
            self._actual_outdoor_temperature_entity_id
        )
        self._indoor_readings = {
            entity_id: self._entities.value(entity_id)
            for entity_id in self._indoor_temperature_entity_ids
        }
        self._state.indoor_temperature = combine(self._indoor_readings)
        self._state.paused = not self._enabled
        if not self._state.is_valid():
            _LOGGER.debug("Controller state is not valid, skipping regulation")
            return False

        current_time = time.time()

        if self._price_control_enabled and (
            not self._state.electricity_price
            or self._price_last_updated_at is None
            or current_time - self._price_last_updated_at
            >= ELECTRICITY_PRICE_UPDATE_INTERVAL
        ):
            await self._update_price_data()

        if self._price_control_enabled and not self._state.electricity_price:
            return False

        if self.weather.due(current_time):
            await self.weather.async_refresh(current_time)
        self._state.outdoor_forecast = self.weather.points

        # Judge the heat pump on the interval that just ended, before the
        # estimator learns from it.
        self._update_supply(current_time)
        self._regulator.set_state(self._state)
        try:
            await self._regulator.async_regulate()
        except (ArithmeticError, RuntimeError, TypeError, ValueError) as err:
            _LOGGER.exception("Kompromiss could not make a plan")
            self._plan_error = str(err) or type(err).__name__
            return False
        self._state = self._regulator.get_state()
        self._solved_at = time.time()
        self._plan_error = None
        await self._async_store_learned_heat()
        self._state.handed_back = not self._enabled
        # From now on the heat pump is expected to follow the new plan.
        self._update_supply(self._solved_at)
        return bool(self._state.simulated_outdoor_temperatures)

    async def _update_price_data(self) -> None:
        """Fetch updated electricity price data."""
        if not self._price_control_enabled:
            return

        try:
            self._state.electricity_price = await self._prices.async_next_24h(
                self._price_area
            )

            if not self._state.electricity_price:
                _LOGGER.error("No electricity price data was fetched")

            self._price_error = None

        except PriceError as err:
            _LOGGER.error("Failed to fetch electricity price data: %s", err)
            self._state.electricity_price = []
            self._price_error = str(err)

        self._price_last_updated_at = time.time()

    async def update_parameters_from_options(self, options: dict) -> None:
        """Update regulator parameters from config entry options."""
        async with self._regulation_lock:
            output = options.get(OUTPUT_ENTITY, self._output.entity_id or "") or None
            if output != self._output.entity_id:
                # Hand the old device back before switching away from it.
                if self._started:
                    await self._send_fallback()
                self._output.set_entity(output)
                if self._started:
                    self._output.start()
            self._apply_options(options)
            if self._started:
                await self._regulate()

    def _apply_options(self, options: dict) -> None:
        price_control_enabled = options.get(
            ELECTRICITY_PRICE_ENABLED, self._price_control_enabled
        )
        price_area = str(options.get(ELECTRICITY_PRICE_AREA, self._price_area)).strip()

        self._regulator.update_parameters_from_options(options)

        supply = options.get(SUPPLY_TEMPERATURE_SENSOR, self._supply_entity_id) or None
        heat_curve = (
            float(options.get(HEAT_CURVE_SLOPE, self._supply.curve[0])),
            float(options.get(HEAT_CURVE_INTERCEPT, self._supply.curve[1])),
        )
        if (supply, heat_curve) != (self._supply_entity_id, self._supply.curve):
            self._supply.reset()
            self._supply_notified = None
        if supply != self._supply_entity_id:
            self._supply_entity_id = supply
            if self._started:
                self._track_sensors()
        reported = (
            options.get(REPORTED_TEMPERATURE_SENSOR, self.reported.entity_id) or None
        )
        if reported != self.reported.entity_id:
            self.reported.entity_id = reported
            self.reported.reset()
            if self._started:
                self._track_sensors()
        weather = options.get(WEATHER_ENTITY, self.weather.entity_id) or None
        if self.weather.set_entity(weather):
            self._state.outdoor_forecast = []
            if self._started:
                self._track_sensors()
        self._supply.curve = heat_curve
        if price_area != self._price_area:
            self._state.electricity_price = []
            self._price_last_updated_at = None
            self._price_error = None

        self._price_control_enabled = price_control_enabled
        self._price_area = price_area
