"""The panel's settings accept what the regulator can use and nothing else."""

import pytest
import voluptuous as vol

from custom_components.kompromiss import const
from custom_components.kompromiss.settings import (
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
                const.ELECTRICITY_PRICE_ENABLED: True,
                const.ELECTRICITY_PRICE_AREA: "SE3",
            },
            const.ELECTRICITY_PRICE_CURRENCY,
            "required_for_price",
        ),
        ({"unknown": 1}, "unknown", None),
    ],
)
def test_rejects_unusable_values(changes, field, message):
    with pytest.raises(vol.Invalid) as failure:
        validate_settings(changes, {})
    assert str(failure.value.path[0]) == field
    if message:
        assert failure.value.error_message == message
