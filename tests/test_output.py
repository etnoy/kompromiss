import asyncio
import time
from datetime import timedelta
from importlib.util import find_spec

import pytest
from homeassistant.components.number import NumberDeviceClass, NumberEntity
from homeassistant.const import STATE_UNAVAILABLE, UnitOfTemperature
from homeassistant.core import ServiceCall
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util
from homeassistant.util.unit_system import METRIC_SYSTEM, US_CUSTOMARY_SYSTEM

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.error import OutputError
from custom_components.kompromiss.models import NumberState
from custom_components.kompromiss.output import (
    REPEAT_INTERVAL,
    STUCK_AFTER,
    HeatPumpOutput,
    OutputSource,
    fit,
)
from custom_components.kompromiss.repositories import HeatPumpRepository
from custom_components.kompromiss.services.reported import (
    PERSIST,
    ReportedCheck,
    ReportedStatus,
)
from custom_components.kompromiss.services.supply import SupplyReading, heat_curve
from custom_components.kompromiss.status import problems
from tests.helpers import INDOOR, OUTDOOR, end_sensor_cooldown, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

DEVICE = "number.ohmigo_temperature_set"
REPORTED = "sensor.heat_pump_outdoor"
ATTRIBUTES = {"min": -40.0, "max": 40.0, "step": 0.1, "unit_of_measurement": "°C"}
OPTIONS = {const.PREDICTION_HORIZON: 8, const.OUTPUT_ENTITY: DEVICE}


@pytest.fixture
async def device(hass):
    calls: list[float] = []
    assert await async_setup_component(hass, "number", {})

    async def set_value(call: ServiceCall) -> None:
        value = float(call.data["value"])
        calls.append(value)
        hass.states.async_set(call.data["entity_id"], str(value), ATTRIBUTES)

    hass.services.async_register("number", "set_value", set_value)
    hass.states.async_set(DEVICE, "10.0", ATTRIBUTES)
    return calls


