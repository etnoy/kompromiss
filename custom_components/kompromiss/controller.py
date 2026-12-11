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

from .const import OUTPUT_ENTITY, OUTPUT_SWITCH, REPLAN_INTERVAL
from .history import BUCKET, SPEND_HOURS, PlanHistory, Sample
from .issues import IssueTracker, active
from .learning import HouseLearning
from .models import (
    ControllerState,
    ElectricityPriceData,
    OutputCommand,
    TrackedEntities,
)
from .output import HeatPumpOutput
from .repositories import Repositories
from .services.planning import PlanningService
from .status import cold_room_notice, problems

_LOGGER = logging.getLogger(__name__)

ISSUE_CHECK_INTERVAL = timedelta(seconds=60)

RECORDED_POWER_INTERVAL = timedelta(seconds=BUCKET)

SENSOR_COOLDOWN = 60


def _price_at(prices: list[ElectricityPriceData], now: float) -> float | None:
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
    def __init__(  # pylint: disable=too-many-arguments,too-many-positional-arguments
        self,
        hass: HomeAssistant,
        repositories: Repositories,
        outdoor_temperature_entity_ids: list[str],
        indoor_temperature_entity_ids: list[str],
        history: PlanHistory | None = None,
    ):
        self._hass = hass
        self.planning = PlanningService(
            repositories.entities,
            repositories.prices,
            repositories.weather,
            outdoor_temperature_entity_ids,
            indoor_temperature_entity_ids,
            learned_model=repositories.learned_model,
        )
        self._output = HeatPumpOutput(hass, repositories.heat_pump)
        self._output.on_error_change = self._notify_subscribers
        self._issues = repositories.issues
        self._issue_tracker = IssueTracker()
        self._notifications = repositories.notifications
        self._recorded_power = repositories.recorded_power
        self._recorded: dict[int, float] = {}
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
        self._unsubs: dict[str, CALLBACK_TYPE] = {}
        self._next_plan_at: float | None = None
        self._options_applied = False
        self.history = history or PlanHistory()
        self.learning = HouseLearning(
            self.history, self.planning, recorded=lambda: self._recorded
        )

    @property
    def output(self) -> HeatPumpOutput:
        return self._output

    @property
    def next_plan_at(self) -> float | None:
        return self._next_plan_at

    def metered(self, now: float) -> list[tuple[float, float]]:
        return self.history.metered(now, recorded=self._recorded)

    async def _async_read_recorded_power(self, _now: datetime | None = None) -> None:
        entity_ids = list(self.planning.power_entity_ids)
        now = time.time()
        recorded = await self._recorded_power.async_quarter_energy(
            entity_ids, now - SPEND_HOURS * 3600 - BUCKET, now
        )
        if list(self.planning.power_entity_ids) != entity_ids:
            return
        first = not self._recorded
        self._recorded = recorded
        assumed = self.planning.regulator.electricity.source == "assumed"
        if first and recorded and assumed:
            await self.learning.async_refit_electricity(self._hass)

    def _read_recorded_power_soon(self) -> None:
        self._hass.async_create_background_task(
            self._async_read_recorded_power(), "Read the heat pump's recorded power"
        )

    @property
    def running(self) -> bool:
        return self._hass.state is CoreState.running

    def readiness(self) -> list[dict[str, Any]]:
        return self.planning.readiness(self.running)

    def async_subscribe_sensor(
        self, callback: Callable[[ControllerState], Any]
    ) -> None:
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
        if not self.running:
            return
        now = time.time()
        found = active(problems(self, now))
        self._issues.sync(self._issue_tracker.update(found, now))

    def _update_cold_notice(self) -> None:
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
        self._issues.clear()
        self._notifications.dismiss()
        self._noticed = ()

    async def async_subscribe(self) -> None:
        self._started = True
        self._track_sensors()
        self._output.start()
        self._listen(
            "shutdown",
            self._hass.async_add_shutdown_job(
                HassJob(self.async_hold, "Keep the last plan through the stop")
            ),
        )
        if self._hass.state is not CoreState.running:
            self._listen("started", async_at_started(self._hass, self._async_started))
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
        self._listen(
            "recorded_power",
            async_track_time_interval(
                self._hass,
                self._async_read_recorded_power,
                RECORDED_POWER_INTERVAL,
                cancel_on_shutdown=True,
            ),
        )
        if self._hass.state is CoreState.running:
            self._read_recorded_power_soon()
        await self._plan_now()

    def async_unsubscribe(self) -> None:
        self._stop_planning()
        self._output.stop()
        for name in list(self._unsubs):
            self._stop(name)

    async def async_hold(self) -> None:
        async with self._regulation_lock:
            self._stop_planning()
            await self.planning.async_store_told()

    async def async_release(self) -> None:
        async with self._regulation_lock:
            self._stop_planning()
            await self._async_send(self.planning.fallback(), hand_back=True)
            await self.planning.async_store_told()

    def _stop_planning(self) -> None:
        self._started = False
        self._sensor_debouncer.async_cancel()
        self._stop("timer")
        self._next_plan_at = None

    async def async_set_sensors(self, outdoor: list[str], indoor: list[str]) -> None:
        async with self._regulation_lock:
            self.planning.set_sensors(outdoor, indoor)
            if self._started:
                self._track_sensors()
            await self._regulate()

    async def async_set_enabled(self, enabled: bool) -> None:
        async with self._regulation_lock:
            self.planning.set_enabled(enabled)
            if self._started:
                await self._regulate()
            else:
                await self._notify_subscribers()

    async def async_clear_learned(self) -> None:
        async with self._regulation_lock:
            await self.planning.async_clear_learned()
            if self._started:
                await self._regulate()
            else:
                await self._notify_subscribers()

    async def update_parameters_from_options(self, options: dict) -> None:
        async with self._regulation_lock:
            output = options.get(OUTPUT_ENTITY, self._output.entity_id or "") or None
            switch = options.get(OUTPUT_SWITCH, self._output.switch_id or "") or None
            if output != self._output.entity_id or switch != self._output.switch_id:
                if self._started and output != self._output.entity_id:
                    await self._async_send(self.planning.fallback(), hand_back=True)
                elif self._started:
                    await self._output.async_release_switch()
                self._output.set_entity(output)
                self._output.set_switch(switch)
                if self._started:
                    self._output.start()
            tracked = self.planning.tracked_entities()
            self.planning.apply_options(options)
            self._forget_replaced(tracked)
            if self._started:
                if self.planning.tracked_entities() != tracked:
                    self._track_sensors()
                await self._regulate()

    def _forget_replaced(self, before: TrackedEntities) -> None:
        if not self._options_applied:
            self._options_applied = True
            return
        after = self.planning.tracked_entities()
        if after.supply != before.supply:
            self.history.forget_supply()
        if after.return_water != before.return_water:
            self.history.forget_return()
        if after.power != before.power:
            self.history.forget_power()
            self._recorded = {}
            self._read_recorded_power_soon()
        if after.tank != before.tank:
            self.history.forget_tank()
        if after.addon != before.addon:
            self.history.forget_addon()
        if after.compressor != before.compressor:
            self.history.forget_compressor()

    def _track_sensors(self) -> None:
        tracked = self.planning.tracked_entities()
        for name in (
            "planning",
            "supply",
            "return",
            "setpoint",
            "power",
            "tank",
            "addon",
            "compressor",
            "reported",
            "weather",
        ):
            self._stop(name)
        if tracked.planning:
            self._listen(
                "planning",
                async_track_state_change_event(
                    self._hass, list(tracked.planning), self._handle_sensor_change
                ),
            )
        if tracked.supply:
            self._listen(
                "supply",
                async_track_state_change_event(
                    self._hass, [tracked.supply], self._handle_supply_change
                ),
            )
        if tracked.return_water:
            self._listen(
                "return",
                async_track_state_change_event(
                    self._hass, [tracked.return_water], self._handle_supply_change
                ),
            )
        if tracked.setpoint:
            self._listen(
                "setpoint",
                async_track_state_change_event(
                    self._hass, [tracked.setpoint], self._handle_supply_change
                ),
            )
        if tracked.power:
            self._listen(
                "power",
                async_track_state_change_event(
                    self._hass, list(tracked.power), self._handle_power_change
                ),
            )
        if tracked.tank:
            self._listen(
                "tank",
                async_track_state_change_event(
                    self._hass, [tracked.tank], self._handle_tank_change
                ),
            )
        if tracked.addon:
            self._listen(
                "addon",
                async_track_state_change_event(
                    self._hass, list(tracked.addon), self._handle_addon_change
                ),
            )
        if tracked.compressor:
            self._listen(
                "compressor",
                async_track_state_change_event(
                    self._hass, [tracked.compressor], self._handle_compressor_change
                ),
            )
        if tracked.weather:
            self._listen(
                "weather",
                async_track_state_change_event(
                    self._hass, [tracked.weather], self._handle_weather_change
                ),
            )
        if tracked.reported:
            self._listen(
                "reported",
                async_track_state_change_event(
                    self._hass, [tracked.reported], self._handle_reported_change
                ),
            )

    async def _handle_sensor_change(self, event: Event[EventStateChangedData]) -> None:
        old, new = event.data["old_state"], event.data["new_state"]
        if old is not None and new is not None and old.state == new.state:
            return
        await self._sensor_debouncer.async_call()

    async def _plan_now(self) -> None:
        async with self._regulation_lock:
            if self._started:
                await self._regulate()

    async def _sensors_changed(self) -> None:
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
        self._record_water(now)
        if changed:
            await self._notify_subscribers()

    async def _handle_power_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        self.history.record_power(time.time(), self.planning.power)

    async def _handle_tank_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        changed = self.planning.update_tank()
        self.history.record_tank(time.time(), self.planning.tank_temperature)
        if changed:
            await self._notify_subscribers()

    async def _handle_addon_change(
        self, event: Event[EventStateChangedData] | None = None
    ) -> None:
        if event is not None:
            old, new = event.data["old_state"], event.data["new_state"]
            if old is not None and new is not None and old.state == new.state:
                return
        self.history.record_addon(time.time(), self.planning.update_addon())
        await self._notify_subscribers()

    async def _handle_compressor_change(
        self, event: Event[EventStateChangedData] | None = None
    ) -> None:
        if event is not None:
            old, new = event.data["old_state"], event.data["new_state"]
            if old is not None and new is not None and old.state == new.state:
                return
        self.history.record_compressor(time.time(), self.planning.update_compressor())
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
        self._read_recorded_power_soon()
        await self._plan_now()

    async def _regulate(self) -> None:
        solved_before = self.planning.solved_at
        await self._async_send(await self.planning.async_plan())
        self.planning.update_reported(self._expected_report())
        self._record_history(fresh=self.planning.solved_at != solved_before)
        self._schedule_next_plan()
        await self._notify_subscribers()

    def _record_history(self, fresh: bool) -> None:
        now = time.time()
        planning = self.planning
        state = planning.state
        outdoor = state.actual_outdoor_temperature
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
                hot_water=state.hot_water if fresh else None,
                supply_status=str(planning.supply_status()),
                reported_status=str(planning.reported.status(now)),
            ),
            plan=[float(step["temperature"]) for step in plan] if plan else None,
            time_step=planning.time_step,
        )
        self._record_water(now)

    def _record_water(self, now: float) -> None:
        planning = self.planning
        self.history.record_supply(now, planning.supply_temperature)
        self.history.record_return(now, planning.return_temperature)
        self.history.record_setpoint(now, planning.heating_setpoint)
        self.history.record_power(now, planning.power)
        self.history.record_tank(now, planning.tank_temperature)
        self.history.record_addon(now, planning.addon_stages)
        self.history.record_compressor(now, planning.compressor_reading)

    async def _async_send(
        self, command: OutputCommand, *, hand_back: bool = False
    ) -> None:
        await self._output.async_send(
            command.value,
            command.source,
            active=self.planning.enabled and not hand_back,
        )

    def _expected_report(self) -> float | None:
        if self._output.entity_id:
            return self._output.sent
        return self.planning.planned

    def _schedule_next_plan(self) -> None:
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
