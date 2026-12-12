import asyncio
import time
from datetime import timedelta
from importlib.util import find_spec

import pytest
from homeassistant.const import STATE_UNAVAILABLE
from homeassistant.core import ServiceCall
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.models import NumberState
from custom_components.kompromiss.output import REPEAT_INTERVAL, OutputSource, fit
from custom_components.kompromiss.services.reported import (
    PERSIST,
    ReportedCheck,
    ReportedStatus,
)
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


ROOM_OPTIONS = {
    const.OUTPUT_INPUT: "room",
    const.ROOM_ZERO_POINT: 20.0,
    const.ROOM_INPUT_RATIO: 5.0,
}


async def test_the_room_input_gets_the_plan_as_a_room_temperature(hass, device):
    _, controller = await setup(hass, **ROOM_OPTIONS)

    planned = controller.planning.plan.sent[0]
    assert device[-1] == pytest.approx(round(20.0 + (planned + 2.0) / 5.0, 1))
    assert controller.output.device_value == device[-1]
    assert controller.output.sent == pytest.approx(-2.0 + (device[-1] - 20.0) * 5.0)


async def test_without_a_plan_the_room_input_gets_the_zero_point(hass, device):
    _, controller = await setup(hass, indoor=STATE_UNAVAILABLE, **ROOM_OPTIONS)

    assert device == [20.0]
    assert controller.output.sent == pytest.approx(-2.0)


async def test_the_heat_pump_room_reading_is_compared_with_the_room_value(hass, device):
    hass.states.async_set(REPORTED, "30.0")
    _, controller = await setup(
        hass, **ROOM_OPTIONS, **{const.REPORTED_TEMPERATURE_SENSOR: REPORTED}
    )

    assert controller.planning.reported.expected == controller.output.device_value

    hass.states.async_set(REPORTED, str(controller.output.device_value))
    await hass.async_block_till_done()
    assert controller.planning.reported.status(time.time()) is ReportedStatus.MATCHING


async def test_switching_to_the_room_input_resends_the_value(hass, device):
    entry, controller = await setup(hass)

    hass.config_entries.async_update_entry(
        entry, options={**entry.options, **ROOM_OPTIONS}
    )
    await hass.async_block_till_done(wait_background_tasks=True)

    assert controller.output.mapping.room
    assert device[-1] == controller.output.device_value
    assert 10.0 < device[-1] < 30.0