async def setup(hass, indoor="20.5", **options):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, indoor)
    entry = mock_entry(**(OPTIONS | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry, hass.data[DOMAIN][entry.entry_id]


def test_values_fit_the_entity():
    number = NumberState(value=None, minimum=-40.0, maximum=40.0, step=0.1)

    assert fit(number, 3.14159) == 3.1
    assert fit(number, -55.0) == -40.0
    assert fit(number, 41.0) == 40.0


async def test_the_plan_is_sent_to_the_device(hass, device):
    _, controller = await setup(hass)

    planned = controller.planning.plan.sent[0]
    assert device
    assert device[-1] == pytest.approx(round(planned, 1))
    assert controller.output.source is OutputSource.PLAN
    assert controller.output.sent == device[-1]
    assert float(hass.states.get(DEVICE).state) == device[-1]


HOUSE = {
    OUTDOOR: ("-5", "23"),
    INDOOR: ("20", "68"),
    "sensor.supply": ("40", "104"),
    "sensor.return": ("35", "95"),
    "sensor.tank": ("50", "122"),
    "sensor.setpoint": ("45", "113"),
    REPORTED: ("-10", "14"),
}
HOUSE_OPTIONS = {
    const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
    const.RETURN_TEMPERATURE_SENSOR: "sensor.return",
    const.HOT_WATER_TANK_SENSOR: "sensor.tank",
    const.HEATING_SETPOINT_SENSOR: "sensor.setpoint",
    const.REPORTED_TEMPERATURE_SENSOR: REPORTED,
}


class Simulator(NumberEntity):
    _attr_should_poll = False
    _attr_device_class = NumberDeviceClass.TEMPERATURE
    _attr_native_unit_of_measurement = UnitOfTemperature.CELSIUS
    _attr_native_min_value = -40.0
    _attr_native_max_value = 40.0
    _attr_native_step = 0.1
    _attr_native_value = 10.0

    def __init__(self, name: str) -> None:
        self.entity_id = f"number.{name}"

    async def async_set_native_value(self, value: float) -> None:
        self._attr_native_value = round(value, 1)
        self.async_write_ha_state()


async def run_house(hass, units, name):
    hass.config.units = units
    unit = units.temperature_unit
    for entity_id, (celsius, fahrenheit) in HOUSE.items():
        hass.states.async_set(
            entity_id,
            celsius if unit == UnitOfTemperature.CELSIUS else fahrenheit,
            {"device_class": "temperature", "unit_of_measurement": unit},
        )
    simulator = Simulator(name)
    await hass.data["number"].async_add_entities([simulator])
    assert hass.states.get(simulator.entity_id).attributes["unit_of_measurement"] == (
        unit
    )
    entry = mock_entry(
        **(OPTIONS | HOUSE_OPTIONS | {const.OUTPUT_ENTITY: simulator.entity_id})
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    planning = hass.data[DOMAIN][entry.entry_id].planning
    output = hass.data[DOMAIN][entry.entry_id].output
    assert output.source is OutputSource.PLAN
    assert output.error is None
    assert output.sent == pytest.approx(simulator.native_value, abs=0.06)
    readings = {
        "used": planning.thermometers.readings,
        "outdoor": planning.thermometers.outdoor_sensors(),
        "indoor": planning.thermometers.indoor_sensors(),
        "supply": planning.instruments.supply,
        "return": planning.instruments.return_water,
        "tank": planning.instruments.tank,
        "setpoint": planning.instruments.setpoint,
        "reported": planning.reported.value,
    }
    sent = simulator.native_value
    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return readings, sent, simulator.native_value


async def test_a_house_in_fahrenheit_is_run_like_the_same_house_in_celsius(hass):
    assert await async_setup_component(hass, "number", {})

    celsius = await run_house(hass, METRIC_SYSTEM, "celsius")
    fahrenheit = await run_house(hass, US_CUSTOMARY_SYSTEM, "fahrenheit")

    assert celsius[0]["used"].outdoor == -5.0
    assert celsius[0]["used"].indoor == 20.0
    assert fahrenheit[0] == celsius[0]
    assert fahrenheit[1] == pytest.approx(celsius[1], abs=0.11)
    assert fahrenheit[2] == celsius[2] == -5.0


@pytest.mark.parametrize(
    ("unit", "low", "high", "sent"),
    [
        ("°C", -10, 20, [-10.0, 20.0, 3.0]),
        ("°F", 14, 68, [14.0, 68.0, 37.4]),
        ("K", 263.15, 293.15, [263.15, 293.15, 276.15]),
    ],
)
@pytest.mark.parametrize("domain", ["number", "input_number"])
async def test_the_device_gets_the_temperature_in_its_own_unit_and_range(
    hass, domain, unit, low, high, sent
):
    simulator = f"{domain}.simulator"
    attributes = {"min": low, "max": high, "step": 0.1, "unit_of_measurement": unit}
    calls = []

    async def set_value(call: ServiceCall) -> None:
        calls.append(call.data["value"])
        hass.states.async_set(simulator, str(call.data["value"]), attributes)

    hass.services.async_register(domain, "set_value", set_value)
    hass.states.async_set(simulator, str(low + 1), attributes)
    output = HeatPumpOutput(hass, HeatPumpRepository(hass))
    output.set_entity(simulator)

    for wanted, placed in ((-30.0, -10.0), (30.0, 20.0), (3.0, 3.0), (3.0, 3.0)):
        await output.async_send(wanted, OutputSource.PLAN)
        assert output.sent == pytest.approx(placed)
        assert output.error is None

    assert calls == sent


async def test_without_a_plan_the_device_gets_the_real_temperature(hass, device):
    _, controller = await setup(hass, indoor=STATE_UNAVAILABLE)

    assert device == [-2.0]
    assert controller.output.source is OutputSource.FALLBACK


async def test_an_unchanged_value_is_not_sent_again(hass, device):
    _, controller = await setup(hass)
    sent = len(device)

    await controller.output.async_send(device[-1] + 0.04, OutputSource.PLAN)
    assert len(device) == sent


async def repeat_due(hass):
    async_fire_time_changed(
        hass, dt_util.utcnow() + REPEAT_INTERVAL + timedelta(seconds=1)
    )
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_an_unchanged_value_is_repeated_for_the_safety_timer(hass, device):
    await setup(hass)
    sent = list(device)

    await repeat_due(hass)

    assert device == [*sent, sent[-1]]


async def test_nothing_is_repeated_without_a_current_temperature(
    hass, device, monkeypatch
):
    _, controller = await setup(hass)

    hass.states.async_set(OUTDOOR, STATE_UNAVAILABLE)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert controller.output.source is OutputSource.PLAN

    later = time.time() + const.SENSOR_GRACE_PERIOD + 1
    monkeypatch.setattr(time, "time", lambda: later)
    hass.states.async_set(INDOOR, "20.6")
    await end_sensor_cooldown(hass, later)
    sent = len(device)
    await repeat_due(hass)

    assert len(device) == sent
    assert controller.output.source is None
    assert controller.output.sent is None


async def test_unloading_hands_the_heat_pump_back(hass, device):
    entry, _ = await setup(hass)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert device[-1] == -2.0


async def test_a_stop_keeps_the_last_plan_on_the_device(hass, device):
    _, controller = await setup(hass)
    sent = len(device)

    await controller.async_hold()

    assert len(device) == sent
    assert controller.next_plan_at is None


async def test_handing_back_keeps_what_was_told(hass, device, hass_storage):
    entry, controller = await setup(hass)
    told = controller.planning.told

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    saved = hass_storage[f"{DOMAIN}.{entry.entry_id}.learned_model"]["data"]["told"]
    assert saved[1] == told
    assert device[-1] == -2.0


@pytest.mark.parametrize(("ago", "start"), [(60.0, 8.0), (2 * 3600.0, -2.0)])
async def test_a_restart_moves_on_from_what_was_told(
    hass, device, hass_storage, ago, start
):
    entry, _ = await setup(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    key = f"{DOMAIN}.{entry.entry_id}.learned_model"
    hass_storage[key]["data"]["told"] = [time.time() - ago, 8.0]

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    reach = const.DEFAULT_OUTDOOR_RAMP_LIMIT * min(ago / const.DEFAULT_TIME_STEP, 1)
    assert abs(device[-1] - start) <= reach + 0.1


async def test_the_device_is_set_again_when_it_comes_back(hass, device):
    _, controller = await setup(hass)
    planned = device[-1]

    hass.states.async_set(DEVICE, STATE_UNAVAILABLE, ATTRIBUTES)
    await hass.async_block_till_done()
    assert controller.output.error == "unavailable"

    hass.states.async_set(DEVICE, "15.0", ATTRIBUTES)
    await hass.async_block_till_done()
    await asyncio.sleep(0)
    assert device[-1] == planned
    assert hass.states.get(DEVICE).state == str(planned)


async def test_without_a_device_nothing_is_sent(hass, device):
    _, controller = await setup(hass, **{const.OUTPUT_ENTITY: ""})

    assert device == []
    assert controller.output.entity_id is None


def test_a_difference_is_reported_only_when_it_lasts():
    check = ReportedCheck()
    check.entity_id = REPORTED
    check.update(0, 5.0, 5.4)
    assert check.status(0) is ReportedStatus.MATCHING

    check.update(10, 12.0, 5.4)
    assert check.status(10 + PERSIST - 1) is ReportedStatus.MATCHING
    assert check.status(10 + PERSIST) is ReportedStatus.DIFFERS

    check.update(20 + PERSIST, 5.0, 5.4)
    assert check.status(20 + PERSIST) is ReportedStatus.MATCHING


async def test_the_heat_pump_reading_is_compared_with_what_was_sent(hass, device):
    hass.states.async_set(REPORTED, "30.0")
    _, controller = await setup(hass, **{const.REPORTED_TEMPERATURE_SENSOR: REPORTED})

    assert controller.planning.reported.value == 30.0
    assert controller.planning.reported.expected == controller.output.sent
    assert controller.planning.reported.status(time.time()) is ReportedStatus.WAITING

    hass.states.async_set(REPORTED, str(controller.output.sent))
    await hass.async_block_till_done()
    assert controller.planning.reported.status(time.time()) is ReportedStatus.MATCHING

    hass.states.async_set(REPORTED, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    assert (
        controller.planning.reported.status(time.time()) is ReportedStatus.UNAVAILABLE
    )


RELAY = "switch.ohmigo_relay"


@pytest.fixture
async def relay(hass):
    calls: list[str] = []
    assert await async_setup_component(hass, "switch", {})

    async def switch(call: ServiceCall) -> None:
        calls.append(call.service)
        hass.states.async_set(
            call.data["entity_id"], "on" if call.service == "turn_on" else "off"
        )

    hass.services.async_register("switch", "turn_on", switch)
    hass.services.async_register("switch", "turn_off", switch)
    hass.states.async_set(RELAY, "off")
    return calls


async def test_the_relay_is_turned_on_after_the_temperature(hass, device, relay):
    _, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})

    assert device
    assert set(relay) == {"turn_on"}
    assert hass.states.get(RELAY).state == "on"
    assert controller.output.error is None


async def test_the_relay_is_renewed_with_every_repeat(hass, device, relay):
    await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    before = len(relay)

    await repeat_due(hass)
    await repeat_due(hass)

    assert relay[before:] == ["turn_on", "turn_on"]


async def test_a_relay_that_falls_to_bypass_is_turned_on_again(hass, device, relay):
    await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    before = len(relay)

    hass.states.async_set(RELAY, "off")
    await hass.async_block_till_done()

    assert relay[before:] == ["turn_on"]
    assert hass.states.get(RELAY).state == "on"


async def test_pausing_turns_the_relay_off(hass, device, relay):
    _, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    before = len(relay)

    await controller.async_set_enabled(False)
    assert relay[before:] == ["turn_off"]
    assert device[-1] == -2.0

    await repeat_due(hass)
    assert relay[before:] == ["turn_off"]

    await controller.async_set_enabled(True)
    assert relay[before:] == ["turn_off", "turn_on"]


async def test_a_paused_relay_turned_on_by_hand_is_left_alone(hass, device, relay):
    _, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    await controller.async_set_enabled(False)
    before = len(relay)

    hass.states.async_set(RELAY, "on")
    await hass.async_block_till_done()
    await repeat_due(hass)

    assert relay[before:] == []


async def test_a_relay_offline_during_the_pause_is_turned_off_when_it_is_back(
    hass, device, relay
):
    _, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    before = len(relay)
    hass.states.async_set(RELAY, STATE_UNAVAILABLE)
    await hass.async_block_till_done()

    await controller.async_set_enabled(False)
    await repeat_due(hass)
    assert relay[before:] == []
    assert controller.output.error == f"{RELAY} is unavailable"

    hass.states.async_set(RELAY, "on")
    await hass.async_block_till_done()
    assert relay[before:] == ["turn_off"]
    assert controller.output.error is None

    hass.states.async_set(RELAY, "on")
    await repeat_due(hass)
    assert relay[before:] == ["turn_off"]


async def test_a_stop_leaves_the_relay_on(hass, device, relay):
    _, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    before = len(relay)

    await controller.async_hold()

    assert relay[before:] == []


async def test_unloading_turns_the_relay_off(hass, device, relay):
    entry, _ = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert relay[-1] == "turn_off"
    assert device[-1] == -2.0


async def test_without_a_temperature_the_relay_is_not_renewed(
    hass, device, relay, monkeypatch
):
    _, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})

    hass.states.async_set(OUTDOOR, STATE_UNAVAILABLE)
    later = time.time() + const.SENSOR_GRACE_PERIOD + 1
    monkeypatch.setattr(time, "time", lambda: later)
    hass.states.async_set(INDOOR, "20.6")
    await end_sensor_cooldown(hass, later)
    assert controller.output.sent is None
    renewed = len(relay)

    await repeat_due(hass)

    assert len(relay) == renewed
    assert relay[-1] == "turn_on"


async def test_an_unavailable_relay_is_reported(hass, device, relay):
    hass.states.async_set(RELAY, STATE_UNAVAILABLE)
    _, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})

    assert relay == []
    assert controller.output.error == f"{RELAY} is unavailable"


