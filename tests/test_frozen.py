from datetime import timedelta

import pytest
from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.models import EntityReading
from custom_components.kompromiss.services.frozen import (
    INDOOR_FROZEN,
    OUTDOOR_FROZEN,
    FrozenCheck,
)
from custom_components.kompromiss.services.indoor import Thermometers
from tests.helpers import MockConfigEntry, async_fire_time_changed

HOUR = 3600.0
TEMPERATURE = {"device_class": "temperature", "unit_of_measurement": "°C"}
SUNNY = "sensor.outdoor_sunny_wall"
SHADE = "sensor.outdoor_shade"
NORTH = "sensor.outdoor_north"
KITCHEN = "sensor.kitchen"
HALL = "sensor.hall"
STUDY = "sensor.study"


def run(check, hours, step, readings, weather=None):
    for index in range(int(hours / step) + 1):
        now = index * step * HOUR
        check.update(
            now, readings(now / HOUR), weather(now / HOUR) if weather else None
        )
    return check.ids


def cooling(start, per_hour):
    return lambda hours: round(start - per_hour * hours, 1)


def test_an_indoor_sensor_that_keeps_its_value_while_the_rooms_cool_is_frozen():
    check = FrozenCheck(INDOOR_FROZEN)
    rooms = lambda hours: {
        KITCHEN: 21.4,
        HALL: cooling(21.5, 0.05)(hours),
        STUDY: cooling(21.8, 0.05)(hours),
    }

    assert run(check, 23.5, 0.25, rooms) == ()
    check.update(24 * HOUR, rooms(24))
    assert check.ids == (KITCHEN,)

    check.update(24.25 * HOUR, rooms(24.25) | {KITCHEN: 21.3})
    assert check.ids == ()


def test_steady_rooms_are_never_frozen():
    check = FrozenCheck(INDOOR_FROZEN)
    swing = lambda hours: 0.4 if int(hours) % 12 < 6 else 0.0
    rooms = lambda hours: {
        KITCHEN: 21.4,
        HALL: round(21.5 - swing(hours), 1),
        STUDY: round(21.8 - swing(hours), 1),
    }

    assert run(check, 72, 0.25, rooms) == ()


def test_one_room_that_moves_is_not_enough():
    check = FrozenCheck(INDOOR_FROZEN)
    rooms = lambda hours: {
        KITCHEN: 21.4,
        HALL: cooling(21.5, 0.1)(hours),
        STUDY: 21.8,
    }

    assert run(check, 48, 0.25, rooms) == ()


def test_a_single_sensor_has_no_witness():
    check = FrozenCheck(OUTDOOR_FROZEN)

    assert run(check, 48, 0.25, lambda _hours: {SUNNY: 2.8}) == ()


def test_an_outdoor_sensor_is_compared_with_the_other_outdoor_sensors():
    check = FrozenCheck(OUTDOOR_FROZEN)
    sensors = lambda hours: {SUNNY: 2.8, SHADE: cooling(2.8, 0.4)(hours)}

    assert run(check, 5.75, 0.25, sensors) == ()
    check.update(6 * HOUR, sensors(6))
    assert check.ids == (SUNNY,)


def test_a_sensor_that_goes_unavailable_starts_over():
    check = FrozenCheck(OUTDOOR_FROZEN)
    sensors = lambda hours: {
        SUNNY: None if 3 <= hours < 3.5 else 2.8,
        SHADE: cooling(2.8, 0.5)(hours),
    }

    assert run(check, 9, 0.25, sensors) == ()
    check.update(9.5 * HOUR, sensors(9.5))
    assert check.ids == (SUNNY,)


def test_the_weather_forecast_is_a_witness_without_other_outdoor_sensors():
    alone = lambda _hours: {SUNNY: 2.8}

    assert run(FrozenCheck(OUTDOOR_FROZEN), 6, 0.25, alone, cooling(2.8, 0.4)) == ()
    assert run(FrozenCheck(OUTDOOR_FROZEN), 6, 0.25, alone, cooling(2.8, 0.5)) == (
        SUNNY,
    )


def test_the_weather_forecast_is_ignored_while_another_sensor_reports():
    check = FrozenCheck(OUTDOOR_FROZEN)
    sensors = lambda hours: {SUNNY: 2.8, SHADE: cooling(2.8, 0.4)(hours)}

    assert run(check, 6, 0.25, sensors, lambda _hours: 2.8) == (SUNNY,)


