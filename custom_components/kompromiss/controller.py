"""Decide when Kompromiss plans, and send the result to the heat pump.

The controller is the part that knows Home Assistant's timing: it listens for
sensor changes, runs a timer between plans, plans again once Home Assistant
has started and hands the heat pump back at shutdown. The planning itself is
in services/planning.py, which the entities and the panel read from through
`planning`.
"""

import asyncio
import logging
import time
from collections.abc import Callable
from datetime import datetime, timedelta
from typing import Any

from homeassistant.core import (
    CALLBACK_TYPE,
    CoreState,
    Event,
    EventStateChangedData,
    HassJob,
    HomeAssistant,
)
from homeassistant.helpers.debounce import Debouncer
from homeassistant.helpers.event import (
    async_call_later,
    async_track_state_change_event,
    async_track_time_interval,
)
from homeassistant.helpers.start import async_at_started

from .const import OUTPUT_ENTITY, REPLAN_INTERVAL
from .history import PlanHistory, Sample
from .issues import IssueTracker, active
from .learning import HouseLearning
from .models import ElectricityPriceData, OutputCommand
from .output import HeatPumpOutput
from .repositories import Repositories
from .services.planning import PlanningService
from .state import ControllerState
from .status import cold_room_notice, problems

_LOGGER = logging.getLogger(__name__)

# How often to check whether a fault has lasted long enough for Repairs.
ISSUE_CHECK_INTERVAL = timedelta(seconds=60)

# Seconds between handling sensor changes. Indoor sensors tend to report in
# bursts, several rooms within seconds of each other. The first change is
# handled at once; the rest wait and are handled together at the end.
SENSOR_COOLDOWN = 60


def _price_at(prices: list[ElectricityPriceData], now: float) -> float | None:
    """The price that applies at `now`, if prices cover it."""
    for point in prices:
        try:
            start = datetime.fromisoformat(point.start_time).timestamp()
            end = datetime.fromisoformat(point.end_time).timestamp()
        except (TypeError, ValueError):
            continue
        if start <= now < end:
            return float(point.price)
    return None