async def test_a_relay_without_a_device_is_left_alone(hass, device, relay):
    _, controller = await setup(
        hass, **{const.OUTPUT_ENTITY: "", const.OUTPUT_SWITCH: RELAY}
    )
    await controller.async_set_enabled(False)

    assert relay == []


async def test_choosing_another_relay_releases_the_old_one(hass, device, relay):
    entry, _ = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    other = "switch.other_relay"
    hass.states.async_set(other, "off")
    before = len(relay)

    hass.config_entries.async_update_entry(
        entry, options={**entry.options, const.OUTPUT_SWITCH: other}
    )
    await hass.async_block_till_done(wait_background_tasks=True)

    assert relay[before:] == ["turn_off", "turn_on"]
    assert hass.states.get(RELAY).state == "off"
    assert hass.states.get(other).state == "on"


async def test_a_relay_chosen_while_paused_is_turned_off(hass, device, relay):
    entry, controller = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    await controller.async_set_enabled(False)
    other = "switch.other_relay"
    hass.states.async_set(other, "on")

    hass.config_entries.async_update_entry(
        entry, options={**entry.options, const.OUTPUT_SWITCH: other}
    )
    await hass.async_block_till_done(wait_background_tasks=True)

    assert hass.states.get(other).state == "off"


async def test_choosing_another_device_hands_the_old_one_back(hass, device, relay):
    entry, _ = await setup(hass, **{const.OUTPUT_SWITCH: RELAY})
    other = "number.other_temperature_set"
    hass.states.async_set(other, "10.0", ATTRIBUTES)
    planned = float(hass.states.get(DEVICE).state)
    assert planned != -2.0
    before = len(relay)

    hass.config_entries.async_update_entry(
        entry, options={**entry.options, const.OUTPUT_ENTITY: other}
    )
    await hass.async_block_till_done(wait_background_tasks=True)

    assert float(hass.states.get(DEVICE).state) == -2.0
    assert float(hass.states.get(other).state) == pytest.approx(planned, abs=1.0)
    assert relay[before] == "turn_off"
    assert set(relay[before + 1 :]) == {"turn_on"}


