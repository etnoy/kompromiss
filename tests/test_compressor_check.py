from dataclasses import replace
from datetime import timedelta
from importlib.util import find_spec

from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.regulator.efficiency import Electricity
from custom_components.kompromiss.services.compressor_check import (
    STUCK_AFTER,
    CompressorCheck,
    Levels,
    Sample,
    Stuck,
    levels,
)
from tests.helpers import INDOOR, OUTDOOR, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

METER = "sensor.heat_pump_power"
COMPRESSOR = "binary_sensor.compressor"
HEATER = "binary_sensor.addon_heater"
WATTS = {"unit_of_measurement": "W", "device_class": "power"}
LEARNED = Electricity(watts=9000.0, base=500.0, standby=120.0, running=3000.0)
KNOWN = Levels(standby=120.0, running=3000.0, addon=None)
MINUTE = 60.0


def _sample(reading, power, addon=0.0, heaters=True, share=None):
    if share is None and reading is not None:
        share = min(reading, 1.0)
    return Sample(reading, share, power, addon, heaters)


def _run(check, minutes, reading, power, *, start=0.0, known=KNOWN, frozen=False):
    for minute in range(minutes + 1):
        wobble = 5.0 * (minute % 2)
        check.update(
            start + minute * MINUTE,
            _sample(reading, None if power is None else power + wobble),
            known,
            frozen=frozen,
        )


def test_a_sensor_that_says_stopped_while_the_meter_shows_the_compressor_is_stuck_off():
    check = CompressorCheck()
    _run(check, int(STUCK_AFTER / MINUTE) - 1, 0.0, 2800.0)
    assert check.stuck() is None

    check.update(STUCK_AFTER, _sample(0.0, 2800.0), KNOWN, frozen=False)
    assert check.stuck() is Stuck.OFF


def test_a_sensor_that_says_running_while_the_meter_shows_standby_is_stuck_on():
    check = CompressorCheck()
    _run(check, int(STUCK_AFTER / MINUTE), 1.0, 125.0)

    assert check.stuck() is Stuck.ON


def test_a_new_reading_clears_it():
    check = CompressorCheck()
    _run(check, int(STUCK_AFTER / MINUTE), 0.0, 2800.0)
    assert check.stuck() is Stuck.OFF

    check.update(STUCK_AFTER + MINUTE, _sample(1.0, 2800.0), KNOWN, frozen=False)
    assert check.stuck() is None


def test_a_compressor_that_cycles_with_the_meter_is_never_stuck():
    check = CompressorCheck()
    now = 0.0
    for _ in range(36):
        _run(check, 20, 1.0, 2900.0, start=now)
        now += 21 * MINUTE
        _run(check, 15, 0.0, 125.0, start=now)
        now += 16 * MINUTE
        assert check.stuck() is None


def test_a_quiet_heat_pump_raises_nothing():
    stopped = CompressorCheck()
    _run(stopped, 24 * 60, 0.0, 125.0)
    running = CompressorCheck()
    _run(running, 24 * 60, 1.0, 2900.0)

    assert stopped.stuck() is None
    assert running.stuck() is None


def test_a_slow_inverter_is_not_taken_for_standby():
    check = CompressorCheck()
    for minute in range(24 * 60):
        check.update(
            minute * MINUTE,
            _sample(30.0, 450.0 + minute % 2, share=0.3),
            KNOWN,
            frozen=False,
        )

    assert check.stuck() is None


def test_the_add_on_heater_explains_power_with_the_compressor_stopped():
    check = CompressorCheck()
    for minute in range(4 * 60):
        check.update(
            minute * MINUTE,
            _sample(0.0, 3000.0 + minute % 2, addon=1.0),
            KNOWN,
            frozen=False,
        )

    assert check.stuck() is None


