import asyncio
import logging
import time
from collections.abc import Callable, Mapping
from datetime import datetime, timedelta, tzinfo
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
from homeassistant.util import dt as dt_util

from .const import OUTPUT_ENTITY, OUTPUT_SWITCH, REPLAN_INTERVAL
from .history import (
    BUCKET,
    RETENTION,
    SPEND_HOURS,
    PlanHistory,
    Sample,
    first_whole_day,
    hourly_savings,
)
from .issues import IssueTracker, active
from .learning import HouseLearning
from .models import Delivery, OutputCommand, PlanInputs, RecordedPower
from .output import HeatPumpOutput
from .repositories import Repositories
from .services.planning import PlanningService
from .services.sensors import Sensors
from .status import cold_room_notice, problems

_LOGGER = logging.getLogger(__name__)

ISSUE_CHECK_INTERVAL = timedelta(seconds=60)

RECORDED_POWER_INTERVAL = timedelta(seconds=BUCKET)

SENSOR_COOLDOWN = 60


def _ids(entity_id: str | None) -> tuple[str, ...]:
    return (entity_id,) if entity_id else ()


class TemperatureController:
    def __init__(
        self,
        hass: HomeAssistant,
        repositories: Repositories,
        sensors: Sensors,
        history: PlanHistory | None = None,
    ):
        self._hass = hass
        self.planning = PlanningService(repositories, sensors)
        self._output = HeatPumpOutput(hass, repositories.heat_pump)
        self._output.on_error_change = self._notify_subscribers
        self._issues = repositories.issues
        self._issue_tracker = IssueTracker()
        self._notifications = repositories.notifications
        self._recorded_power = repositories.recorded_power
        self._saving = repositories.saving
        self._recorded = RecordedPower()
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
        self._subscribers: list[Callable[[], Any]] = []
        self._unsubs: dict[str, CALLBACK_TYPE] = {}
        self._next_plan_at: float | None = None
        self._recorded_inputs: PlanInputs | None = None
        self._options_applied = False
        self.history = history or PlanHistory()
        self.planning.meter.record = self.history.meter
        self.learning = HouseLearning(
            self.history, self.planning, recorded=lambda: self._recorded
        )

    @property
    def output(self) -> HeatPumpOutput:
        return self._output

    @property
    def next_plan_at(self) -> float | None:
        return self._next_plan_at

    @property
    def recorded_power(self) -> RecordedPower:
        return self._recorded

    def metered(self, now: float) -> list[tuple[int, float, float]]:
        return self.history.metering(now, recorded=self._recorded.energy)[0]

    @property
    def saving_statistic_id(self) -> str:
        return self._saving.statistic_id

    def spend(self, now: float, detail: bool = True) -> dict[str, Any]:
        quarters, stuck = self._month(now, self._recorded.energy)
        return self.history.ledger.spend(
            quarters,
            now,
            dt_util.get_default_time_zone(),
            detail=detail,
            stuck=stuck,
        )

    def _month(
        self, now: float, recorded: Mapping[int, float]
    ) -> tuple[list[tuple[int, float, float]], list[tuple[int, float]]]:
        return self.history.metering(now, hours=RETENTION / 3600, recorded=recorded)

    async def _async_read_recorded_power(self, _now: datetime | None = None) -> None:
        entity_ids = list(self.planning.sensors.power)
        now = time.time()
        recorded = await self._recorded_power.async_quarter_power(
            entity_ids, now - SPEND_HOURS * 3600 - BUCKET, now
        )
        if list(self.planning.sensors.power) != entity_ids:
            return
        first = not self._recorded.energy
        self._recorded = recorded
        self.history.meter.use(entity_ids, recorded)
        zone = dt_util.get_default_time_zone()
        month, stuck = self._month(now, recorded.energy)
        self.history.ledger.settle(month, now, zone, stuck)
        await self._async_write_saving(month, now, zone)
        assumed = self.planning.regulator.house.electricity.source == "assumed"
        if first and recorded.energy and assumed:
            await self.learning.async_refit_electricity(self._hass)

    async def _async_write_saving(
        self, month: list[tuple[int, float, float]], now: float, zone: tzinfo
    ) -> None:
        source = self.planning.prices.source()
        if not month or source is None or not source.currency:
            return
        await self._saving.async_write(
            source.currency,
            hourly_savings(month, zone),
            backfill_from=first_whole_day(
                now, zone, now // BUCKET * BUCKET - RETENTION
            ),
            refresh_from=first_whole_day(now, zone, now - SPEND_HOURS * 3600),
            until=now,
        )

    def _read_recorded_power_soon(self) -> None:
        self._hass.async_create_background_task(
            self._async_read_recorded_power(), "Read the heat pump's recorded power"
        )

    @property
    def running(self) -> bool:
        return self._hass.state is CoreState.running

    def readiness(self) -> list[dict[str, Any]]:
        return self.planning.readiness(self.running)

    def async_subscribe_sensor(self, callback: Callable[[], Any]) -> None:
        if callback not in self._subscribers:
            self._subscribers.append(callback)

    def async_unsubscribe_sensor(self, callback: Callable[[], Any]) -> None:
        if callback in self._subscribers:
            self._subscribers.remove(callback)

    async def _notify_subscribers(self) -> None:
        for callback in self._subscribers:
            callback()
        self._update_issues()
        self._update_cold_notice()

    def _update_issues(self) -> None:
        if not self.running:
            return
        now = time.time()
        found = active(problems(self, now))
        self._issues.sync(self._issue_tracker.update(found, now))

    def _update_cold_notice(self) -> None:
        rooms = self.planning.readings.cold_rooms
        if rooms == self._noticed:
            return
        self._noticed = rooms
        if not rooms:
            self._notifications.dismiss()
            return
        self._notifications.show(
            *cold_room_notice(
                self.planning.thermometers.cold_room_names(),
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

    async def async_set_sensors(
        self, outdoor: list[str], indoor: list[str], names: Mapping[str, str]
    ) -> None:
        async with self._regulation_lock:
            self.planning.set_sensors(outdoor, indoor, names)
            if self._started:
                self._track_sensors()
            await self._regulate()

    async def async_set_enabled(self, enabled: bool) -> None:
        async with self._regulation_lock:
            self.planning.enabled = enabled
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
            tracked = self.planning.sensors
            detecting = self.planning.addon_detection
            self.planning.apply_options(options)
            self._forget_replaced(tracked)
            if self._started:
                if self.planning.sensors != tracked:
                    self._track_sensors()
                if (tracked.addon, detecting) != self._addon_source():
                    await self.learning.async_refit_electricity(self._hass)
                await self._regulate()

    def _addon_source(self) -> tuple[tuple[str, ...], bool]:
        return self.planning.sensors.addon, self.planning.addon_detection

    def _forget_replaced(self, before: Sensors) -> None:
        if not self._options_applied:
            self._options_applied = True
            return
        after = self.planning.sensors
        if after.supply != before.supply:
            self.history.forget_supply()
        if after.return_water != before.return_water:
            self.history.forget_return()
        if after.setpoint != before.setpoint:
            self.history.forget_setpoint()
        if after.power != before.power:
            self.history.forget_power()
            self._recorded = RecordedPower()
            self.history.meter.use(self.planning.sensors.power, self._recorded)
            self._read_recorded_power_soon()
        if after.tank != before.tank:
            self.history.forget_tank()
        if after.addon != before.addon:
            self.history.forget_addon()
        if after.compressor != before.compressor:
            self.history.forget_compressor()

    def _watched(self, sensors: Sensors) -> dict[str, tuple[tuple[str, ...], Any]]:
        return {
            "planning": (sensors.planning, self._handle_sensor_change),
            "supply": (_ids(sensors.supply), self._handle_supply_change),
            "return": (_ids(sensors.return_water), self._handle_supply_change),
            "setpoint": (_ids(sensors.setpoint), self._handle_supply_change),
            "power": (sensors.power, self._handle_power_change),
            "tank": (_ids(sensors.tank), self._handle_tank_change),
            "addon": (sensors.addon, self._handle_addon_change),
            "compressor": (_ids(sensors.compressor), self._handle_compressor_change),
            "reported": (_ids(sensors.reported), self._handle_reported_change),
            "weather": (_ids(sensors.weather), self._handle_weather_change),
        }

    def _track_sensors(self) -> None:
        for name, (entity_ids, handler) in self._watched(self.planning.sensors).items():
            self._stop(name)
            if entity_ids:
                self._listen(
                    name,
                    async_track_state_change_event(
                        self._hass, list(entity_ids), handler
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
        self.history.record_power(time.time(), self.planning.instruments.power)
        self.planning.update_checks()

    async def _handle_tank_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        changed = self.planning.update_tank()
        self.history.record_tank(time.time(), self.planning.instruments.tank)
        self.planning.update_checks()
        if changed:
            await self._notify_subscribers()

    async def _handle_addon_change(
        self, event: Event[EventStateChangedData] | None = None
    ) -> None:
        if event is not None:
            old, new = event.data["old_state"], event.data["new_state"]
            if old is not None and new is not None and old.state == new.state:
                return
        self.history.record_addon(
            time.time(),
            self.planning.update_addon(),
            self.planning.instruments.addon_running,
        )
        self.planning.update_checks()
        await self._notify_subscribers()

    async def _handle_compressor_change(
        self, event: Event[EventStateChangedData] | None = None
    ) -> None:
        if event is not None:
            old, new = event.data["old_state"], event.data["new_state"]
            if old is not None and new is not None and old.state == new.state:
                return
        self.history.record_compressor(time.time(), self.planning.update_compressor())
        self.planning.update_checks()
        await self._notify_subscribers()

    async def _handle_reported_change(
        self, _event: Event[EventStateChangedData] | None = None
    ) -> None:
        self.planning.update_checks()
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
        self.planning.regulator.house.zone = dt_util.get_default_time_zone()
        solved_before = self.planning.solved_at
        await self._async_send(await self.planning.async_plan())
        self.planning.update_reported(self._expected_report())
        self._record_history(fresh=self.planning.solved_at != solved_before)
        self._schedule_next_plan()
        await self._notify_subscribers()

    def _record_history(self, fresh: bool) -> None:
        now = time.time()
        planning = self.planning
        readings = planning.readings
        told = planning.told
        plan = planning.plan if planning.planned is not None else None
        estimate = planning.regulator.learning()["filter"] if fresh else {}
        delivery = self._delivery_to_record()
        self.history.record(
            now,
            Sample(
                indoor=readings.indoor,
                outdoor=readings.outdoor,
                told=told,
                heat=(
                    None
                    if told is None
                    else planning.regulator.heat_for(told, readings.outdoor)
                ),
                price=planning.prices.at(now) if planning.prices.enabled else None,
                paused=not planning.enabled,
                reported=planning.reported.value,
                emitter=estimate.get("emitter"),
                disturbance=estimate.get("disturbance"),
                hot_water=delivery.hot_water,
                covered=delivery.covered,
                supply_status=str(planning.water.supply_status(now)),
                reported_status=str(planning.reported.status(now)),
            ),
            plan=list(plan.indoor) if plan else None,
            time_step=planning.regulator.settings.time_step,
        )
        self._record_water(now)

    def _delivery_to_record(self) -> Delivery:
        inputs = self.planning.inputs
        if inputs is None or inputs is self._recorded_inputs:
            return Delivery()
        self._recorded_inputs = inputs
        return inputs.delivery

    def _record_water(self, now: float) -> None:
        instruments = self.planning.instruments
        self.history.record_supply(now, instruments.supply)
        self.history.record_return(now, instruments.return_water)
        self.history.record_setpoint(now, instruments.setpoint)
        self.history.record_power(now, instruments.power)
        self.history.record_tank(now, instruments.tank)
        self.history.record_addon(
            now, instruments.addon_stages, instruments.addon_running
        )
        self.history.record_compressor(now, instruments.compressor_reading)
        self.planning.update_checks()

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