class Relay:
    def __init__(self, state: str, minimum: float = -40.0) -> None:
        self.state = state
        self.minimum = minimum
        self.refuses_number = False
        self.refuses_switch = False
        self.value: float | None = 10.0
        self.turned: list[bool] = []

    def read(self, _entity_id: str) -> NumberState | None:
        if self.value is None:
            return None
        return NumberState(
            value=self.value, minimum=self.minimum, maximum=40.0, step=0.1
        )

    async def async_set(self, _entity_id: str, value: float) -> None:
        if self.refuses_number:
            raise OutputError("Device is offline")
        self.value = value

    def switch_on(self, _entity_id: str) -> bool | None:
        if self.state == STATE_UNAVAILABLE:
            return None
        return self.state == "on"

    def switch_off(self, _entity_id: str) -> bool:
        return self.state == "off"

    async def async_switch(self, _entity_id: str, on: bool) -> None:
        self.turned.append(on)
        if self.refuses_switch:
            raise OutputError("Relay is offline")


@pytest.fixture
def clock(monkeypatch):
    now = [1000.0]
    monkeypatch.setattr(time, "time", lambda: now[0])
    return now


def relay_output(hass, relay: Relay) -> HeatPumpOutput:
    output = HeatPumpOutput(hass, relay)
    output.set_entity(DEVICE)
    output.set_switch(RELAY)
    return output


