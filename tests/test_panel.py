"""Set up the integration in Home Assistant and drive the panel's websocket API."""

import asyncio
from unittest.mock import patch

import pytest
from homeassistant.components import frontend
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.error import PriceError
from custom_components.kompromiss.models import ElectricityPriceData
from custom_components.kompromiss.repositories import PriceRepository
from tests.helpers import (
    INDOOR,
    OUTDOOR,
    MockConfigEntry,
    end_sensor_cooldown,
    mock_entry,
)

# A short horizon keeps the optimizer quick; the shape of the answer is the same.
OPTIONS = {const.PREDICTION_HORIZON: 8}


async def receive(client):
    """Fail instead of hanging when the integration sends nothing."""
    async with asyncio.timeout(30):
        return await client.receive_json()


async def setup(hass, indoor="20.5", **options):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, indoor)
    entry = mock_entry(**(OPTIONS | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


async def test_old_default_weights_are_replaced_on_upgrade(hass):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    old_default = mock_entry(
        **OPTIONS,
        **{
            const.TEMPERATURE_DEVIATION_PENALTY: 100.0,
            const.ENERGY_COST_PENALTY: 5.0,
            const.SIMULATED_OUTDOOR_MOVE_PENALTY: 50.0,
        },
    )
    chosen = mock_entry(
        **OPTIONS,
        **{const.TEMPERATURE_DEVIATION_PENALTY: 250.0, const.ENERGY_COST_PENALTY: 40.0},
    )
    for entry in (old_default, chosen):
        entry.add_to_hass(hass)
        assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert old_default.minor_version == chosen.minor_version == 5
    assert const.TEMPERATURE_DEVIATION_PENALTY not in old_default.options
    assert const.ENERGY_COST_PENALTY not in old_default.options
    assert const.SIMULATED_OUTDOOR_MOVE_PENALTY not in old_default.options
    assert chosen.options[const.TEMPERATURE_DEVIATION_PENALTY] == 250.0
    assert chosen.options[const.ENERGY_COST_PENALTY] == 40.0


@pytest.mark.parametrize(
    ("options", "source"),
    [
        # A chosen area keeps it.
        ({const.ELECTRICITY_PRICE_AREA: "SE4"}, "nordpool:SE4"),
        # Price planning on with no area used Nord Pool's first, so that is
        # written out.
        ({const.ELECTRICITY_PRICE_ENABLED: True}, "nordpool:SE3"),
        # With price planning off nothing was in use, so the user chooses.
        ({}, None),
    ],
)
async def test_the_nord_pool_area_becomes_a_price_source(hass, options, source):
    MockConfigEntry(
        domain="nordpool", data={"areas": ["SE3", "SE4"], "currency": "SEK"}
    ).add_to_hass(hass)
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    entry = mock_entry(**OPTIONS, **{const.ELECTRICITY_PRICE_AREA: "", **options})
    entry.add_to_hass(hass)
    with patch.object(PriceRepository, "async_next_24h", return_value=[]):
        assert await hass.config_entries.async_setup(entry.entry_id)
        await hass.async_block_till_done(wait_background_tasks=True)

    assert entry.minor_version == 5
    assert const.ELECTRICITY_PRICE_AREA not in entry.options
    assert entry.options.get(const.ELECTRICITY_PRICE_SOURCE) == source


async def test_panel_is_registered_for_admins_and_removed_with_the_entry(hass):
    entry = await setup(hass)
    panel = hass.data[frontend.DATA_PANELS][DOMAIN]
    assert panel.require_admin
    # Reached from the integration's page, not the sidebar.
    assert panel.sidebar_title is None
    assert panel.config_panel_domain == DOMAIN
    assert panel.config["_panel_custom"]["name"] == "kompromiss-panel"

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert DOMAIN not in hass.data[frontend.DATA_PANELS]


async def test_dashboard_card_loads_on_every_page_until_the_entry_is_removed(hass):
    entry = await setup(hass)
    version = hass.data[DOMAIN]["panel_version"]
    card_url = f"/kompromiss_static/{version}/kompromiss-card.js"
    assert card_url in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert card_url not in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls


async def test_the_panel_lists_price_sources_and_shows_the_chosen_one(
    hass, hass_ws_client
):
    MockConfigEntry(
        domain="nordpool", data={"areas": ["SE3"], "currency": "SEK"}
    ).add_to_hass(hass)
    hass.states.async_set(
        "sensor.energi_data_service",
        "2.1",
        {
            "friendly_name": "Energi Data Service",
            "unit_of_measurement": "DKK/kWh",
            "raw_today": [{"hour": "2026-12-07T13:00:00+01:00", "price": 2.1}],
        },
    )
    entry = await setup(hass, electricity_price_source="sensor.energi_data_service")
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]
    price = (await receive(client))["event"]["price"]

    sensor = {
        "id": "sensor.energi_data_service",
        "provider": "sensor",
        "name": "Energi Data Service",
        "currency": "DKK",
    }
    assert price["source"] == sensor
    assert price["sources"] == [
        {
            "id": "nordpool:SE3",
            "provider": "nordpool",
            "name": "SE3",
            "currency": "SEK",
        },
        sensor,
    ]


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
    assert snapshot["panel_version"] == hass.data[DOMAIN]["panel_version"]
    assert len(snapshot["panel_version"]) == 16
    assert snapshot["sensors"] == {"outdoor": OUTDOOR, "indoor": [INDOOR]}
    assert snapshot["indoor_sensors"] == [
        {
            "entity_id": INDOOR,
            "name": "indoor",
            "value": 20.5,
            "outlier": None,
            "too_cold": False,
        }
    ]
    assert snapshot["settings"][const.PREDICTION_HORIZON] == 8
    assert {definition["key"] for definition in snapshot["definitions"]} == set(
        snapshot["settings"]
    )
    assert snapshot["now"]["indoor"] == 20.5
    assert snapshot["now"]["outdoor"] == -2.0
    assert len(snapshot["plan"]) == 8
    assert all(row["indoor"] is not None for row in snapshot["plan"])
    slope, intercept = (
        const.DEFAULT_HEAT_CURVE_SLOPE,
        const.DEFAULT_HEAT_CURVE_INTERCEPT,
    )
    for row in snapshot["plan"]:
        expected = intercept + slope * row["simulated_outdoor"]
        assert row["supply"] == pytest.approx(expected)
    assert snapshot["solved_at"] is not None
    assert snapshot["next_plan_at"] == pytest.approx(
        snapshot["solved_at"] + const.REPLAN_INTERVAL, abs=5
    )

    hass.states.async_set(OUTDOOR, "-4.0")
    await hass.async_block_till_done()
    snapshot = (await receive(client))["event"]
    assert snapshot["now"]["outdoor"] == -4.0
    assert len(snapshot["plan"]) == 8


async def test_overview_is_open_to_users_who_are_not_admins(
    hass, hass_ws_client, hass_read_only_access_token
):
    await setup(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)

    await client.send_json({"id": 1, "type": "kompromiss/subscribe", "entry_id": "x"})
    response = await receive(client)
    assert not response["success"]
    assert response["error"]["code"] == "unauthorized"

    await client.send_json({"id": 2, "type": "kompromiss/overview", "language": "sv"})
    assert (await receive(client))["success"]
    overview = (await receive(client))["event"]
    assert overview["status"] in {"active", "planning_only"}
    assert overview["enabled"] is True
    assert overview["now"]["indoor"] == 20.5
    assert overview["now"]["outdoor"] == -2.0
    assert overview["comfort"]["target"] == const.DEFAULT_TARGET_TEMPERATURE
    assert len(overview["plan"]) == 8
    assert set(overview["plan"][0]) == {
        "start",
        "end",
        "indoor",
        "power",
        "simulated_outdoor",
        "offset",
        # The forecast outdoor temperature, null without a weather entity.
        "outdoor",
    }
    # Swedish, as asked: the summary is a sentence for people.
    assert "värme" in overview["summary"].lower()
    # Nothing an admin chose: no settings, entity IDs or sensors.
    assert not {"settings", "definitions", "sensors", "output", "readiness"} & set(
        overview
    )
    assert OUTDOOR not in str(overview) and INDOOR not in str(overview)
    # No history unless the card asks for it.
    assert overview["history"] == []

    await client.send_json({"id": 3, "type": "kompromiss/history", "entry_id": "x"})
    response = await receive(client)
    assert response["error"]["code"] == "unauthorized"


async def test_history_reports_what_was_measured_and_sent(hass, hass_ws_client):
    entry = await setup(hass)
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/history", "entry_id": entry.entry_id, "hours": 2}
    )
    history = (await receive(client))["result"]

    assert history["leads"] == [1, 3, 6]
    now = history["rows"][-1]
    assert now["indoor"] == 20.5
    assert now["outdoor"] == -2.0
    assert now["told"] is not None
    assert now["power"] is not None
    assert now["paused"] is False
    # The first plan was just made, so nothing forecast this moment yet.
    assert set(now["predicted"]) == {"1", "3", "6"}
    assert [item["count"] for item in history["accuracy"]] == [0, 0, 0]
    # Two hours of quarter hours, and the one under way.
    assert 8 <= len(history["rows"]) <= 9

    await client.send_json({"id": 2, "type": "kompromiss/overview", "history_hours": 3})
    assert (await receive(client))["success"]
    overview = (await receive(client))["event"]
    assert overview["history"][-1]["indoor"] == 20.5
    assert overview["history"][-1]["offset"] is not None
    assert set(overview["history"][-1]) == {
        "start",
        "end",
        "indoor",
        "predicted",
        "offset",
    }

    await client.send_json(
        {"id": 3, "type": "kompromiss/history", "entry_id": "missing"}
    )
    assert (await receive(client))["error"]["code"] == "not_found"


