from datetime import timedelta
from importlib.util import find_spec

from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.services.meter import (
    FROZEN_AFTER,
    LOADED_WATTS,
    SUPPLY_RISE,
    MeterCheck,
    MeterFault,
)
from tests.helpers import INDOOR, OUTDOOR, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

METER = "sensor.heat_pump_power"
PHASES = ("sensor.phase_one", "sensor.phase_two", "sensor.phase_three")
COMPRESSOR = "binary_sensor.compressor"
WATTS = {"unit_of_measurement": "W", "device_class": "power"}


def test_a_meter_that_keeps_its_value_while_the_compressor_runs_is_frozen():
    check = MeterCheck()
    check.update(0, {METER: 0.0}, running=False, water=30.0)
    check.update(60, {METER: 0.0}, running=True, water=30.0)

    assert not check.frozen(FROZEN_AFTER - 1)
    assert check.frozen(FROZEN_AFTER)


def test_a_steady_meter_with_the_heat_pump_off_is_not_frozen():
    check = MeterCheck()
    check.update(0, {METER: 0.0}, running=False, water=30.0)
    check.update(FROZEN_AFTER, {METER: 0.0}, running=False, water=29.0)

    assert not check.frozen(10 * FROZEN_AFTER)


def test_warmer_supply_water_shows_that_the_heat_pump_ran():
    check = MeterCheck()
    check.update(0, {METER: 120.0}, running=False, water=32.0)
    check.update(600, {METER: 120.0}, running=False, water=28.0)
    check.update(1200, {METER: 120.0}, running=False, water=28.0 + SUPPLY_RISE - 0.1)
    assert not check.frozen(FROZEN_AFTER)

    check.update(1800, {METER: 120.0}, running=False, water=28.0 + SUPPLY_RISE)
    assert check.frozen(FROZEN_AFTER)


def test_a_new_value_starts_over():
    check = MeterCheck()
    check.update(0, {METER: 0.0}, running=True, water=None)
    check.update(FROZEN_AFTER - 1, {METER: 2500.0}, running=True, water=None)

    assert not check.frozen(FROZEN_AFTER)
    assert check.frozen(2 * FROZEN_AFTER - 1)


def test_a_meter_without_a_reading_while_the_compressor_runs_is_missing():
    check = MeterCheck()
    check.update(0, {METER: 0.0}, running=True, water=None)
    check.update(1, {METER: None}, running=True, water=None)

    assert not check.frozen(FROZEN_AFTER)
    assert check.faults(FROZEN_AFTER + 1) == [MeterFault((METER,), None)]


def test_a_meter_without_a_reading_while_idle_is_not_missing():
    check = MeterCheck()
    check.update(0, {METER: None}, running=False, water=30.0)

    assert not check.frozen(10 * FROZEN_AFTER)


def test_one_stuck_phase_is_found_while_the_others_move():
    check = MeterCheck()
    for minute in range(61):
        moving = 800.0 + minute
        check.update(
            minute * 60,
            {PHASES[0]: moving, PHASES[1]: 412.5, PHASES[2]: moving},
            running=True,
            water=None,
        )

    assert check.faults(FROZEN_AFTER) == [MeterFault((PHASES[1],), 412.5)]


def test_a_phase_at_zero_counts_only_once_it_has_carried_the_heat_pump():
    check = MeterCheck()
    for minute in range(61):
        check.update(
            minute * 60,
            {PHASES[0]: 800.0 + minute, PHASES[1]: 0.0},
            running=True,
            water=None,
        )
    assert not check.frozen(FROZEN_AFTER)

    check.update(
        FROZEN_AFTER + 60,
        {PHASES[0]: 900.0, PHASES[1]: LOADED_WATTS},
        running=True,
        water=None,
    )
    for minute in range(62, 123):
        check.update(
            minute * 60,
            {PHASES[0]: 800.0 + minute, PHASES[1]: 0.0},
            running=True,
            water=None,
        )
    assert check.faults(123 * 60) == [MeterFault((PHASES[1],), 0.0)]


class Record:
    def __init__(self, held, loaded=False):
        self.held = held
        self.asked = []
        self._loaded = loaded

    def held_since(self, entity_id, watts, now):
        self.asked.append((entity_id, watts))
        return self.held.get(entity_id)

    def loaded(self, _entity_id):
        return self._loaded


def test_a_meter_stuck_before_a_restart_is_found_at_once():
    check = MeterCheck()
    check.record = Record({None: (-FROZEN_AFTER, True)})
    check.update(0, {METER: 0.0}, running=False, water=None)

    assert check.record.asked == [(None, 0.0)]
    assert check.faults(0) == [MeterFault((METER,), 0.0)]


def test_a_steady_meter_before_a_restart_with_the_heat_pump_off_is_not_stuck():
    check = MeterCheck()
    check.record = Record({None: (-FROZEN_AFTER, False)})
    check.update(0, {METER: 0.0}, running=False, water=None)

    assert not check.frozen(0)


def test_a_phase_that_carried_load_before_a_restart_counts_at_zero():
    check = MeterCheck()
    check.record = Record({PHASES[1]: (-FROZEN_AFTER, True)}, loaded=True)
    check.update(0, {PHASES[0]: 900.0, PHASES[1]: 0.0}, running=True, water=None)

    assert check.faults(0) == [MeterFault((PHASES[1],), 0.0)]


async def setup(hass, compressor="on"):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set(METER, "0", WATTS)
    hass.states.async_set(COMPRESSOR, compressor)
    entry = mock_entry(
        **{
            const.PREDICTION_HORIZON: 8,
            const.POWER_SENSORS: METER,
            const.COMPRESSOR_SENSOR: COMPRESSOR,
        }
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


def issue(hass, entry):
    return ir.async_get(hass).async_get_issue(DOMAIN, f"power_frozen_{entry.entry_id}")


async def wait(hass, freezer, minutes):
    freezer.tick(timedelta(minutes=minutes))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_a_meter_stuck_at_zero_while_the_compressor_runs_is_reported(
    hass, freezer
):
    entry = await setup(hass)

    await wait(hass, freezer, 59)
    assert issue(hass, entry) is None

    await wait(hass, freezer, 2)
    found = issue(hass, entry)
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": "heat pump power", "watts": "0"}

    hass.states.async_set(METER, "2480.5", WATTS)
    await hass.async_block_till_done()
    await wait(hass, freezer, 1)
    assert issue(hass, entry) is None


async def test_a_meter_at_zero_with_the_compressor_off_is_not_reported(hass, freezer):
    entry = await setup(hass, compressor="off")

    for _ in range(4):
        await wait(hass, freezer, 30)
    assert issue(hass, entry) is None


def missing_issue(hass, entry):
    return ir.async_get(hass).async_get_issue(DOMAIN, f"power_missing_{entry.entry_id}")


async def test_a_meter_without_a_reading_while_the_compressor_runs_is_reported(
    hass, freezer
):
    entry = await setup(hass)
    hass.states.async_set(METER, "1830.0", WATTS)
    await hass.async_block_till_done()
    hass.states.async_set(METER, "unavailable", WATTS)
    await hass.async_block_till_done()

    await wait(hass, freezer, 59)
    assert missing_issue(hass, entry) is None

    await wait(hass, freezer, 2)
    found = missing_issue(hass, entry)
    assert found is not None
    assert found.translation_placeholders == {"entity": "heat pump power"}
    assert issue(hass, entry) is None

    hass.states.async_set(METER, "2480.5", WATTS)
    await hass.async_block_till_done()
    await wait(hass, freezer, 1)
    assert missing_issue(hass, entry) is None