async def test_a_plan_beyond_the_range_of_the_device_is_not_stuck(hass, clock):
    output = relay_output(hass, Relay("on", minimum=-20.0))

    await output.async_send(-25.0, OutputSource.PLAN)
    await output.async_send(-25.0, OutputSource.PLAN)
    clock[0] += 2 * STUCK_AFTER
    await output.async_send(-25.0, OutputSource.PLAN)

    assert output.sent == -20.0
    assert not output.stuck(clock[0])


async def test_a_refused_temperature_leaves_the_relay_off(hass):
    relay = Relay("off")
    relay.refuses_number = True
    output = relay_output(hass, relay)

    await output.async_send(1.0, OutputSource.PLAN)

    assert relay.turned == []
    assert output.error == "Device is offline"


async def test_a_relay_that_could_not_be_turned_off_is_tried_again(hass):
    relay = Relay("on")
    relay.refuses_switch = True
    output = relay_output(hass, relay)

    await output.async_send(-2.0, OutputSource.FALLBACK, active=False)
    assert relay.turned == [False]
    assert output.error == f"{RELAY}: Relay is offline"

    relay.refuses_switch = False
    await output._handle_repeat(dt_util.utcnow())
    assert relay.turned == [False, False]
    assert output.error is None


async def test_a_relay_that_stays_off_is_stuck_after_ten_minutes(hass, clock):
    relay = Relay("off")
    output = relay_output(hass, relay)

    await output.async_send(1.0, OutputSource.PLAN)
    clock[0] += STUCK_AFTER - 1
    await output.async_send(1.5, OutputSource.PLAN)
    assert not output.relay_stuck(clock[0])
    assert relay.turned == [True, True]

    clock[0] += 1
    assert output.relay_stuck(clock[0])
    assert output.error is None

    relay.state = "on"
    await output.async_send(1.5, OutputSource.PLAN)
    assert not output.relay_stuck(clock[0])


