"""Each options step saves its own fields and keeps the rest."""

import pytest
from homeassistant.data_entry_flow import FlowResultType

from custom_components.kompromiss import const
from tests.helpers import INDOOR, OUTDOOR, MockConfigEntry, mock_entry

DEVICE = "number.ohmigo_temperature_set"


@pytest.mark.parametrize(
    ("step", "changes"),
    [
        ("comfort", {const.SAVINGS: 80.0, const.FLOOR_HEATING: True}),
        ("advanced", {const.PREDICTION_HORIZON: 8, const.LEARNING_GATE: False}),
        ("output", {const.HIGHEST_SIMULATED_TEMPERATURE: 18.0}),
        ("pricing", {const.ELECTRICITY_PRICE_ENABLED: False}),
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


async def test_migration_drops_the_settings_the_model_now_learns(hass):
    """Thermal constants, the heat pump's power and the weights are gone."""
    entry = MockConfigEntry(
        domain=const.DOMAIN,
        title="Kompromiss",
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: OUTDOOR,
            const.INDOOR_TEMPERATURE_SENSOR: [INDOOR],
        },
        options={
            "thermal_resistance": 0.004,
            "floor_thermal_capacitance": 4.0e7,
            "heater_thermal_power": 6000.0,
            "energy_cost_penalty": 200.0,
            const.TARGET_TEMPERATURE: 22.0,
            const.FLOOR_HEATING: True,
        },
        minor_version=5,
    )
    entry.add_to_hass(hass)
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert entry.minor_version == 6
    assert dict(entry.options) == {
        const.TARGET_TEMPERATURE: 22.0,
        const.FLOOR_HEATING: True,
    }
    assert set(const.REMOVED_OPTIONS) >= {
        "thermal_resistance",
        "floor_thermal_capacitance",
        "heater_thermal_power",
        "energy_cost_penalty",
    }
