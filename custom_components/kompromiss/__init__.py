from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from .const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    DOMAIN,
    ELECTRICITY_PRICE_AREA,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
    ENERGY_COST_PENALTY,
    INDOOR_TEMPERATURE_SENSOR,
    PREVIOUS_DEFAULT_ENERGY_COST_PENALTY,
    PREVIOUS_DEFAULT_SIMULATED_OUTDOOR_MOVE_PENALTY,
    PREVIOUS_DEFAULT_TEMPERATURE_DEVIATION_PENALTY,
    SIMULATED_OUTDOOR_MOVE_PENALTY,
    TEMPERATURE_DEVIATION_PENALTY,
)
from .controller import TemperatureController
from .history import PlanHistory, history_store
from .indoor import entity_ids
from .panel import async_register_panel, async_remove_panel
from .repositories import (
    IssueRepository,
    LearnedHeatRepository,
    NotificationRepository,
    Repositories,
)
from .repositories.prices import NORD_POOL, NORD_POOL_AREAS, nord_pool_id
from .websocket_api import async_register_websocket_commands

PLATFORMS: list[Platform] = [
    Platform.SENSOR,
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.SWITCH,
]


async def async_migrate_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> bool:
    """Bring options saved by earlier versions up to date."""
    if config_entry.version > 1:
        return False

    # An entry still holding an old default gets the new one; a weight the
    # user chose is kept.
    steps = {
        # The comfort band gained an upper edge and the target weight a lower
        # default.
        2: {
            TEMPERATURE_DEVIATION_PENALTY: (
                PREVIOUS_DEFAULT_TEMPERATURE_DEVIATION_PENALTY
            ),
        },
        # Prices are read per kWh instead of per MWh, so the energy weight
        # needs a larger default to mean the same, and the steady output
        # weight a smaller one to match the weaker target weight.
        3: {
            ENERGY_COST_PENALTY: PREVIOUS_DEFAULT_ENERGY_COST_PENALTY,
            SIMULATED_OUTDOOR_MOVE_PENALTY: (
                PREVIOUS_DEFAULT_SIMULATED_OUTDOOR_MOVE_PENALTY
            ),
        },
    }
    for minor_version, old_defaults in steps.items():
        if config_entry.minor_version >= minor_version:
            continue
        options = dict(config_entry.options)
        for key, old_default in old_defaults.items():
            if options.get(key) == old_default:
                del options[key]
        hass.config_entries.async_update_entry(
            config_entry, options=options, minor_version=minor_version
        )

    # The indoor sensor became a list of sensors.
    if config_entry.minor_version < 4:
        data = dict(config_entry.data)
        if INDOOR_TEMPERATURE_SENSOR in data:
            data[INDOOR_TEMPERATURE_SENSOR] = entity_ids(
                data[INDOOR_TEMPERATURE_SENSOR]
            )
        hass.config_entries.async_update_entry(config_entry, data=data, minor_version=4)

    # Prices can come from other providers than Nord Pool, and the user
    # chooses the source instead of Kompromiss taking the first Nord Pool area.
    if config_entry.minor_version < 5:
        hass.config_entries.async_update_entry(
            config_entry,
            options=_price_source_options(hass, dict(config_entry.options)),
            minor_version=5,
        )

    return True


def _price_source_options(hass: HomeAssistant, options: dict) -> dict:
    """Turn the Nord Pool area into a price source.

    An empty area meant Nord Pool's first. Where price planning was on, that
    area is written out, so the plan keeps the prices it had.
    """
    area = str(options.pop(ELECTRICITY_PRICE_AREA, "") or "").strip()
    if not area and options.get(ELECTRICITY_PRICE_ENABLED):
        area = next(
            (
                found
                for entry in hass.config_entries.async_entries(NORD_POOL)
                for found in entry.data.get(NORD_POOL_AREAS, [])
            ),
            "",
        )
    if area:
        options[ELECTRICITY_PRICE_SOURCE] = nord_pool_id(area)
    return options


async def async_setup_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> bool:
    hass.data.setdefault(DOMAIN, {})

    actual_temp_entity_id = config_entry.data.get(ACTUAL_OUTDOOR_TEMPERATURE_SENSOR)
    history = PlanHistory(history_store(hass, config_entry.entry_id))
    await history.async_load()

    controller = TemperatureController(
        hass,
        Repositories.create(hass, config_entry.entry_id),
        actual_temp_entity_id,
        entity_ids(config_entry.data.get(INDOOR_TEMPERATURE_SENSOR)),
        history,
    )

    # Apply initial parameters from options if they exist
    if config_entry.options:
        await controller.update_parameters_from_options(config_entry.options)
    await controller.planning.async_restore()

    hass.data[DOMAIN][config_entry.entry_id] = controller

    # Register options update listener
    config_entry.async_on_unload(
        config_entry.add_update_listener(async_options_updated)
    )

    await hass.config_entries.async_forward_entry_setups(config_entry, PLATFORMS)

    async_register_websocket_commands(hass)
    await async_register_panel(hass, config_entry.entry_id)
    config_entry.async_create_background_task(
        hass,
        controller.async_subscribe(),
        "Start Kompromiss controller",
        eager_start=False,
    )
    return True


async def async_options_updated(hass: HomeAssistant, config_entry: ConfigEntry) -> None:
    """Handle options update.

    This is called when the user saves changes in the options flow.
    We update the controller parameters without reloading the integration.
    """
    controller = hass.data[DOMAIN].get(config_entry.entry_id)
    if controller:
        await controller.update_parameters_from_options(config_entry.options)


async def async_unload_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> bool:
    controller = hass.data[DOMAIN].get(config_entry.entry_id)
    if controller:
        # Nothing updates the heat pump once Kompromiss is gone.
        await controller.async_release()
        await controller.history.async_save()
    unload_ok = await hass.config_entries.async_unload_platforms(
        config_entry, PLATFORMS
    )
    if unload_ok:
        controller = hass.data[DOMAIN].pop(config_entry.entry_id, None)
        if controller:
            controller.async_unsubscribe()
            # Kompromiss no longer watches for these faults, so nothing would
            # delete them.
            controller.async_clear_issues()
        async_remove_panel(hass, config_entry.entry_id)
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> None:
    async_remove_panel(hass, config_entry.entry_id, removing=True)
    await history_store(hass, config_entry.entry_id).async_remove()
    await LearnedHeatRepository(hass, config_entry.entry_id).async_remove()
    IssueRepository(hass, config_entry.entry_id).clear()
    NotificationRepository(hass, config_entry.entry_id).dismiss()
