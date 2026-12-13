from homeassistant.helpers import entity_registry as er

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from tests.helpers import INDOOR, OUTDOOR, MockConfigEntry

ATTIC_INDOOR = "sensor.attic_indoor"
ATTIC_OUTDOOR = "sensor.attic_outdoor"


def _entry(title: str, outdoor: str, indoor: str, **kwargs) -> MockConfigEntry:
    return MockConfigEntry(
        domain=DOMAIN,
        title=title,
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: [outdoor],
            const.INDOOR_TEMPERATURE_SENSOR: [indoor],
        },
        options={const.PREDICTION_HORIZON: 8},
        **kwargs,
    )


async def _setup(hass, *entries: MockConfigEntry) -> None:
    for entity_id, value in (
        (OUTDOOR, "-2.0"),
        (INDOOR, "20.5"),
        (ATTIC_OUTDOOR, "-4.0"),
        (ATTIC_INDOOR, "18.0"),
    ):
        hass.states.async_set(entity_id, value)
    for entry in entries:
        entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_a_second_kompromiss_asks_for_a_name(hass):
    first = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": "user"}
    )
    assert first["type"] == "create_entry"
    assert first["title"] == "Kompromiss"

    second = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": "user"}
    )
    assert second["type"] == "form"
    assert second["step_id"] == "name"

    for name, error in (("  ", "name_missing"), ("Kompromiss", "name_taken")):
        second = await hass.config_entries.flow.async_configure(
            second["flow_id"], {"name": name}
        )
        assert second["type"] == "form"
        assert second["errors"] == {"name": error}

    second = await hass.config_entries.flow.async_configure(
        second["flow_id"], {"name": " Attic "}
    )
    assert second["type"] == "create_entry"
    assert second["title"] == "Attic"
    await hass.async_block_till_done(wait_background_tasks=True)

    entries = hass.config_entries.async_entries(DOMAIN)
    assert len(entries) == 2
    assert all(entry.entry_id in hass.data[DOMAIN] for entry in entries)
    assert hass.states.get("switch.kompromiss_enabled") is not None
    assert hass.states.get("switch.attic_enabled") is not None


async def test_two_entries_run_side_by_side(hass):
    house = _entry("Kompromiss", OUTDOOR, INDOOR)
    attic = _entry("Attic", ATTIC_OUTDOOR, ATTIC_INDOOR)
    await _setup(hass, house, attic)

    registry = er.async_get(hass)
    own = {
        entry.entry_id: er.async_entries_for_config_entry(registry, entry.entry_id)
        for entry in (house, attic)
    }
    assert len(own[house.entry_id]) == len(own[attic.entry_id]) > 0
    assert not {entity.unique_id for entity in own[house.entry_id]} & {
        entity.unique_id for entity in own[attic.entry_id]
    }

    assert hass.states.get("sensor.kompromiss_indoor_temperature").state == "20.5"
    assert hass.states.get("sensor.attic_indoor_temperature").state == "18.0"

    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.attic_enabled"}, blocking=True
    )
    assert hass.data[DOMAIN][house.entry_id].planning.enabled
    assert not hass.data[DOMAIN][attic.entry_id].planning.enabled

    assert await hass.config_entries.async_unload(attic.entry_id)
    await hass.async_block_till_done()
    assert house.entry_id in hass.data[DOMAIN]
    assert hass.states.get("sensor.kompromiss_indoor_temperature").state == "20.5"


async def test_the_overview_follows_the_entry_it_asks_for(hass, hass_ws_client):
    house = _entry("Kompromiss", OUTDOOR, INDOOR)
    attic = _entry("Attic", ATTIC_OUTDOOR, ATTIC_INDOOR)
    await _setup(hass, house, attic)
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/overview", "entry_id": attic.entry_id}
    )
    assert (await client.receive_json())["success"]
    overview = (await client.receive_json())["event"]
    assert overview["now"]["indoor"] == 18.0


async def test_existing_entities_keep_their_ids_after_the_update(hass):
    entry = _entry("Kompromiss", OUTDOOR, INDOOR, minor_version=8)
    entry.add_to_hass(hass)
    registry = er.async_get(hass)
    old = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        "kompromiss_status",
        config_entry=entry,
        suggested_object_id="kompromiss_status",
    )
    removed = registry.async_get_or_create(
        "sensor",
        DOMAIN,
        "kompromiss_projected_thermal_power",
        config_entry=entry,
        suggested_object_id="kompromiss_projected_thermal_power",
    )

    await _setup(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert entry.minor_version == 9
    migrated = registry.async_get(old.entity_id)
    assert migrated is not None
    assert migrated.unique_id == f"{entry.entry_id}_kompromiss_status"
    assert hass.states.get("sensor.kompromiss_status") is not None
    assert hass.states.get("sensor.kompromiss_status_2") is None
    assert registry.async_get(removed.entity_id) is None
