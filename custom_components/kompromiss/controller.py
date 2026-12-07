"""Controller for computing simulated outdoor temperature."""

import asyncio
import logging
import time
from collections.abc import Callable
from datetime import datetime, timedelta
from math import isfinite
from typing import Any, Final

from homeassistant.core import (
    CoreState,
    Event,
    EventStateChangedData,
    HomeAssistant,
    State,
)
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.event import (
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.start import async_at_started

from .const import (
    ELECTRICITY_PRICE_AREA,
    ELECTRICITY_PRICE_CURRENCY,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_UPDATE_INTERVAL,
    HEAT_CURVE_INTERCEPT,
    HEAT_CURVE_SLOPE,
    REPLAN_INTERVAL,
    SUPPLY_TEMPERATURE_SENSOR,
)
from .electricity import (
    fetch_next_24h_prices_15m,
)
from .regulator.mpc import MPCRegulator
from .state import ControllerState
from .supply import SupplyMonitor, SupplyStatus

_LOGGER: Final = logging.getLogger(__name__)


def _temperature(state: State | None) -> float | None:
    if state is None:
        return None
    try:
        value = float(state.state)
    except ValueError:
        return None
    return value if isfinite(value) else None


def _step(step: str, status: str, **details: str | None) -> dict[str, Any]:
    return {
        "step": step,
        "status": status,
        "entity_id": None,
        "name": None,
        "state": None,
        "error": None,
    } | details


class TemperatureController:
    """Coordinates data flow between sensors and regulator."""

    def __init__(
        self,
        hass: HomeAssistant,
        actual_temperature_entity_id: str | None,
        indoor_temperature_entity_id: str | None,
    ):
        self._hass = hass
        self._actual_outdoor_temperature_entity_id = actual_temperature_entity_id
        self._indoor_temperature_entity_id = indoor_temperature_entity_id
        self._regulator: MPCRegulator = MPCRegulator()
        self._regulation_lock = asyncio.Lock()
        self._unsub = None
        self._started = False
        self._unsub_dispatchers = []
        self._subscribers: list[Callable[[float | None], Any]] = []
        self._state = ControllerState()
        self._price_control_enabled = False
        self._price_area: str | None = None
        self._price_currency: str | None = None
        self._price_last_updated_at: float | None = None
        self._solved_at: float | None = None
        self._price_error: str | None = None
        self._plan_error: str | None = None
        self._supply_entity_id: str | None = None
        self._supply = SupplyMonitor()
        self._unsub_supply = None
        self._unsub_timer = None
        # Status and reading the panel last heard about.
        self._supply_notified: tuple[SupplyStatus, float | None] | None = None

    @property
    def state(self) -> ControllerState:
        """Return the latest controller state."""
        return self._state

    @property
    def solved_at(self) -> float | None:
        """Return the Unix time of the last completed regulation."""
        return self._solved_at

    @property
    def price_control_enabled(self) -> bool:
        return self._price_control_enabled

    @property
    def price_currency(self) -> str | None:
        return self._price_currency

    @property
    def outdoor_temperature_entity_id(self) -> str | None:
        return self._actual_outdoor_temperature_entity_id

    @property
    def indoor_temperature_entity_id(self) -> str | None:
        return self._indoor_temperature_entity_id

    @property
    def supply_temperature_entity_id(self) -> str | None:
        return self._supply_entity_id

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
            self._sensor_step("indoor_sensor", self._indoor_temperature_entity_id),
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
        state = self._sensor_state(entity_id)
        if _temperature(state) is not None:
            status = "done"
        elif entity_id and state is None and self._hass.state is CoreState.running:
            # Every integration has loaded, so the entity is not coming.
            status = "failed"
        else:
            status = "waiting"
        return _step(
            step,
            status,
            entity_id=entity_id,
            name=state.name if state else None,
            state=state.state if state else None,
        )

    async def _notify_subscribers(self) -> None:
        """Notify all subscribers of state changes."""
        for callback in self._subscribers:
            callback(self._state)

    def _sensor_state(self, entity_id: str | None) -> State | None:
        return self._hass.states.get(entity_id) if entity_id else None

    def _track_sensors(self) -> None:
        if self._unsub:
            self._unsub()
            self._unsub = None
        entity_ids = [
            entity_id
            for entity_id in (
                self._actual_outdoor_temperature_entity_id,
                self._indoor_temperature_entity_id,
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

    def _update_supply(self, now: float) -> SupplyStatus:
        sent = self._state.simulated_outdoor_temperatures
        self._supply.update(
            now,
            _temperature(self._sensor_state(self._supply_entity_id)),
            sent[0]["temperature"] if sent else None,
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
        await self._handle_state_change()

    async def async_subscribe(self) -> None:
        """Track sensor changes and plan from readings already available in HA."""
        self._started = True
        self._track_sensors()
        # Plan on a schedule too: a steady sensor sends no changes, but the
        # plan moves on in time and the estimator needs regular readings.
        self._unsub_timer = async_track_time_interval(
            self._hass, self._handle_timer, timedelta(seconds=REPLAN_INTERVAL)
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

    async def async_set_sensors(self, outdoor: str, indoor: str) -> None:
        """Switch to other temperature sensors and plan from their readings."""
        async with self._regulation_lock:
            self._actual_outdoor_temperature_entity_id = outdoor
            self._indoor_temperature_entity_id = indoor
            if self._started:
                self._track_sensors()
            await self._regulate()

    def async_unsubscribe(self) -> None:
        self._started = False
        if getattr(self, "_unsub", None):
            self._unsub()
            self._unsub = None
        if self._unsub_supply:
            self._unsub_supply()
            self._unsub_supply = None
        if self._unsub_timer:
            self._unsub_timer()
            self._unsub_timer = None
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
        """Plan if possible, then tell subscribers how far it got."""
        await self._try_regulate()
        await self._notify_subscribers()

    async def _try_regulate(self) -> None:
        """Invoke the regulator to compute new simulated outdoor temperature."""

        self._state.actual_outdoor_temperature = _temperature(
            self._sensor_state(self._actual_outdoor_temperature_entity_id)
        )
        self._state.indoor_temperature = _temperature(
            self._sensor_state(self._indoor_temperature_entity_id)
        )
        if not self._state.is_valid():
            _LOGGER.debug("Controller state is not valid, skipping regulation")
            return

        current_time = time.time()

        if self._price_control_enabled and (
            not self._state.electricity_price
            or self._price_last_updated_at is None
            or current_time - self._price_last_updated_at
            >= ELECTRICITY_PRICE_UPDATE_INTERVAL
        ):
            await self._update_price_data()

        if self._price_control_enabled and not self._state.electricity_price:
            return

        # Judge the heat pump on the interval that just ended, before the
        # estimator learns from it.
        self._update_supply(current_time)
        self._regulator.set_state(self._state)
        try:
            await self._regulator.async_regulate()
        except (ArithmeticError, RuntimeError, TypeError, ValueError) as err:
            _LOGGER.exception("Kompromiss could not make a plan")
            self._plan_error = str(err) or type(err).__name__
            return
        self._state = self._regulator.get_state()
        self._solved_at = time.time()
        self._plan_error = None
        # From now on the heat pump is expected to follow the new plan.
        self._update_supply(self._solved_at)

    async def _update_price_data(self) -> None:
        """Fetch updated electricity price data."""
        if not self._price_control_enabled:
            return

        _LOGGER.debug(
            "Fetching updated electricity price data for area %s and currency %s",
            self._price_area,
            self._price_currency,
        )

        try:
            self._state.electricity_price = await fetch_next_24h_prices_15m(
                self._hass,
                area=self._price_area,
                currency=self._price_currency,
            )

            if not self._state.electricity_price:
                _LOGGER.error("No electricity price data was fetched")

            self._price_error = None

        except (HomeAssistantError, KeyError, RuntimeError, TypeError, ValueError) as e:
            _LOGGER.error(
                "Failed to fetch electricity price data: %s",
                e,
            )
            self._state.electricity_price = []
            self._price_error = str(e) or type(e).__name__

        self._price_last_updated_at = time.time()

    async def update_parameters_from_options(self, options: dict) -> None:
        """Update regulator parameters from config entry options."""
        async with self._regulation_lock:
            self._apply_options(options)
            if self._started:
                await self._regulate()

    def _apply_options(self, options: dict) -> None:
        price_control_enabled = options.get(
            ELECTRICITY_PRICE_ENABLED, self._price_control_enabled
        )
        if price_control_enabled:
            price_area = options.get(ELECTRICITY_PRICE_AREA, self._price_area)
            if not price_area or price_area.strip() == "":
                raise ValueError(
                    "Electricity price area must be set when price control is enabled"
                )

            price_currency = options.get(
                ELECTRICITY_PRICE_CURRENCY, self._price_currency
            )
            if not price_currency or price_currency.strip() == "":
                raise ValueError(
                    "Electricity price currency must be set when price control is enabled"
                )
        else:
            price_area = None
            price_currency = None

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
        self._supply.curve = heat_curve
        if (price_area, price_currency) != (self._price_area, self._price_currency):
            self._state.electricity_price = []
            self._price_last_updated_at = None
            self._price_error = None

        self._price_control_enabled = price_control_enabled
        self._price_area = price_area
        self._price_currency = price_currency