async def test_overview_follows_the_pause_switch(hass, hass_ws_client):
    await setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": "kompromiss/overview"})
    assert (await receive(client))["success"]
    assert (await receive(client))["event"]["enabled"] is True

    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": "switch.kompromiss_enabled"}, blocking=True
    )
    overview = (await receive(client))["event"]
    while overview["enabled"]:
        overview = (await receive(client))["event"]
    assert overview["status"] == "paused"


async def test_overview_without_a_loaded_entry_is_not_found(hass, hass_ws_client):
    await setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json(
        {"id": 1, "type": "kompromiss/overview", "entry_id": "missing"}
    )
    response = await receive(client)
    assert response["error"]["code"] == "not_found"


async def test_subscribe_waits_for_an_unavailable_sensor(hass, hass_ws_client):
    entry = await setup(hass, indoor="unavailable")
    client = await hass_ws_client(hass)
    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]
    snapshot = (await receive(client))["event"]
    assert snapshot["now"]["outdoor"] == -2.0
    assert snapshot["now"]["indoor"] is None
    assert snapshot["plan"] == []
    assert [(step["step"], step["status"]) for step in snapshot["readiness"]] == [
        ("outdoor_sensor", "done"),
        ("indoor_sensor", "waiting"),
        ("plan", "waiting"),
    ]
    assert snapshot["readiness"][1]["entity_id"] == INDOOR
    assert snapshot["readiness"][1]["state"] == "unavailable"

    # Each sensor change updates the checklist, even while there is no plan.
    hass.states.async_set(INDOOR, "unknown")
    snapshot = (await receive(client))["event"]
    assert snapshot["readiness"][1]["state"] == "unknown"

    hass.states.async_set(INDOOR, "20.8")
    await end_sensor_cooldown(hass)
    snapshot = (await receive(client))["event"]
    assert snapshot["now"]["indoor"] == 20.8
    assert len(snapshot["plan"]) == 8
    assert all(step["status"] == "done" for step in snapshot["readiness"])


