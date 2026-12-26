import asyncio
from datetime import timedelta
from importlib.util import find_spec

import pytest
from homeassistant.components.persistent_notification import (
    _async_get_or_create_notifications,
)

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.services.indoor import (
    COLD_ROOM_DELAY,
    ColdRooms,
    combine,
    entity_ids,
    outlier,
)
from custom_components.kompromiss.status import MESSAGES, Status
from tests.helpers import OUTDOOR, MockConfigEntry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

LIVING_ROOM = "sensor.living_room"
BEDROOM = "sensor.bedroom"
FIREPLACE = "sensor.fireplace_room"
ROOMS = [LIVING_ROOM, BEDROOM, FIREPLACE]
INDOOR_ENTITY = "sensor.kompromiss_indoor_temperature"
COLD_ROOM_ENTITY = "binary_sensor.kompromiss_room_below_lowest_allowed"
TEMPERATURE = {"device_class": "temperature", "unit_of_measurement": "°C"}


async def setup(hass, readings, sensors=None, **options):
    hass.states.async_set(OUTDOOR, "-2.0", TEMPERATURE)
    for entity_id, value in readings.items():
        hass.states.async_set(entity_id, value, TEMPERATURE)
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: OUTDOOR,
            const.INDOOR_TEMPERATURE_SENSOR: sensors or ROOMS,
        },
        options={const.PREDICTION_HORIZON: 8} | options,
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry, hass.data[DOMAIN][entry.entry_id]


def test_the_median_ignores_one_warm_room():
    assert combine({"a": 20.5, "b": 21.0, "c": 25.0}) == 21.0
    assert combine({"a": 20.5, "b": None, "c": 21.5}) == 21.0
    assert combine({"a": None}) is None
    assert combine({}) is None


def test_readings_far_from_the_median_are_outliers():
    assert outlier(25.0, 21.0) == "warmer"
    assert outlier(18.0, 21.0) == "colder"
    assert outlier(22.0, 21.0) is None
    assert outlier(None, 21.0) is None


def test_one_saved_sensor_becomes_a_list():
    assert entity_ids("sensor.a") == ["sensor.a"]
    assert entity_ids(["sensor.a", "sensor.b", "sensor.a", ""]) == [
        "sensor.a",
        "sensor.b",
    ]
    assert entity_ids(None) == []
    assert entity_ids("") == []


def test_a_room_is_too_cold_once_it_stays_below_the_lowest_allowed():
    rooms = ColdRooms()

    rooms.update(0, {LIVING_ROOM: 21.0, BEDROOM: 19.8}, 20.0)
    rooms.update(COLD_ROOM_DELAY - 1, {LIVING_ROOM: 21.0, BEDROOM: 19.6}, 20.0)
    assert rooms.rooms == ()

    rooms.update(COLD_ROOM_DELAY, {LIVING_ROOM: 21.0, BEDROOM: 19.6}, 20.0)
    assert rooms.rooms == (BEDROOM,)


def test_airing_a_room_starts_the_wait_over():
    rooms = ColdRooms()

    rooms.update(0, {BEDROOM: 18.0}, 20.0)
    rooms.update(600, {BEDROOM: 20.5}, 20.0)
    rooms.update(900, {BEDROOM: 19.9}, 20.0)
    rooms.update(COLD_ROOM_DELAY + 600, {BEDROOM: 19.9}, 20.0)
    assert rooms.rooms == ()

    rooms.update(COLD_ROOM_DELAY + 900, {BEDROOM: 19.9}, 20.0)
    assert rooms.rooms == (BEDROOM,)


def test_a_cold_room_counts_as_warm_only_a_little_above_the_lowest_allowed():
    rooms = ColdRooms()
    rooms.update(0, {BEDROOM: 19.5}, 20.0)
    rooms.update(COLD_ROOM_DELAY, {BEDROOM: 19.5}, 20.0)

    rooms.update(COLD_ROOM_DELAY + 60, {BEDROOM: 20.2}, 20.0)
    assert rooms.rooms == (BEDROOM,)

    rooms.update(COLD_ROOM_DELAY + 120, {BEDROOM: 20.3}, 20.0)
    assert rooms.rooms == ()


def test_a_silent_sensor_keeps_what_it_was():
    rooms = ColdRooms()
    rooms.update(0, {LIVING_ROOM: 19.0, BEDROOM: 19.0}, 20.0)
    rooms.update(COLD_ROOM_DELAY, {LIVING_ROOM: 19.0, BEDROOM: 19.0}, 20.0)

    rooms.update(COLD_ROOM_DELAY + 60, {LIVING_ROOM: None, BEDROOM: 19.0}, 20.0)
    assert rooms.rooms == (LIVING_ROOM, BEDROOM)

    rooms.update(COLD_ROOM_DELAY + 120, {BEDROOM: 19.0}, 20.0)
    assert rooms.rooms == (BEDROOM,)


