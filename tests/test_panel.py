"""Set up the integration in Home Assistant and drive the panel's websocket API."""

import asyncio

from homeassistant.components import frontend

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from tests.helpers import INDOOR, OUTDOOR, mock_entry

# A short horizon keeps the optimizer quick; the shape of the answer is the same.
OPTIONS = {const.PREDICTION_HORIZON: 8}


async def receive(client):
    """Fail instead of hanging when the integration sends nothing."""
    async with asyncio.timeout(30):
        return await client.receive_json()


async def setup(hass):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    entry = mock_entry(**OPTIONS)
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_panel_is_registered_for_admins_and_removed_with_the_entry(hass):
    entry = await setup(hass)
    panel = hass.data[frontend.DATA_PANELS][DOMAIN]
    assert panel.require_admin
    assert panel.config["_panel_custom"]["name"] == "kompromiss-panel"

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert DOMAIN not in hass.data[frontend.DATA_PANELS]


async def test_subscribe_sends_a_plan(hass, hass_ws_client):
    entry = await setup(hass)
    client = await hass_ws_client(hass)

    await client.send_json({"id": 1, "type": "kompromiss/entries"})
    response = await receive(client)
    assert response["result"] == [{"entry_id": entry.entry_id, "title": "Kompromiss"}]

    await client.send_json(
        {"id": 2, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]
    snapshot = (await receive(client))["event"]
    assert snapshot["sensors"] == {"outdoor": OUTDOOR, "indoor": INDOOR}
    assert snapshot["settings"][const.PREDICTION_HORIZON] == 8
    assert {definition["key"] for definition in snapshot["definitions"]} == set(
        snapshot["settings"]
    )

    # The controller reads sensors as they change. Once both have a reading
    # it runs the optimizer and pushes the new plan.
    hass.states.async_set(INDOOR, "20.8")
    hass.states.async_set(OUTDOOR, "-4.0")
    await hass.async_block_till_done()
    snapshot = (await receive(client))["event"]
    assert snapshot["now"]["outdoor"] == -4.0
    assert len(snapshot["plan"]) == 8
    assert all(row["indoor"] is not None for row in snapshot["plan"])
    assert snapshot["solved_at"] is not None


async def test_save_settings_reports_the_offending_field(hass, hass_ws_client):
    entry = await setup(hass)
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.MINIMUM_INDOOR_TEMPERATURE: 23},
        }
    )
    response = await receive(client)
    assert response["result"] == {
        "saved": False,
        "field": const.MINIMUM_INDOOR_TEMPERATURE,
        "error": "minimum_above_target",
    }
    assert entry.options == OPTIONS

    await client.send_json(
        {
            "id": 2,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.TARGET_TEMPERATURE: 21.5},
        }
    )
    response = await receive(client)
    assert response["result"]["saved"]
    assert response["result"]["settings"][const.TARGET_TEMPERATURE] == 21.5
    assert entry.options == {**OPTIONS, const.TARGET_TEMPERATURE: 21.5}


async def test_unknown_entries_are_not_found(hass, hass_ws_client):
    await setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": "missing"}
    )
    response = await receive(client)
    assert response["error"]["code"] == "not_found"