async def test_startup_plan_uses_shorter_available_price_horizon(hass):
    prices = [ElectricityPriceData("", "", 1.0)] * 32
    with patch.object(PriceRepository, "async_next_24h", return_value=prices):
        entry = await setup(
            hass,
            prediction_horizon=64,
            electricity_price_enabled=True,
            electricity_price_source="nordpool:SE3",
        )

    controller = hass.data[DOMAIN][entry.entry_id]
    assert len(controller.planning.state.projected_indoor_temperature) == len(prices)


async def test_plan_is_retried_once_home_assistant_has_started(hass):
    # During startup Nord Pool may not be loaded yet, so the first price fetch
    # comes back empty and the first plan aims for comfort alone. The sensors
    # then stay steady, so no state change would trigger another attempt.
    hass.set_state(CoreState.starting)
    prices = [ElectricityPriceData("", "", 1.0)] * 32
    price_options = {
        "electricity_price_enabled": True,
        "electricity_price_source": "nordpool:SE3",
    }

    with patch.object(PriceRepository, "async_next_24h", return_value=[]):
        entry = await setup(hass, **price_options)

    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.solved_at is not None
    assert controller.planning.state.priced is False

    with patch.object(PriceRepository, "async_next_24h", return_value=prices):
        hass.set_state(CoreState.running)
        hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
        await hass.async_block_till_done()

    assert controller.planning.state.priced is True
    assert len(controller.planning.state.projected_indoor_temperature) == 8


