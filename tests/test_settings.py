import pytest
import voluptuous as vol

from custom_components.kompromiss import const
from custom_components.kompromiss.api.settings import (
    SETTINGS,
    current_settings,
    describe_settings,
    validate_settings,
)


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
