from homeassistant.config_entries import ConfigEntry
from homeassistant.const import Platform
from homeassistant.core import HomeAssistant, callback
from homeassistant.helpers import entity_registry as er

from .api.panel import async_register_panel, async_remove_panel
from .api.websocket_api import async_register_websocket_commands
from .const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    DOMAIN,
    ELECTRICITY_PRICE_AREA,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
    INDOOR_TEMPERATURE_SENSOR,
    REMOVED_OPTIONS,
    SENSOR_NAMES,
)
from .controller import TemperatureController
from .device import entry_unique_id
from .history import PlanHistory, history_store
from .repositories import (
    IssueRepository,
    LearnedModelRepository,
    NotificationRepository,
    Repositories,
    SavingStatisticsRepository,
)
from .repositories.prices import NORD_POOL, NORD_POOL_AREAS, nord_pool_id
from .services.indoor import entity_ids, sensor_names
from .services.sensors import Sensors

PLATFORMS: list[Platform] = [
    Platform.SENSOR,
    Platform.BINARY_SENSOR,
    Platform.NUMBER,
    Platform.SWITCH,
]


async def async_migrate_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> bool:
    if config_entry.version > 1:
        return False

    if config_entry.minor_version < 4:
        data = dict(config_entry.data)
        if INDOOR_TEMPERATURE_SENSOR in data:
            data[INDOOR_TEMPERATURE_SENSOR] = entity_ids(
                data[INDOOR_TEMPERATURE_SENSOR]
            )
        hass.config_entries.async_update_entry(config_entry, data=data, minor_version=4)

    if config_entry.minor_version < 5:
        hass.config_entries.async_update_entry(
            config_entry,
            options=_price_source_options(hass, dict(config_entry.options)),
            minor_version=5,
        )

    if config_entry.minor_version < 7:
        hass.config_entries.async_update_entry(
            config_entry,
            options={
                key: value
                for key, value in config_entry.options.items()
                if key not in REMOVED_OPTIONS
            },
            minor_version=7,
        )

    if config_entry.minor_version < 8:
        data = dict(config_entry.data)
        if ACTUAL_OUTDOOR_TEMPERATURE_SENSOR in data:
            data[ACTUAL_OUTDOOR_TEMPERATURE_SENSOR] = entity_ids(
                data[ACTUAL_OUTDOOR_TEMPERATURE_SENSOR]
            )
        hass.config_entries.async_update_entry(config_entry, data=data, minor_version=8)

    if config_entry.minor_version < 9:
        await er.async_migrate_entries(
            hass, config_entry.entry_id, _entry_unique_id(config_entry.entry_id)
        )
        hass.config_entries.async_update_entry(config_entry, minor_version=9)

    return True


def _entry_unique_id(entry_id: str):
    prefix = entry_unique_id(entry_id, "")

    @callback
    def migrate(entity: er.RegistryEntry) -> dict[str, str] | None:
        if entity.unique_id.startswith(prefix):
            return None
        return {"new_unique_id": entry_unique_id(entry_id, entity.unique_id)}

    return migrate


def _price_source_options(hass: HomeAssistant, options: dict) -> dict:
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

    history = PlanHistory(history_store(hass, config_entry.entry_id))
    await history.async_load()

    outdoor = entity_ids(config_entry.data.get(ACTUAL_OUTDOOR_TEMPERATURE_SENSOR))
    indoor = entity_ids(config_entry.data.get(INDOOR_TEMPERATURE_SENSOR))
    names = sensor_names(config_entry.data.get(SENSOR_NAMES), [*outdoor, *indoor])
    controller = TemperatureController(
        hass,
        Repositories.create(hass, config_entry.entry_id),
        Sensors(
            outdoor=tuple(outdoor),
            indoor=tuple(indoor),
            names=tuple(names.items()),
        ).with_options(config_entry.options),
        history,
    )

    if config_entry.options:
        await controller.update_parameters_from_options(config_entry.options)
    await controller.planning.async_restore()

    hass.data[DOMAIN][config_entry.entry_id] = controller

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
    controller = hass.data[DOMAIN].get(config_entry.entry_id)
    if controller:
        await controller.update_parameters_from_options(config_entry.options)


async def async_unload_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> bool:
    controller = hass.data[DOMAIN].get(config_entry.entry_id)
    if controller:
        await controller.async_release()
        await controller.history.async_save()
    unload_ok = await hass.config_entries.async_unload_platforms(
        config_entry, PLATFORMS
    )
    if unload_ok:
        controller = hass.data[DOMAIN].pop(config_entry.entry_id, None)
        if controller:
            controller.async_unsubscribe()
            controller.async_clear_issues()
        async_remove_panel(hass, config_entry.entry_id)
    return unload_ok


async def async_remove_entry(hass: HomeAssistant, config_entry: ConfigEntry) -> None:
    async_remove_panel(hass, config_entry.entry_id, removing=True)
    await history_store(hass, config_entry.entry_id).async_remove()
    await LearnedModelRepository(hass, config_entry.entry_id).async_remove()
    SavingStatisticsRepository(hass, config_entry.entry_id).async_remove()
    IssueRepository(hass, config_entry.entry_id).clear()
    NotificationRepository(hass, config_entry.entry_id).dismiss()
