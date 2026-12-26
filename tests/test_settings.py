from unittest.mock import patch

import pytest
import voluptuous as vol
from homeassistant.exceptions import ServiceValidationError

from custom_components.kompromiss import const
from custom_components.kompromiss.api.settings import (
    SETTINGS,
    current_settings,
    describe_settings,
    validate_settings,
)
from custom_components.kompromiss.const import DOMAIN
from tests.helpers import INDOOR, OUTDOOR, mock_entry


def test_defaults_are_within_their_own_bounds():
    for setting in SETTINGS:
        if setting.minimum is not None:
            assert setting.minimum <= setting.default <= setting.maximum, setting.key
    assert validate_settings({}, {}) == {}


def test_every_setting_is_described_once():
    keys = [definition["key"] for definition in describe_settings()]
    assert len(keys) == len(set(keys)) == len(SETTINGS)
    assert set(current_settings({})) == set(keys)


def test_partial_update_merges_and_coerces():
    merged = validate_settings(
        {const.TARGET_TEMPERATURE: "21.5", const.PREDICTION_HORIZON: 32},
        {const.TIME_STEP: 600.0},
    )
    assert merged == {
        const.TIME_STEP: 600.0,
        const.TARGET_TEMPERATURE: 21.5,
        const.PREDICTION_HORIZON: 32,
    }


@pytest.mark.parametrize(
    ("changes", "field", "message"),
    [
        ({const.TARGET_TEMPERATURE: 40}, const.TARGET_TEMPERATURE, None),
        (
            {const.MINIMUM_INDOOR_TEMPERATURE: 22, const.TARGET_TEMPERATURE: 21},
            const.MINIMUM_INDOOR_TEMPERATURE,
            "minimum_above_target",
        ),
        (
            {const.MAXIMUM_INDOOR_TEMPERATURE: 20, const.TARGET_TEMPERATURE: 21},
            const.MAXIMUM_INDOOR_TEMPERATURE,
            "maximum_below_target",
        ),
        (
            {
                const.LOWEST_SIMULATED_TEMPERATURE: 10,
                const.HIGHEST_SIMULATED_TEMPERATURE: 10,
            },
            const.LOWEST_SIMULATED_TEMPERATURE,
            "lowest_above_highest",
        ),
        (
            {
                const.HEAT_CURVE_INTERCEPT: 70,
                const.MAXIMUM_SUPPLY_TEMPERATURE: 25,
            },
            const.MAXIMUM_SUPPLY_TEMPERATURE,
            "supply_limit_above_highest",
        ),
        (
            {const.MAXIMUM_SUPPLY_TEMPERATURE: 90},
            const.MAXIMUM_SUPPLY_TEMPERATURE,
            None,
        ),
        ({const.WEATHER_ENTITY: "sensor.outdoor"}, const.WEATHER_ENTITY, None),
        ({"unknown": 1}, "unknown", None),
    ],
)
def test_rejects_unusable_values(changes, field, message):
    with pytest.raises(vol.Invalid) as failure:
        validate_settings(changes, {})
    assert str(failure.value.path[0]) == field
    if message:
        assert failure.value.error_message == message


def test_existing_installs_get_the_default_supply_limit():
    options = {const.HEAT_CURVE_SLOPE: -0.5, const.LOWEST_SIMULATED_TEMPERATURE: -25}

    resolved = current_settings(options)

    assert resolved[const.MAXIMUM_SUPPLY_TEMPERATURE] == (
        const.DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE
    )
    assert validate_settings({}, options) == options


def test_a_flat_heat_curve_has_no_supply_limit():
    merged = validate_settings(
        {const.HEAT_CURVE_SLOPE: 0, const.MAXIMUM_SUPPLY_TEMPERATURE: 25}, {}
    )
    assert merged[const.MAXIMUM_SUPPLY_TEMPERATURE] == 25


def test_power_sensors_are_a_tidy_list():
    merged = validate_settings(
        {const.POWER_SENSORS: " sensor.phase_a ,sensor.phase_b,,sensor.phase_a"}, {}
    )

    assert merged[const.POWER_SENSORS] == "sensor.phase_a,sensor.phase_b"
    assert validate_settings({const.POWER_SENSORS: ""}, {}) == {const.POWER_SENSORS: ""}
    with pytest.raises(vol.Invalid):
        validate_settings({const.POWER_SENSORS: "number.phase_a"}, {})


@pytest.mark.parametrize(
    ("options", "change"),
    [
        ({const.TARGET_TEMPERATURE: 19.0}, {const.SAVINGS: 10}),
        ({const.TARGET_TEMPERATURE: 45.0}, {const.SAVINGS: 10}),
        ({const.LOWEST_SIMULATED_TEMPERATURE: 50}, {const.TARGET_TEMPERATURE: 21.5}),
        ({const.HEAT_CURVE_INTERCEPT: 200}, {const.TARGET_TEMPERATURE: 21.5}),
    ],
)
def test_stored_limits_that_clash_do_not_block_other_settings(options, change):
    assert validate_settings(change, options) == {**options, **change}


async def setup(hass):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    entry = mock_entry(**{const.PREDICTION_HORIZON: 8})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


async def choose(hass, name, value):
    await hass.services.async_call(
        "number",
        "set_value",
        {"entity_id": f"number.kompromiss_{name}", "value": value},
        blocking=True,
    )


@pytest.mark.parametrize(
    ("name", "value", "error"),
    [
        ("target_temperature", 19.0, "minimum_above_target"),
        ("target_temperature", 23.0, "maximum_below_target"),
        ("minimum_indoor_temperature", 21.5, "minimum_above_target"),
        ("maximum_indoor_temperature", 20.5, "maximum_below_target"),
        ("maximum_indoor_temperature", 30.5, "out_of_range"),
        ("minimum_indoor_temperature", 4.5, "out_of_range"),
    ],
)
async def test_number_entities_refuse_what_the_panel_refuses(hass, name, value, error):
    entry = await setup(hass)

    with pytest.raises(ServiceValidationError) as failure:
        await choose(hass, name, value)
    assert failure.value.translation_key == error
    assert name not in entry.options

    await choose(hass, name, 21.0)
    assert entry.options[name] == 21.0


async def test_changing_a_number_entity_makes_one_plan(hass):
    entry = await setup(hass)
    planning = hass.data[DOMAIN][entry.entry_id].planning

    with patch.object(
        planning.regulator, "async_plan", wraps=planning.regulator.async_plan
    ) as plan:
        await choose(hass, const.TARGET_TEMPERATURE, 21.5)
        await hass.async_block_till_done(wait_background_tasks=True)

    assert plan.call_count == 1
    assert planning.regulator.settings.target_temperature == 21.5
    assert hass.states.get("number.kompromiss_target_temperature").state == "21.5"
