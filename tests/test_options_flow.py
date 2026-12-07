"""Each options step saves its own fields and keeps the rest."""

import pytest
from homeassistant.data_entry_flow import FlowResultType

from custom_components.kompromiss import const
from tests.helpers import INDOOR, OUTDOOR, mock_entry

DEVICE = "number.ohmigo_temperature_set"


@pytest.mark.parametrize(
    ("step", "changes"),
    [
        ("mpc", {const.PREDICTION_HORIZON: 8, const.ENERGY_COST_PENALTY: 200.0}),
        ("heater", {const.HEATER_THERMAL_POWER: 6000.0}),
        ("output", {const.HIGHEST_SIMULATED_TEMPERATURE: 18.0}),
        ("pricing", {const.ELECTRICITY_PRICE_ENABLED: False}),
        ("thermal", {const.THERMAL_RESISTANCE: 0.004}),
    ],
)
async def test_a_step_keeps_the_other_options(hass, step, changes):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    kept = {
        const.TARGET_TEMPERATURE: 22.0,
        const.MINIMUM_INDOOR_TEMPERATURE: 20.0,
        const.OUTPUT_ENTITY: DEVICE,
        const.HEAT_CURVE_SLOPE: -0.5,
    }
    entry = mock_entry(**kept)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    result = await hass.config_entries.options.async_init(entry.entry_id)
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], {"next_step_id": step}
    )
    assert result["step_id"] == step
    result = await hass.config_entries.options.async_configure(
        result["flow_id"], changes
    )
    await hass.async_block_till_done(wait_background_tasks=True)

    assert result["type"] is FlowResultType.CREATE_ENTRY
    assert entry.options.items() >= (kept | changes).items()