class TemperatureController:
    """Runs the planning service on Home Assistant's events and timers."""

    def __init__(  # pylint: disable=too-many-arguments,too-many-positional-arguments
        self,
        hass: HomeAssistant,
        repositories: Repositories,
        actual_temperature_entity_id: str | None,
        indoor_temperature_entity_ids: list[str],
        history: PlanHistory | None = None,
    ):
        self._hass = hass
        self.planning = PlanningService(
            repositories.entities,
            repositories.prices,
            repositories.weather,
            actual_temperature_entity_id,
            indoor_temperature_entity_ids,
            learned_model=repositories.learned_model,
        )
        self._output = HeatPumpOutput(hass, repositories.heat_pump)
        self._output.on_error_change = self._notify_subscribers
        self._issues = repositories.issues
        self._issue_tracker = IssueTracker()
        self._notifications = repositories.notifications
        # The rooms the notification names, empty while there is none.
        self._noticed: tuple[str, ...] = ()
        self._regulation_lock = asyncio.Lock()
        self._started = False
        self._sensor_debouncer = Debouncer(
            hass,
            _LOGGER,
            cooldown=SENSOR_COOLDOWN,
            immediate=True,
            function=self._sensors_changed,
        )
        self._subscribers: list[Callable[[ControllerState], Any]] = []
        # What to call to stop each listener, timer or hook, by name.
        self._unsubs: dict[str, CALLBACK_TYPE] = {}
        # Unix time of the next plan if no sensor changes before then.
        self._next_plan_at: float | None = None
        # What was measured and planned, for looking back.
        self.history = history or PlanHistory()
        # The house learned from that history, and the plan's trust.
        self.learning = HouseLearning(self.history, self.planning)

    @property
    def output(self) -> HeatPumpOutput:
        """The device the planned temperature is sent to."""
        return self._output

    @property
    def next_plan_at(self) -> float | None:
        """When the next plan is due if no sensor changes first."""
        return self._next_plan_at

    def readiness(self) -> list[dict[str, Any]]:
        """Each thing the first plan needs; see PlanningService.readiness."""
        return self.planning.readiness(self._hass.state is CoreState.running)

    def async_subscribe_sensor(
        self, callback: Callable[[ControllerState], Any]
    ) -> None:
        """Call back whenever the plan or its checks change."""
        if callback not in self._subscribers:
            self._subscribers.append(callback)

    def async_unsubscribe_sensor(
        self, callback: Callable[[ControllerState], Any]
    ) -> None:
        if callback in self._subscribers:
            self._subscribers.remove(callback)

    async def _notify_subscribers(self) -> None:
        for callback in self._subscribers:
            callback(self.planning.state)
        self._update_issues()
        self._update_cold_notice()

    def _update_issues(self) -> None:
        """Show the faults that have lasted in Home Assistant's Repairs."""
        now = time.time()
        found = active(problems(self, now))
        self._issues.sync(self._issue_tracker.update(found, now))

    def _update_cold_notice(self) -> None:
        """Say when a room has stayed below the lowest allowed, and take it
        back when no room has."""
        rooms = self.planning.state.cold_rooms
        if rooms == self._noticed:
            return
        self._noticed = rooms
        if not rooms:
            self._notifications.dismiss()
            return
        self._notifications.show(
            *cold_room_notice(
                self.planning.cold_room_names(),
                self.planning.minimum_indoor_temperature,
                self._notifications.language,
            )
        )

    async def _handle_issue_timer(self, _now: datetime) -> None:
        self._update_issues()

    def async_clear_issues(self) -> None:
        """Remove this entry's Repairs issues and notification, which nothing
        can resolve now."""
        self._issues.clear()
        self._notifications.dismiss()
        self._noticed = ()

    async def async_subscribe(self) -> None:
        """Track sensor changes and plan from readings already available in HA."""
        self._started = True
        self._track_sensors()
        self._output.start()
        # Shutdown jobs run before integrations such as MQTT stop, so the
        # device still hears about it.
        self._listen(
            "shutdown",
            self._hass.async_add_shutdown_job(
                HassJob(self.async_release, "Hand the heat pump back")
            ),
        )
        # During startup Nord Pool or a sensor's integration may still be
        # loading. Plan again once Home Assistant has started instead of
        # waiting for the next sensor change.
        if self._hass.state is not CoreState.running:
            self._listen("started", async_at_started(self._hass, self._async_started))
        # A fault has to last before it shows in Repairs, and nothing else
        # happens when it has lasted long enough.
        self._listen(
            "issues",
            async_track_time_interval(
                self._hass,
                self._handle_issue_timer,
                ISSUE_CHECK_INTERVAL,
                cancel_on_shutdown=True,
            ),
        )
        self._listen("learning", self.learning.start(self._hass))
        await self._plan_now()

    def async_unsubscribe(self) -> None:
        self._stop_planning()
        self._output.stop()
        for name in list(self._unsubs):
            self._stop(name)

    async def async_release(self) -> None:
        """Send the real outdoor temperature before Kompromiss stops.

        The device keeps the last value it got, so without this the heat pump
        would hold Kompromiss's last temperature while nothing updates it.
        """
        async with self._regulation_lock:
            # Otherwise a plan waiting on a sensor or the timer would send
            # Kompromiss's temperature again after this.
            self._stop_planning()
            await self._async_send(self.planning.fallback())

    def _stop_planning(self) -> None:
        self._started = False
        self._sensor_debouncer.async_cancel()
        self._stop("timer")
        self._next_plan_at = None

    async def async_set_sensors(self, outdoor: str, indoor: list[str]) -> None:
        """Switch to other temperature sensors and plan from their readings."""
        async with self._regulation_lock:
            self.planning.set_sensors(outdoor, indoor)
            if self._started:
                self._track_sensors()
            await self._regulate()

    async def async_set_enabled(self, enabled: bool) -> None:
        """Send the plan to the heat pump, or pause and hand it back."""
        async with self._regulation_lock:
            self.planning.set_enabled(enabled)
            if self._started:
                await self._regulate()
            else:
                await self._notify_subscribers()

    async def async_clear_learned(self) -> None:
        """Forget what was learned about the house and plan from the prior."""
        async with self._regulation_lock:
            await self.planning.async_clear_learned()
            if self._started:
                await self._regulate()
            else:
                await self._notify_subscribers()

    async def update_parameters_from_options(self, options: dict) -> None:
        """Apply the config entry options and plan again."""
        async with self._regulation_lock:
            output = options.get(OUTPUT_ENTITY, self._output.entity_id or "") or None
            if output != self._output.entity_id:
                # Hand the old device back before switching away from it.
                if self._started:
                    await self._async_send(self.planning.fallback())
                self._output.set_entity(output)
                if self._started:
                    self._output.start()
            tracked = self.planning.tracked_entities()
            self.planning.apply_options(options)
            if self._started:
                if self.planning.tracked_entities() != tracked:
                    self._track_sensors()
                await self._regulate()

    def _track_sensors(self) -> None:
        tracked = self.planning.tracked_entities()
        for name in ("planning", "supply", "setpoint", "reported", "weather"):
            self._stop(name)
        if tracked.planning:
            self._listen(
                "planning",
                async_track_state_change_event(
                    self._hass, list(tracked.planning), self._handle_sensor_change
                ),
            )
        # The supply water changes every few seconds. It only feeds the check
        # that the heat pump follows its input, so it does not trigger a plan.
        if tracked.supply:
            self._listen(
                "supply",
                async_track_state_change_event(
                    self._hass, [tracked.supply], self._handle_supply_change
                ),
            )
        # The heat pump's setpoint is what the supply is judged against.
        if tracked.setpoint:
            self._listen(
                "setpoint",
                async_track_state_change_event(
                    self._hass, [tracked.setpoint], self._handle_supply_change
                ),
            )
        # A weather entity changes state when its integration updates, which
        # is when a new forecast may be out. The next plan fetches it.
        if tracked.weather:
            self._listen(
                "weather",
                async_track_state_change_event(
                    self._hass, [tracked.weather], self._handle_weather_change
                ),
            )
        # Only checks that the sent temperature arrived, so no plan either.
        if tracked.reported:
            self._listen(
                "reported",
                async_track_state_change_event(
                    self._hass, [tracked.reported], self._handle_reported_change
                ),
            )

    async def _handle_sensor_change(self, event: Event[EventStateChangedData]) -> None:
        old, new = event.data["old_state"], event.data["new_state"]
        # Planning reads only the state, so a change to the attributes alone,
        # such as a battery level, gives the same plan.
        if old is not None and new is not None and old.state == new.state:
            return
        await self._sensor_debouncer.async_call()

    async def _plan_now(self) -> None:
        async with self._regulation_lock:
            # Unloading or shutdown may have handed the heat pump back while
            # this waited for the lock.
            if self._started:
                await self._regulate()

    async def _sensors_changed(self) -> None:
        """Take the new readings, and plan only if they change what to do.

        The sensors change far more often than the house, so a plan followed
        now waits for the timer. Without one (paused, or waiting for
        readings), the heat pump is told the real outdoor temperature, which
        should follow the sensor. Readings running out, and a room turning
        too cold or warm again, plan at once too (see
        PlanningService.take_readings).
        """
        async with self._regulation_lock:
            if not self._started:
                return
            if self.planning.planned is None or self.planning.take_readings():
                await self._regulate()
            else:
                await self._notify_subscribers()

    async def _handle_supply_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        changed = self.planning.update_supply()
        now = time.time()
        self.history.record_supply(now, self.planning.supply.latest)
        self.history.record_setpoint(now, self.planning.heating_setpoint)
        if changed:
            await self._notify_subscribers()

    async def _handle_reported_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        if self.planning.update_reported(self._expected_report()):
            await self._notify_subscribers()

    async def _handle_weather_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        self.planning.weather.invalidate()

    async def _handle_timer(self, _now: datetime) -> None:
        self._unsubs.pop("timer", None)
        await self._plan_now()

    async def _async_started(self, _hass: HomeAssistant) -> None:
        self._unsubs.pop("started", None)
        await self._plan_now()

    async def _regulate(self) -> None:
        """Plan, send the result, then tell subscribers."""
        solved_before = self.planning.solved_at
        await self._async_send(await self.planning.async_plan())
        self.planning.update_reported(self._expected_report())
        self._record_history(fresh=self.planning.solved_at != solved_before)
        self._schedule_next_plan()
        await self._notify_subscribers()

    def _record_history(self, fresh: bool) -> None:
        """Note what the heat pump was told now, and the plan if it got one.

        `fresh` says whether a plan was made now, so the model's estimates
        are this run's and not left over from an earlier one.
        """
        now = time.time()
        planning = self.planning
        state = planning.state
        outdoor = state.actual_outdoor_temperature
        # Without a plan, or while paused, the heat pump is handed back to the
        # real outdoor temperature.
        told = planning.told
        plan = (
            state.projected_indoor_temperature if planning.planned is not None else None
        )
        learned = state.learning or {}
        estimate = learned.get("filter") or {}
        self.history.record(
            now,
            Sample(
                indoor=state.indoor_temperature,
                outdoor=outdoor,
                told=told,
                heat=None if told is None else planning.heat_for(told),
                price=_price_at(state.electricity_price, now)
                if planning.price_control_enabled
                else None,
                paused=not planning.enabled,
                reported=planning.reported.value,
                emitter=estimate.get("emitter") if fresh else None,
                disturbance=estimate.get("disturbance") if fresh else None,
                supply_status=str(planning.supply_status()),
                reported_status=str(planning.reported.status(now)),
            ),
            plan=[float(step["temperature"]) for step in plan] if plan else None,
            time_step=planning.time_step,
        )
        # Planning reads the supply sensor too, so the first reading after a
        # start counts before the sensor changes.
        self.history.record_supply(now, planning.supply.latest)
        self.history.record_setpoint(now, planning.heating_setpoint)

    async def _async_send(self, command: OutputCommand) -> None:
        if command.value is None:
            self._output.forget()
        else:
            await self._output.async_send(command.value, command.source)

    def _expected_report(self) -> float | None:
        # Without a device, whoever sends the temperature uses the plan.
        if self._output.entity_id:
            return self._output.sent
        return self.planning.planned

    def _schedule_next_plan(self) -> None:
        """Plan again REPLAN_INTERVAL after this one.

        The plan moves on in time and the estimator needs regular readings,
        whether the sensors change or not. Settings, and the sensor changes
        that change what to do (see _sensors_changed), plan sooner and push
        this back.
        """
        self._stop("timer")
        if not self._started:
            self._next_plan_at = None
            return
        self._next_plan_at = time.time() + REPLAN_INTERVAL
        self._listen(
            "timer", async_call_later(self._hass, REPLAN_INTERVAL, self._handle_timer)
        )

    def _listen(self, name: str, unsub: CALLBACK_TYPE) -> None:
        self._stop(name)
        self._unsubs[name] = unsub

    def _stop(self, name: str) -> None:
        if unsub := self._unsubs.pop(name, None):
            unsub()