async def test_readiness_reports_missing_prices_and_planner_errors(hass):
    price_options = {
        "electricity_price_enabled": True,
        "electricity_price_source": "nordpool:SE3",
    }

    with patch.object(
        PriceRepository,
        "async_next_24h",
        side_effect=PriceError("No Nordpool config entry found"),
    ):
        entry = await setup(hass, **price_options)

    controller = hass.data[DOMAIN][entry.entry_id]
    steps = {step["step"]: step for step in controller.readiness()}
    assert steps["prices"]["status"] == "failed"
    assert steps["prices"]["error"] == "No Nordpool config entry found"
    # The plan does not wait for prices.
    assert steps["plan"]["status"] == "done"

    prices = [ElectricityPriceData("", "", 1.0)] * 32
    with (
        patch.object(PriceRepository, "async_next_24h", return_value=prices),
        patch.object(
            controller.planning._regulator,  # pylint: disable=protected-access
            "async_regulate",
            side_effect=RuntimeError("Infeasible problem"),
        ),
    ):
        hass.states.async_set(OUTDOOR, "-3.0")
        await hass.async_block_till_done()

    steps = {step["step"]: step for step in controller.readiness()}
    assert steps["prices"]["status"] == "done"
    assert steps["plan"] == steps["plan"] | {
        "status": "failed",
        "error": "Infeasible problem",
    }


async def test_a_sensor_that_does_not_exist_is_reported(hass):
    entry = mock_entry(**OPTIONS)
    entry.add_to_hass(hass)
    hass.states.async_set(OUTDOOR, "-2.0")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    steps = hass.data[DOMAIN][entry.entry_id].readiness()
    assert steps[1] == steps[1] | {
        "step": "indoor_sensor",
        "status": "failed",
        "entity_id": INDOOR,
        "state": None,
    }


async def test_adding_kompromiss_asks_for_nothing(hass):
    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": "user"}
    )
    assert result["type"] == "create_entry"
    assert result["data"] == {}
    await hass.async_block_till_done(wait_background_tasks=True)

    entry = hass.config_entries.async_entries(DOMAIN)[0]
    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.outdoor_temperature_entity_id is None
    assert controller.planning.solved_at is None


async def test_sensors_are_chosen_in_the_panel(hass, hass_ws_client):
    hass.states.async_set(
        OUTDOOR, "-2.0", {"device_class": "temperature", "unit_of_measurement": "°C"}
    )
    hass.states.async_set(INDOOR, "20.5", {"unit_of_measurement": "°C"})
    hass.states.async_set("sensor.humidity", "40", {"unit_of_measurement": "%"})

    result = await hass.config_entries.flow.async_init(
        DOMAIN, context={"source": "user"}
    )
    entry = hass.config_entries.async_get_entry(result["result"].entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    client = await hass_ws_client(hass)

    await client.send_json({"id": 1, "type": "kompromiss/temperature_sensors"})
    sensors = (await receive(client))["result"]
    assert [sensor["entity_id"] for sensor in sensors] == [INDOOR, OUTDOOR]
    assert sensors[1]["state"] == "-2.0"

    await client.send_json(
        {"id": 2, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]
    snapshot = (await receive(client))["event"]
    assert snapshot["sensors"] == {"outdoor": None, "indoor": []}

    save = {"type": "kompromiss/save_sensors", "entry_id": entry.entry_id}
    await client.send_json({"id": 3, **save, "outdoor": OUTDOOR, "indoor": OUTDOOR})
    assert (await receive(client))["result"] == {
        "saved": False,
        "field": "indoor",
        "error": "same_sensor",
    }

    await client.send_json(
        {"id": 4, **save, "outdoor": OUTDOOR, "indoor": "sensor.humidity"}
    )
    assert (await receive(client))["result"]["error"] == "not_a_sensor"

    await client.send_json({"id": 5, **save, "outdoor": OUTDOOR, "indoor": INDOOR})
    response = None
    while response is None or response.get("id") != 5 or "result" not in response:
        response = await receive(client)
    assert response["result"] == {"saved": True}
    assert entry.data == {
        const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: OUTDOOR,
        const.INDOOR_TEMPERATURE_SENSOR: [INDOOR],
    }

    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.solved_at is not None

    # The new sensors are followed from now on.
    hass.states.async_set(INDOOR, "21.0", {"unit_of_measurement": "°C"})
    await hass.async_block_till_done()
    assert controller.planning.state.indoor_temperature == 21.0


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
