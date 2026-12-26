from custom_components.kompromiss import const
from tests.helpers import INDOOR, OUTDOOR, MockConfigEntry


async def test_migration_drops_the_settings_the_model_now_learns(hass):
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
            "floor_heating": True,
        },
        minor_version=5,
    )
    entry.add_to_hass(hass)
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert entry.minor_version == 9
    assert dict(entry.options) == {const.TARGET_TEMPERATURE: 22.0}
