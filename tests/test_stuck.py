from datetime import timedelta
from importlib.util import find_spec

from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.services.held import (
    POWER_START,
    Activity,
    PowerRunning,
)
from custom_components.kompromiss.services.stuck import (
    CURVE_FOR,
    CURVE_MARGIN,
    SEEN_FOR,
    TANK_AFTER,
    WATER_AFTER,
    SetpointCheck,
    TankCheck,
    WaterCheck,
)
from tests.helpers import INDOOR, OUTDOOR, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

SUPPLY = "sensor.supply_temperature"
COMPRESSOR = "binary_sensor.compressor"
CELSIUS = {"unit_of_measurement": "°C", "device_class": "temperature"}
MINUTE = 60.0


def cycle(check, value, minutes, indoor=20.5, start=0.0, on=True):
    for step in range(0, minutes + 1, 20):
        check.update(start + step * MINUTE, value, running=on, indoor=indoor)
        on = not on


def test_activity_counts_starts_stops_and_running_time():
    activity = Activity()
    activity.restart(0, False)
    activity.update(60, True)
    activity.update(120, None)
    activity.update(180, True)
    activity.update(240, False)

    assert (activity.starts, activity.stops) == (1, 1)
    assert activity.seconds(300) == 120
    assert activity.ran


def test_power_well_above_its_lowest_counts_as_running():
    power = PowerRunning()

    assert power.update(120.0) is False
    assert power.update(120.0 + POWER_START) is True
    assert power.update(400.0) is True
    assert power.update(130.0) is False
    assert power.update(None) is None


def test_supply_that_keeps_its_value_through_two_cycles_is_stuck():
    check = WaterCheck()
    cycle(check, 40.0, 120)

    assert not check.stuck(WATER_AFTER - 1)
    assert check.stuck(WATER_AFTER)


def test_one_cycle_is_not_enough():
    check = WaterCheck()
    check.update(0, 40.0, running=True, indoor=20.5)
    check.update(40 * MINUTE, 40.0, running=False, indoor=20.5)

    assert not check.stuck(10 * WATER_AFTER)


def test_water_near_room_temperature_may_stand_still():
    check = WaterCheck()
    cycle(check, 23.0, 240)

    assert not check.stuck(4 * 3600)


def test_without_any_running_evidence_water_is_not_stuck():
    check = WaterCheck()
    for step in range(0, 241, 20):
        check.update(step * MINUTE, 40.0, running=None, indoor=20.5)

    assert not check.stuck(4 * 3600)


def test_a_new_value_starts_over():
    check = WaterCheck()
    cycle(check, 40.0, 100)
    cycle(check, 40.1, 120, start=110 * MINUTE)

    assert not check.stuck(WATER_AFTER)
    assert check.stuck(110 * MINUTE + WATER_AFTER)


def test_unavailable_water_is_not_stuck():
    check = WaterCheck()
    cycle(check, 40.0, 120)
    check.update(WATER_AFTER, None, running=True, indoor=20.5)

    assert check.held.value is None
    assert not check.stuck(WATER_AFTER)


def test_a_warm_tank_that_keeps_its_value_for_a_day_is_stuck():
    check = TankCheck()
    check.update(0, 50.0, running=False, indoor=21.0)
    check.update(3600, 50.0, running=True, indoor=21.0)

    assert not check.stuck(TANK_AFTER - 1)
    assert check.stuck(TANK_AFTER)


def test_a_cold_tank_may_stand_still():
    check = TankCheck()
    check.update(0, 25.0, running=True, indoor=21.0)

    assert not check.stuck(3 * TANK_AFTER)


def test_a_tank_without_the_heat_pump_running_is_not_stuck():
    check = TankCheck()
    check.update(0, 50.0, running=False, indoor=21.0)
    check.update(3600, 50.0, running=None, indoor=21.0)

    assert not check.stuck(3 * TANK_AFTER)