def test_without_add_on_entities_only_power_below_its_smallest_step_counts():
    stepped = replace(KNOWN, addon=4500.0)
    below, above, unknown = CompressorCheck(), CompressorCheck(), CompressorCheck()
    for minute in range(3 * 60):
        now, wobble = minute * MINUTE, minute % 2
        below.update(
            now, _sample(0.0, 2800.0 + wobble, None, False), stepped, frozen=False
        )
        above.update(
            now, _sample(0.0, 4800.0 + wobble, None, False), stepped, frozen=False
        )
        unknown.update(
            now, _sample(0.0, 2800.0 + wobble, None, False), KNOWN, frozen=False
        )

    assert below.stuck() is Stuck.OFF
    assert above.stuck() is None
    assert unknown.stuck() is None


def test_nothing_is_judged_before_the_powers_are_learned():
    check = CompressorCheck()
    _run(check, 4 * 60, 0.0, 2800.0, known=None)

    assert check.stuck() is None


def test_a_frozen_meter_is_not_blamed_on_the_compressor():
    frozen = CompressorCheck()
    _run(frozen, 4 * 60, 1.0, 125.0, frozen=True)
    still = CompressorCheck()
    for minute in range(4 * 60):
        still.update(minute * MINUTE, _sample(1.0, 125.0), KNOWN, frozen=False)

    assert frozen.stuck() is None
    assert still.stuck() is None


def test_an_unavailable_sensor_starts_over():
    check = CompressorCheck()
    _run(check, 90, 0.0, 2800.0)
    check.update(91 * MINUTE, _sample(None, 2800.0), KNOWN, frozen=False)
    _run(check, 90, 0.0, 2800.0, start=92 * MINUTE)

    assert check.stuck() is None


def test_the_powers_must_stand_apart_before_they_are_used():
    assert levels(LEARNED, heaters=True) == KNOWN
    assert levels(replace(LEARNED, addon_levels=(6000.0, 3000.0)), False) == replace(
        KNOWN, addon=3000.0
    )
    assert levels(replace(LEARNED, watts=None), True) is None
    assert levels(replace(LEARNED, standby=None), True) is None
    assert levels(replace(LEARNED, running=200.0), True) is None


async def setup(hass, monkeypatch):
    monkeypatch.setattr(
        "custom_components.kompromiss.learning.fit_electricity",
        lambda *_args: LEARNED,
    )
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set(METER, "2800", WATTS)
    hass.states.async_set(COMPRESSOR, "off")
    hass.states.async_set(HEATER, "off")
    entry = mock_entry(
        **{
            const.PREDICTION_HORIZON: 8,
            const.POWER_SENSORS: METER,
            const.COMPRESSOR_SENSOR: COMPRESSOR,
            const.ADDON_HEATERS: HEATER,
        }
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    hass.data[DOMAIN][entry.entry_id].planning.regulator.house.electricity = LEARNED
    return entry


def issue(hass, entry, way):
    return ir.async_get(hass).async_get_issue(
        DOMAIN, f"compressor_stuck_{way}_{entry.entry_id}"
    )


async def wait(hass, freezer, minutes, watts):
    freezer.tick(timedelta(minutes=minutes))
    hass.states.async_set(METER, str(watts), WATTS)
    await hass.async_block_till_done()
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_a_compressor_sensor_stuck_off_is_reported_until_it_moves(
    hass, freezer, monkeypatch
):
    entry = await setup(hass, monkeypatch)

    for step in range(12):
        await wait(hass, freezer, 10, 2800 + step)
    assert issue(hass, entry, "off") is None

    await wait(hass, freezer, 30, 2790)
    found = issue(hass, entry, "off")
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": "compressor"}
    assert issue(hass, entry, "on") is None

    hass.states.async_set(COMPRESSOR, "on")
    await hass.async_block_till_done()
    await wait(hass, freezer, 1, 2810)
    assert issue(hass, entry, "off") is None


async def test_a_heat_pump_at_standby_with_the_sensor_off_raises_nothing(
    hass, freezer, monkeypatch
):
    entry = await setup(hass, monkeypatch)

    for step in range(30):
        await wait(hass, freezer, 10, 120 + step % 3)
    assert issue(hass, entry, "off") is None
    assert issue(hass, entry, "on") is None