async def test_a_display_name_replaces_the_home_assistant_name(hass, hass_ws_client):
    entry, controller = await setup(
        hass, {LIVING_ROOM: "21.0", BEDROOM: "20.4", FIREPLACE: "21.5"}
    )
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_sensors",
            "entry_id": entry.entry_id,
            "outdoor": OUTDOOR,
            "indoor": ROOMS,
            "names": {BEDROOM: "  Upstairs  ", OUTDOOR: "Garden", "sensor.gone": "Old"},
        }
    )
    response = await client.receive_json()
    while response.get("id") != 1 or "result" not in response:
        response = await client.receive_json()
    assert response["result"] == {"saved": True}

    names = {BEDROOM: "Upstairs", OUTDOOR: "Garden"}
    assert entry.data[const.SENSOR_NAMES] == names
    assert hass.states.get(BEDROOM).name != "Upstairs"
    thermometers = controller.planning.thermometers
    assert {s["entity_id"]: s["name"] for s in thermometers.indoor_sensors()}[
        BEDROOM
    ] == "Upstairs"
    assert thermometers.outdoor_sensors()[0]["name"] == "Garden"
    assert thermometers.name(BEDROOM) == "Upstairs"
    assert thermometers.name(LIVING_ROOM) == hass.states.get(LIVING_ROOM).name

    await client.send_json(
        {
            "id": 2,
            "type": "kompromiss/save_sensors",
            "entry_id": entry.entry_id,
            "outdoor": OUTDOOR,
            "indoor": [LIVING_ROOM, FIREPLACE],
        }
    )
    response = await client.receive_json()
    while response.get("id") != 2 or "result" not in response:
        response = await client.receive_json()
    assert entry.data[const.SENSOR_NAMES] == {OUTDOOR: "Garden"}

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.thermometers.name(OUTDOOR) == "Garden"


async def test_a_fireplace_does_not_pull_the_house_temperature(hass):
    _, controller = await setup(
        hass, {LIVING_ROOM: "21.0", BEDROOM: "20.4", FIREPLACE: "25.5"}
    )

    assert controller.planning.readings.indoor == 21.0
    assert controller.planning.solved_at is not None
    assert [
        sensor["outlier"]
        for sensor in controller.planning.thermometers.indoor_sensors()
    ] == [
        None,
        None,
        "warmer",
    ]

    state = hass.states.get(INDOOR_ENTITY)
    assert float(state.state) == 21.0
    assert state.attributes["sensors"] == {
        LIVING_ROOM: 21.0,
        BEDROOM: 20.4,
        FIREPLACE: 25.5,
    }
    assert state.attributes["outliers"] == [FIREPLACE]


async def test_every_indoor_sensor_is_followed(hass):
    _, controller = await setup(
        hass, {LIVING_ROOM: "21.0", BEDROOM: "20.4", FIREPLACE: "20.8"}
    )
    assert controller.planning.readings.indoor == 20.8

    hass.states.async_set(BEDROOM, "21.4", TEMPERATURE)
    await hass.async_block_till_done()
    assert controller.planning.readings.indoor == 21.0


async def test_the_plan_goes_on_while_some_sensors_report(hass):
    _, controller = await setup(
        hass, {LIVING_ROOM: "21.0", BEDROOM: "unavailable", FIREPLACE: "20.0"}
    )

    assert controller.planning.readings.indoor == 20.5
    assert controller.planning.solved_at is not None
    assert controller.readiness()[1]["status"] == "done"
    assert controller.planning.thermometers.indoor_sensors()[1]["value"] is None


async def test_the_status_says_when_no_indoor_sensor_reports(hass):
    _, controller = await setup(
        hass, {LIVING_ROOM: "unavailable", BEDROOM: "unknown"}, [LIVING_ROOM, BEDROOM]
    )

    assert controller.readiness()[1]["status"] == "waiting"
    assert hass.states.get("sensor.kompromiss_status").state == Status.WAITING
    assert hass.states.get("sensor.kompromiss_status").attributes["reason"] == (
        "waiting_indoor_sensors"
    )


async def test_the_status_says_when_no_indoor_sensor_exists(hass):
    await setup(hass, {}, [LIVING_ROOM, BEDROOM])

    status = hass.states.get("sensor.kompromiss_status")
    assert status.state == Status.ERROR
    assert status.attributes["reason"] == "error_indoor_sensors"


async def test_an_entry_with_one_indoor_sensor_is_upgraded(hass):
    hass.states.async_set(OUTDOOR, "-2.0", TEMPERATURE)
    hass.states.async_set(LIVING_ROOM, "21.0", TEMPERATURE)
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: OUTDOOR,
            const.INDOOR_TEMPERATURE_SENSOR: LIVING_ROOM,
        },
        options={const.PREDICTION_HORIZON: 8},
        minor_version=3,
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert entry.minor_version == 9
    assert entry.data[const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR] == [OUTDOOR]
    assert entry.data[const.INDOOR_TEMPERATURE_SENSOR] == [LIVING_ROOM]
    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.readings.indoor == 21.0


