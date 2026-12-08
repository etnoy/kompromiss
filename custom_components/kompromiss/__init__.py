from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant

from .const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    DOMAIN,
    ELECTRICITY_PRICE_AREA,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
    INDOOR_TEMPERATURE_SENSOR,
    REMOVED_OPTIONS,
)
from .controller import TemperatureController
from .history import PlanHistory, history_store
from .indoor import entity_ids
from .panel import async_register_panel, async_remove_panel
from .repositories import (
    IssueRepository,
    LearnedModelRepository,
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

    # The house model is learned and one savings slider replaces the
    # optimizer's weights, so the thermal settings, the heat pump's power and
    # the weights go. Whatever older versions changed about them goes too.
    if config_entry.minor_version < 6:
        hass.config_entries.async_update_entry(
            config_entry,
            options={
                key: value
                for key, value in config_entry.options.items()
                if key not in REMOVED_OPTIONS
            },
            minor_version=6,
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
    await LearnedModelRepository(hass, config_entry.entry_id).async_remove()
    IssueRepository(hass, config_entry.entry_id).clear()
    NotificationRepository(hass, config_entry.entry_id).dismiss()