class Entities:
    def __init__(self) -> None:
        self.values: dict[str, float | None] = {}

    def value(self, entity_id):
        return self.values.get(entity_id)

    def reading(self, entity_id):
        return EntityReading(entity_id, entity_id, "", self.values.get(entity_id))


def test_the_plan_leaves_out_a_frozen_sensor():
    entities = Entities()
    thermometers = Thermometers(entities)
    thermometers.watch((SUNNY, SHADE, NORTH), (KITCHEN,))
    for index in range(25):
        hours = index * 0.25
        entities.values = {
            SUNNY: 5.0,
            SHADE: cooling(5.0, 0.4)(hours),
            NORTH: cooling(4.0, 0.4)(hours),
            KITCHEN: 21.0,
        }
        thermometers.take(hours * HOUR, 18.0)

    assert thermometers.frozen("outdoor") == [SUNNY]
    assert thermometers.readings.outdoor == 2.1
    assert [sensor["value"] for sensor in thermometers.outdoor_sensors()] == [
        5.0,
        2.6,
        1.6,
    ]

    entities.values[SUNNY] = 2.4
    thermometers.take(6.25 * HOUR, 18.0)
    assert thermometers.frozen("outdoor") == []
    assert thermometers.readings.outdoor == 2.4


def test_a_frozen_room_does_not_count_as_too_cold():
    entities = Entities()
    thermometers = Thermometers(entities)
    thermometers.watch((SHADE,), (KITCHEN, HALL, STUDY))
    for index in range(97):
        hours = index * 0.25
        entities.values = {
            SHADE: 0.0,
            KITCHEN: 17.0,
            HALL: cooling(22.0, 0.05)(hours),
            STUDY: cooling(22.5, 0.05)(hours),
        }
        thermometers.take(hours * HOUR, 18.0)

    assert thermometers.frozen("indoor") == [KITCHEN]
    assert thermometers.readings.cold_rooms == ()
    assert thermometers.readings.indoor == pytest.approx(21.05)


def test_a_frozen_sensor_stays_in_the_plan_when_it_is_the_only_one_left():
    entities = Entities()
    thermometers = Thermometers(entities, lambda now: cooling(2.8, 0.5)(now / HOUR))
    thermometers.watch((SUNNY,), (KITCHEN,))
    entities.values = {SUNNY: 2.8, KITCHEN: 21.0}
    for index in range(25):
        thermometers.take(index * 0.25 * HOUR, 18.0)

    assert thermometers.frozen("outdoor") == [SUNNY]
    assert thermometers.readings.outdoor == 2.8


async def setup(hass, outdoor):
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: outdoor,
            const.INDOOR_TEMPERATURE_SENSOR: [KITCHEN],
        },
        options={const.PREDICTION_HORIZON: 8},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


def issue(hass, entry):
    return ir.async_get(hass).async_get_issue(
        DOMAIN, f"outdoor_sensor_frozen_{entry.entry_id}"
    )


async def half_hour(hass, freezer):
    freezer.tick(timedelta(minutes=30))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_a_frozen_outdoor_sensor_is_reported_until_it_changes(hass, freezer):
    named = TEMPERATURE | {"friendly_name": "Sunny wall"}
    hass.states.async_set(SUNNY, "2.8", named)
    hass.states.async_set(SHADE, "2.8", TEMPERATURE)
    hass.states.async_set(KITCHEN, "21.0", TEMPERATURE)
    entry = await setup(hass, [SUNNY, SHADE])

    for step in range(1, 12):
        hass.states.async_set(SHADE, f"{2.8 - 0.2 * step:.1f}", TEMPERATURE)
        await half_hour(hass, freezer)
        assert issue(hass, entry) is None

    hass.states.async_set(SHADE, "0.4", TEMPERATURE)
    await half_hour(hass, freezer)
    found = issue(hass, entry)
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": "Sunny wall"}
    assert hass.states.get("sensor.kompromiss_actual_outdoor_temperature").state == (
        "0.4"
    )

    hass.states.async_set(SUNNY, "0.6", named)
    await half_hour(hass, freezer)
    assert issue(hass, entry) is None


async def test_quiet_outdoor_sensors_raise_nothing(hass, freezer):
    hass.states.async_set(SUNNY, "2.8", TEMPERATURE)
    hass.states.async_set(SHADE, "3.0", TEMPERATURE)
    hass.states.async_set(KITCHEN, "21.0", TEMPERATURE)
    entry = await setup(hass, [SUNNY, SHADE])

    for step in range(24):
        hass.states.async_set(SHADE, "3.0" if step % 4 else "3.4", TEMPERATURE)
        await half_hour(hass, freezer)
        assert issue(hass, entry) is None