def follow(check, values):
    for index, (setpoint, expected) in enumerate(values):
        check.update(index * MINUTE, setpoint, expected=expected)


def test_a_setpoint_that_keeps_its_value_while_the_curve_falls_is_stuck():
    check = SetpointCheck()
    follow(check, [(30.0, 30.2), (35.0, 34.8)])
    check.update(2 * MINUTE, 35.0, expected=35.0 - CURVE_MARGIN - 1)

    assert not check.stuck(2 * MINUTE + CURVE_FOR - 1)
    assert check.stuck(2 * MINUTE + CURVE_FOR)


def test_a_setpoint_at_its_lowest_may_stay_there():
    check = SetpointCheck()
    follow(check, [(40.0, 40.0), (35.0, 35.0)])
    check.update(2 * MINUTE, 35.0, expected=30.0)

    assert not check.stuck(SEEN_FOR)


def test_a_setpoint_at_its_highest_may_stay_there():
    check = SetpointCheck()
    follow(check, [(30.0, 30.0), (35.0, 35.0)])
    check.update(2 * MINUTE, 35.0, expected=40.0)

    assert not check.stuck(SEEN_FOR)


def test_a_setpoint_that_never_followed_the_curve_is_left_alone():
    check = SetpointCheck()
    follow(check, [(30.0, 30.0), (40.0, 35.0)])
    check.update(2 * MINUTE, 40.0, expected=30.0)

    assert not check.stuck(SEEN_FOR)


def test_a_setpoint_without_a_curve_is_left_alone():
    check = SetpointCheck()
    follow(check, [(30.0, None), (35.0, None)])

    assert not check.stuck(SEEN_FOR)


def test_old_setpoints_are_forgotten():
    check = SetpointCheck()
    check.update(0, 30.0, expected=30.0)
    check.update(SEEN_FOR + MINUTE, 35.0, expected=35.0)
    check.update(SEEN_FOR + 2 * MINUTE, 35.0, expected=40.0)

    assert not check.stuck(2 * SEEN_FOR)


async def setup(hass, supply="40.0", compressor="on"):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set(SUPPLY, supply, CELSIUS)
    hass.states.async_set(COMPRESSOR, compressor)
    entry = mock_entry(
        **{
            const.PREDICTION_HORIZON: 8,
            const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY,
            const.COMPRESSOR_SENSOR: COMPRESSOR,
        }
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


def issue(hass, entry):
    return ir.async_get(hass).async_get_issue(DOMAIN, f"sensor_stuck_{entry.entry_id}")


async def wait(hass, freezer, minutes):
    freezer.tick(timedelta(minutes=minutes))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def run_compressor(hass, freezer, cycles):
    for _ in range(cycles):
        await wait(hass, freezer, 20)
        hass.states.async_set(COMPRESSOR, "off")
        await hass.async_block_till_done()
        await wait(hass, freezer, 20)
        hass.states.async_set(COMPRESSOR, "on")
        await hass.async_block_till_done()


async def test_supply_stuck_while_the_compressor_cycles_is_reported(hass, freezer):
    entry = await setup(hass)

    await run_compressor(hass, freezer, 2)
    await wait(hass, freezer, 39)
    assert issue(hass, entry) is None

    await wait(hass, freezer, 2)
    found = issue(hass, entry)
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": "supply temperature"}

    hass.states.async_set(SUPPLY, "41.2", CELSIUS)
    await hass.async_block_till_done()
    await wait(hass, freezer, 1)
    assert issue(hass, entry) is None


async def test_supply_near_room_temperature_is_not_reported(hass, freezer):
    entry = await setup(hass, supply="22.0")

    await run_compressor(hass, freezer, 6)
    assert issue(hass, entry) is None


async def test_steady_supply_with_the_compressor_off_is_not_reported(hass, freezer):
    entry = await setup(hass, compressor="off")

    for _ in range(8):
        await wait(hass, freezer, 30)
    assert issue(hass, entry) is None
