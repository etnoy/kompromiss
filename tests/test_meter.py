from datetime import timedelta
from importlib.util import find_spec

from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.services.meter import (
    FROZEN_AFTER,
    SUPPLY_RISE,
    MeterCheck,
)
from tests.helpers import INDOOR, OUTDOOR, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

METER = "sensor.heat_pump_power"
COMPRESSOR = "binary_sensor.compressor"
WATTS = {"unit_of_measurement": "W", "device_class": "power"}


def test_a_meter_that_keeps_its_value_while_the_compressor_runs_is_frozen():
    check = MeterCheck()
    check.update(0, 0.0, running=False, water=30.0)
    check.update(60, 0.0, running=True, water=30.0)

    assert not check.frozen(FROZEN_AFTER - 1)
    assert check.frozen(FROZEN_AFTER)


def test_a_steady_meter_with_the_heat_pump_off_is_not_frozen():
    check = MeterCheck()
    check.update(0, 0.0, running=False, water=30.0)
    check.update(FROZEN_AFTER, 0.0, running=False, water=29.0)

    assert not check.frozen(10 * FROZEN_AFTER)


def test_warmer_supply_water_shows_that_the_heat_pump_ran():
    check = MeterCheck()
    check.update(0, 120.0, running=False, water=32.0)
    check.update(600, 120.0, running=False, water=28.0)
    check.update(1200, 120.0, running=False, water=28.0 + SUPPLY_RISE - 0.1)
    assert not check.frozen(FROZEN_AFTER)

    check.update(1800, 120.0, running=False, water=28.0 + SUPPLY_RISE)
    assert check.frozen(FROZEN_AFTER)


def test_a_new_value_starts_over():
    check = MeterCheck()
    check.update(0, 0.0, running=True, water=None)
    check.update(FROZEN_AFTER - 1, 2500.0, running=True, water=None)

    assert not check.frozen(FROZEN_AFTER)
    assert check.frozen(2 * FROZEN_AFTER - 1)


def test_an_unavailable_meter_is_not_frozen():
    check = MeterCheck()
    check.update(0, 0.0, running=True, water=None)
    check.update(1, None, running=True, water=None)

    assert check.value is None
    assert not check.frozen(FROZEN_AFTER)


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