async def receive(client, message_id):
    async with asyncio.timeout(30):
        while True:
            response = await client.receive_json()
            if response.get("id") == message_id and "result" in response:
                return response["result"]


@pytest.mark.parametrize(
    ("indoor", "error"),
    [
        ([], "sensor_required"),
        ([LIVING_ROOM, OUTDOOR], "same_sensor"),
        ([LIVING_ROOM, "sensor.humidity"], "not_a_sensor"),
    ],
)
async def test_save_sensors_checks_every_indoor_sensor(
    hass, hass_ws_client, indoor, error
):
    entry, _ = await setup(hass, {LIVING_ROOM: "21.0", BEDROOM: "20.4"})
    hass.states.async_set("sensor.humidity", "40", {"unit_of_measurement": "%"})
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_sensors",
            "entry_id": entry.entry_id,
            "outdoor": OUTDOOR,
            "indoor": indoor,
        }
    )
    assert await receive(client, 1) == {
        "saved": False,
        "field": "indoor",
        "error": error,
    }


async def test_save_sensors_takes_several_indoor_sensors(hass, hass_ws_client):
    entry, controller = await setup(
        hass, {LIVING_ROOM: "21.0", BEDROOM: "20.4", FIREPLACE: "25.0"}, [LIVING_ROOM]
    )
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_sensors",
            "entry_id": entry.entry_id,
            "outdoor": OUTDOOR,
            "indoor": [BEDROOM, FIREPLACE, LIVING_ROOM],
        }
    )
    assert await receive(client, 1) == {"saved": True}
    assert entry.data[const.INDOOR_TEMPERATURE_SENSOR] == [
        BEDROOM,
        FIREPLACE,
        LIVING_ROOM,
    ]
    assert controller.planning.sensors.indoor == (
        BEDROOM,
        FIREPLACE,
        LIVING_ROOM,
    )
    assert controller.planning.readings.indoor == 21.0


def _notifications(hass, entry) -> dict:
    return {
        key: value
        for key, value in _async_get_or_create_notifications(hass).items()
        if key == f"{DOMAIN}_cold_room_{entry.entry_id}"
    }


async def _wait(hass, freezer, minutes):
    for _ in range(minutes):
        freezer.tick(timedelta(minutes=1))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()


async def test_a_cold_room_turns_on_the_sensor_and_notifies(hass, freezer):
    entry, controller = await setup(
        hass,
        {LIVING_ROOM: "23.5", BEDROOM: "23.4", FIREPLACE: "19.6"},
        **{const.MINIMUM_INDOOR_TEMPERATURE: 20.0},
    )
    assert hass.states.get(COLD_ROOM_ENTITY).state == "off"

    await _wait(hass, freezer, 31)

    state = hass.states.get(COLD_ROOM_ENTITY)
    assert state.state == "on"
    assert state.attributes["rooms"] == [FIREPLACE]
    assert state.attributes["minimum"] == 20.0
    assert controller.planning.readings.cold_rooms == (FIREPLACE,)
    (notification,) = _notifications(hass, entry).values()
    assert "20.0\u00a0°C" in notification["message"]
    assert "20.3\u00a0°C" in notification["message"]

    hass.states.async_set(FIREPLACE, "20.4", TEMPERATURE)
    await _wait(hass, freezer, 2)

    assert hass.states.get(COLD_ROOM_ENTITY).state == "off"
    assert _notifications(hass, entry) == {}


async def test_the_cold_room_notification_is_in_the_language_of_home_assistant(
    hass, freezer
):
    hass.config.language = "sv"
    entry, _ = await setup(
        hass,
        {LIVING_ROOM: "23.5", BEDROOM: "23.4", FIREPLACE: "19.6"},
        **{const.MINIMUM_INDOOR_TEMPERATURE: 20.0},
    )
    await _wait(hass, freezer, 31)

    (notification,) = _notifications(hass, entry).values()
    assert notification["title"] == MESSAGES["sv"]["cold_room_title"]
    assert notification["title"] != MESSAGES["en"]["cold_room_title"]


async def test_unloading_takes_back_the_notification(hass, freezer):
    entry, _ = await setup(
        hass,
        {LIVING_ROOM: "23.5", BEDROOM: "23.4", FIREPLACE: "19.6"},
        **{const.MINIMUM_INDOOR_TEMPERATURE: 20.0},
    )
    await _wait(hass, freezer, 31)
    assert _notifications(hass, entry)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert _notifications(hass, entry) == {}
