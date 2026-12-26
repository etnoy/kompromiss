import pytest
from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss.status import Status
from tests.helpers import INDOOR, issue, mock_entry, receive_result, start_entry, wait

NORTH = "sensor.north_wall"
GARAGE = "sensor.garage"
BALCONY = "sensor.balcony"
WALLS = [NORTH, GARAGE, BALCONY]
OUTDOOR_ENTITY = "sensor.kompromiss_actual_outdoor_temperature"
STATUS = "sensor.kompromiss_status"
TEMPERATURE = {"device_class": "temperature", "unit_of_measurement": "°C"}


async def setup(hass, readings, sensors=None):
    hass.states.async_set(INDOOR, "21.0", TEMPERATURE)
    for entity_id, value in readings.items():
        hass.states.async_set(entity_id, value, TEMPERATURE)
    entry = mock_entry(outdoor=sensors or WALLS, **{const.PREDICTION_HORIZON: 8})
    return entry, await start_entry(hass, entry)


async def test_a_sunny_wall_does_not_pull_the_outdoor_temperature(hass):
    _, controller = await setup(hass, {NORTH: "-4.0", GARAGE: "-3.6", BALCONY: "1.5"})

    assert controller.planning.readings.outdoor == -3.6
    assert controller.planning.solved_at is not None
    assert [
        (sensor["entity_id"], sensor["value"], sensor["outlier"])
        for sensor in controller.planning.thermometers.outdoor_sensors()
    ] == [(NORTH, -4.0, None), (GARAGE, -3.6, None), (BALCONY, 1.5, "warmer")]

    state = hass.states.get(OUTDOOR_ENTITY)
    assert float(state.state) == -3.6
    assert state.attributes["sensors"] == {NORTH: -4.0, GARAGE: -3.6, BALCONY: 1.5}
    assert state.attributes["outliers"] == [BALCONY]


async def test_the_plan_goes_on_while_some_outdoor_sensors_report(hass):
    _, controller = await setup(
        hass, {NORTH: "-4.0", GARAGE: "unavailable", BALCONY: "-3.0"}
    )

    assert controller.planning.readings.outdoor == -3.5
    assert controller.planning.solved_at is not None
    assert controller.readiness()[0]["status"] == "done"


async def test_the_status_says_when_no_outdoor_sensor_reports(hass):
    _, controller = await setup(
        hass, {NORTH: "unavailable", GARAGE: "unknown"}, [NORTH, GARAGE]
    )

    assert controller.readiness()[0]["status"] == "waiting"
    assert hass.states.get(STATUS).state == Status.WAITING
    assert hass.states.get(STATUS).attributes["reason"] == "waiting_outdoor_sensors"


async def test_the_status_says_when_no_outdoor_sensor_exists(hass):
    await setup(hass, {}, [NORTH, GARAGE])

    status = hass.states.get(STATUS)
    assert status.state == Status.ERROR
    assert status.attributes["reason"] == "error_outdoor_sensors"


async def test_save_sensors_takes_several_outdoor_sensors(hass, hass_ws_client):
    entry, controller = await setup(
        hass, {NORTH: "-4.0", GARAGE: "-3.6", BALCONY: "1.5"}, [NORTH]
    )
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_sensors",
            "entry_id": entry.entry_id,
            "outdoor": WALLS,
            "indoor": [INDOOR],
        }
    )
    assert await receive_result(client, 1) == {"saved": True}
    assert entry.data[const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR] == WALLS
    assert controller.planning.sensors.outdoor == tuple(WALLS)
    assert controller.planning.readings.outdoor == -3.6


@pytest.mark.parametrize(
    ("outdoor", "indoor", "field", "error"),
    [
        ([], [INDOOR], "outdoor", "sensor_required"),
        ([NORTH, "sensor.humidity"], [INDOOR], "outdoor", "not_a_sensor"),
        ([NORTH, GARAGE], [INDOOR, GARAGE], "indoor", "same_sensor"),
    ],
)
async def test_save_sensors_checks_every_outdoor_sensor(
    hass, hass_ws_client, outdoor, indoor, field, error
):
    entry, _ = await setup(hass, {NORTH: "-4.0", GARAGE: "-3.6"}, [NORTH])
    hass.states.async_set("sensor.humidity", "40", {"unit_of_measurement": "%"})
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_sensors",
            "entry_id": entry.entry_id,
            "outdoor": outdoor,
            "indoor": indoor,
        }
    )
    assert await receive_result(client, 1) == {
        "saved": False,
        "field": field,
        "error": error,
    }


async def test_a_silent_outdoor_sensor_is_reported_after_half_an_hour(hass, freezer):
    entry, _ = await setup(
        hass, {NORTH: "-4.0", GARAGE: "unavailable"}, [NORTH, GARAGE]
    )
    await wait(hass, freezer, 29)
    assert issue(hass, entry, "outdoor_sensor_silent") is None

    await wait(hass, freezer, 2)
    found = issue(hass, entry, "outdoor_sensor_silent")
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": "garage"}

    hass.states.async_set(GARAGE, "-3.8", TEMPERATURE)
    await wait(hass, freezer, 2)
    assert issue(hass, entry, "outdoor_sensor_silent") is None