async def test_a_relay_that_turns_on_is_never_stuck(hass, clock):
    relay = Relay("off")
    output = relay_output(hass, relay)

    await output.async_send(1.0, OutputSource.PLAN)
    relay.state = "on"
    for _ in range(20):
        clock[0] += 60
        await output.async_send(1.0, OutputSource.PLAN)
        assert not output.relay_stuck(clock[0])


@pytest.mark.parametrize("state", [STATE_UNAVAILABLE, "unknown"])
async def test_a_relay_without_a_known_state_is_not_stuck(hass, clock, state):
    output = relay_output(hass, Relay(state))

    await output.async_send(1.0, OutputSource.PLAN)
    clock[0] += 2 * STUCK_AFTER
    await output.async_send(1.0, OutputSource.PLAN)

    assert not output.relay_stuck(clock[0])


async def test_a_relay_that_is_not_wanted_on_is_not_stuck(hass, clock):
    relay = Relay("off")
    output = relay_output(hass, relay)
    await output.async_send(1.0, OutputSource.PLAN)

    await output.async_send(-2.0, OutputSource.FALLBACK, active=False)
    clock[0] += 2 * STUCK_AFTER
    await output.async_send(-2.0, OutputSource.FALLBACK, active=False)
    assert not output.relay_stuck(clock[0])

    await output.async_send(1.0, OutputSource.PLAN)
    await output.async_send(None, OutputSource.PLAN)
    clock[0] += 2 * STUCK_AFTER
    assert not output.relay_stuck(clock[0])

    await output.async_send(1.0, OutputSource.PLAN)
    relay.value = None
    await output.async_send(1.0, OutputSource.PLAN)
    clock[0] += 2 * STUCK_AFTER
    await output.async_send(1.0, OutputSource.PLAN)
    assert not output.relay_stuck(clock[0])
    assert output.error == "unavailable"


def _run_for_a_day(controller, told, swing=8.0):
    supply = controller.planning.water.supply
    slope, intercept = supply.curve
    now = time.time()
    for minute in range(24 * 60):
        now += 60.0
        reads = {"sent": 8.0, "real": -2.0}[told]
        wave = swing if minute % 60 < 30 else -swing
        supply.update(
            now,
            SupplyReading(heat_curve(slope, intercept, reads) + wave, 8.0, -2.0),
        )
    return [problem.reason for problem in problems(controller, now)]


@pytest.mark.parametrize(
    ("told", "reported", "expected"),
    [
        ("sent", None, []),
        ("sent", "matching", []),
        ("real", None, ["error_not_following"]),
        ("real", STATE_UNAVAILABLE, ["error_not_following"]),
        ("real", "matching", []),
        ("real", "-20.0", ["error_reported_differs"]),
    ],
)
@pytest.mark.usefixtures("device")
async def test_a_cycling_heat_pump_is_judged_by_its_reading_first(
    hass, told, reported, expected
):
    hass.states.async_set("sensor.supply", "38.0")
    options = {const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply"}
    if reported is not None:
        hass.states.async_set(REPORTED, "30.0")
        options[const.REPORTED_TEMPERATURE_SENSOR] = REPORTED
    _, controller = await setup(hass, **options)
    if reported is not None:
        value = str(controller.output.sent) if reported == "matching" else reported
        hass.states.async_set(REPORTED, value)
        await hass.async_block_till_done()

    assert _run_for_a_day(controller, told) == expected
