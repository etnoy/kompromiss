from datetime import timedelta
from importlib.util import find_spec

import pytest
from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.status import Status
from tests.helpers import INDOOR, MockConfigEntry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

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
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: sensors or WALLS,
            const.INDOOR_TEMPERATURE_SENSOR: [INDOOR],
        },
        options={const.PREDICTION_HORIZON: 8},
        minor_version=8,
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry, hass.data[DOMAIN][entry.entry_id]


async def receive(client, message_id):
    while True:
        response = await client.receive_json()
        if response.get("id") == message_id and "result" in response:
            return response["result"]


async def test_a_sunny_wall_does_not_pull_the_outdoor_temperature(hass):
    _, controller = await setup(hass, {NORTH: "-4.0", GARAGE: "-3.6", BALCONY: "1.5"})

    assert controller.planning.state.actual_outdoor_temperature == -3.6
    assert controller.planning.solved_at is not None
    assert [
        (sensor["entity_id"], sensor["value"], sensor["outlier"])
        for sensor in controller.planning.outdoor_sensors()
    ] == [(NORTH, -4.0, None), (GARAGE, -3.6, None), (BALCONY, 1.5, "warmer")]

    state = hass.states.get(OUTDOOR_ENTITY)
    assert float(state.state) == -3.6
    assert state.attributes["sensors"] == {NORTH: -4.0, GARAGE: -3.6, BALCONY: 1.5}
    assert state.attributes["outliers"] == [BALCONY]


async def test_the_plan_goes_on_while_some_outdoor_sensors_report(hass):
    _, controller = await setup(
        hass, {NORTH: "-4.0", GARAGE: "unavailable", BALCONY: "-3.0"}
    )

    assert controller.planning.state.actual_outdoor_temperature == -3.5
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


async def test_an_entry_with_one_outdoor_sensor_is_upgraded(hass):
    hass.states.async_set(NORTH, "-2.0", TEMPERATURE)
    hass.states.async_set(INDOOR, "21.0", TEMPERATURE)
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: NORTH,
            const.INDOOR_TEMPERATURE_SENSOR: [INDOOR],
        },
        options={const.PREDICTION_HORIZON: 8},
        minor_version=7,
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert entry.minor_version == 8
    assert entry.data[const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR] == [NORTH]
    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.state.actual_outdoor_temperature == -2.0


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
    assert await receive(client, 1) == {"saved": True}
    assert entry.data[const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR] == WALLS
    assert controller.planning.outdoor_temperature_entity_ids == WALLS
    assert controller.planning.state.actual_outdoor_temperature == -3.6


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
    assert await receive(client, 1) == {"saved": False, "field": field, "error": error}


async def test_a_silent_outdoor_sensor_is_reported_after_half_an_hour(hass, freezer):
    entry, _ = await setup(
        hass, {NORTH: "-4.0", GARAGE: "unavailable"}, [NORTH, GARAGE]
    )
    registry = ir.async_get(hass)
    key = f"outdoor_sensor_silent_{entry.entry_id}"

    async def wait(minutes):
        freezer.tick(timedelta(minutes=minutes))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()

    await wait(29)
    assert registry.async_get_issue(DOMAIN, key) is None

    await wait(2)
    found = registry.async_get_issue(DOMAIN, key)
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": "garage"}

    hass.states.async_set(GARAGE, "-3.8", TEMPERATURE)
    await wait(2)
    assert registry.async_get_issue(DOMAIN, key) is None
