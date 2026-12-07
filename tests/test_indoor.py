"""Several indoor sensors: the plan follows their median."""

import asyncio

import pytest

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.indoor import combine, entity_ids, outlier
from custom_components.kompromiss.status import Status
from tests.helpers import OUTDOOR, MockConfigEntry

LIVING_ROOM = "sensor.living_room"
BEDROOM = "sensor.bedroom"
FIREPLACE = "sensor.fireplace_room"
ROOMS = [LIVING_ROOM, BEDROOM, FIREPLACE]
INDOOR_ENTITY = "sensor.kompromiss_indoor_temperature"
TEMPERATURE = {"device_class": "temperature", "unit_of_measurement": "°C"}


async def setup(hass, readings, sensors=None):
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
        options={const.PREDICTION_HORIZON: 8},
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


async def test_a_fireplace_does_not_pull_the_house_temperature(hass):
    _, controller = await setup(
        hass, {LIVING_ROOM: "21.0", BEDROOM: "20.4", FIREPLACE: "25.5"}
    )

    assert controller.planning.state.indoor_temperature == 21.0
    assert controller.planning.solved_at is not None
    assert [sensor["outlier"] for sensor in controller.planning.indoor_sensors()] == [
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
    assert controller.planning.state.indoor_temperature == 20.8

    hass.states.async_set(BEDROOM, "21.4", TEMPERATURE)
    await hass.async_block_till_done()
    assert controller.planning.state.indoor_temperature == 21.0


async def test_the_plan_goes_on_while_some_sensors_report(hass):
    _, controller = await setup(
        hass, {LIVING_ROOM: "21.0", BEDROOM: "unavailable", FIREPLACE: "20.0"}
    )

    assert controller.planning.state.indoor_temperature == 20.5
    assert controller.planning.solved_at is not None
    assert controller.readiness()[1]["status"] == "done"
    assert controller.planning.indoor_sensors()[1]["value"] is None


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

    assert entry.minor_version == 4
    assert entry.data[const.INDOOR_TEMPERATURE_SENSOR] == [LIVING_ROOM]
    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.state.indoor_temperature == 21.0


async def receive(client, message_id):
    """The result for one command, skipping subscription events."""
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
    assert controller.planning.indoor_temperature_entity_ids == [
        BEDROOM,
        FIREPLACE,
        LIVING_ROOM,
    ]
    assert controller.planning.state.indoor_temperature == 21.0
