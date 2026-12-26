import asyncio
from dataclasses import replace
from unittest.mock import patch

import pytest
from homeassistant.components import frontend
from homeassistant.const import EVENT_HOMEASSISTANT_STARTED
from homeassistant.core import CoreState
from homeassistant.setup import async_setup_component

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
    next_plan,
)

OPTIONS = {const.PREDICTION_HORIZON: 8}


async def receive(client):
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


@pytest.mark.parametrize(
    ("options", "source"),
    [
        ({const.ELECTRICITY_PRICE_AREA: "SE4"}, "nordpool:SE4"),
        ({const.ELECTRICITY_PRICE_ENABLED: True}, "nordpool:SE3"),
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

    assert entry.minor_version == 9
    assert const.ELECTRICITY_PRICE_AREA not in entry.options
    assert entry.options.get(const.ELECTRICITY_PRICE_SOURCE) == source


async def test_panel_is_registered_for_admins_and_removed_with_the_entry(hass):
    entry = await setup(hass)
    panel = hass.data[frontend.DATA_PANELS][DOMAIN]
    assert panel.require_admin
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


async def test_the_panel_and_the_card_stay_while_the_entry_is_not_loaded(hass):
    entry = await setup(hass)

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()

    assert DOMAIN in hass.data[frontend.DATA_PANELS]
    card_url = hass.data[DOMAIN]["card_url"]
    assert card_url in hass.data[frontend.DATA_EXTRA_MODULE_URL].urls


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
    assert snapshot["sensors"] == {
        "outdoor": [OUTDOOR],
        "indoor": [INDOOR],
        "names": {},
    }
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
    assert snapshot["problems"] == []

    hass.states.async_set(OUTDOOR, "-4.0")
    await hass.async_block_till_done()
    snapshot = (await receive(client))["event"]
    assert snapshot["now"]["outdoor"] == -4.0
    assert len(snapshot["plan"]) == 8


async def test_the_snapshot_shows_prices_the_heat_pump_and_what_was_sent(
    hass, hass_ws_client
):
    hass.states.async_set("sensor.power", "1200", {"unit_of_measurement": "W"})
    hass.states.async_set("switch.addon", "on")
    hass.states.async_set("sensor.compressor", "45", {"unit_of_measurement": "Hz"})
    device = {"outdoor": {"min": -40, "max": 40, "step": 0.1}}
    assert await async_setup_component(hass, "input_number", {"input_number": device})
    hass.states.async_set("sensor.reported", "7.5", {"unit_of_measurement": "°C"})
    prices = [
        ElectricityPriceData(f"start {index}", f"end {index}", 1.0 + index % 3)
        for index in range(32)
    ]
    with patch.object(PriceRepository, "async_next_24h", return_value=prices):
        entry = await setup(
            hass,
            electricity_price_enabled=True,
            electricity_price_source="nordpool:SE3",
            power_sensors="sensor.power",
            addon_heaters="switch.addon",
            compressor_sensor="sensor.compressor",
            output_entity="input_number.outdoor",
            reported_temperature_sensor="sensor.reported",
        )
    controller = hass.data[DOMAIN][entry.entry_id]
    planning = controller.planning
    planning.plan = replace(planning.plan, power=(1000.0,) * 8)
    controller.metered = lambda _now: [(0, 2.0, 0.0), (900, 0.5, 1.0)]
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]
    snapshot = (await receive(client))["event"]

    assert snapshot["energy"] == pytest.approx(8 * const.DEFAULT_TIME_STEP / 3600)
    assert planning.plan.offset[0] != 0
    assert snapshot["now"]["offset"] == pytest.approx(planning.plan.offset[0])
    assert snapshot["prices"][:2] == [
        {"start": "start 0", "end": "end 0", "price": 1.0},
        {"start": "start 1", "end": "end 1", "price": 2.0},
    ]
    assert snapshot["measured_savings"]["cost"] == 0.5
    assert snapshot["measured_savings"]["flat_cost"] == 1.25
    assert [heater["entity_id"] for heater in snapshot["addon"]["heaters"]] == [
        "switch.addon"
    ]
    assert snapshot["compressor"]["reading"] == 45.0
    assert snapshot["compressor"]["share"] == pytest.approx(
        planning.regulator.house.compressor.share_of(45.0)
    )
    assert controller.output.sent is not None
    assert snapshot["output"]["value"] == pytest.approx(controller.output.sent)
    assert snapshot["reported"]["value"] == 7.5
    assert planning.reported.expected not in (None, 7.5)
    assert snapshot["reported"]["expected"] == pytest.approx(planning.reported.expected)


ADMIN_COMMANDS = {
    "entries": {},
    "subscribe": {"entry_id": "x"},
    "history": {"entry_id": "x"},
    "spend": {"entry_id": "x"},
    "save_settings": {"entry_id": "x", "settings": {}},
    "temperature_sensors": {},
    "power_sensors": {},
    "addon_heaters": {},
    "compressor_sensors": {},
    "save_sensors": {"entry_id": "x", "outdoor": OUTDOOR, "indoor": INDOOR},
    "clear_learned": {"entry_id": "x"},
}


@pytest.mark.parametrize("command", ADMIN_COMMANDS)
async def test_admin_commands_refuse_other_users(
    hass, hass_ws_client, hass_read_only_access_token, command
):
    await setup(hass)
    client = await hass_ws_client(hass, hass_read_only_access_token)

    await client.send_json(
        {"id": 1, "type": f"kompromiss/{command}", **ADMIN_COMMANDS[command]}
    )

    assert (await receive(client))["error"]["code"] == "unauthorized"


async def test_overview_is_open_to_users_who_are_not_admins(
    hass, hass_ws_client, hass_read_only_access_token
):
    entry = await setup(hass, indoor="18.0", minimum_indoor_temperature=17.5)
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
    assert overview["now"]["indoor"] == 18.0
    assert overview["now"]["outdoor"] == -2.0
    assert overview["comfort"] == {
        "target": const.DEFAULT_TARGET_TEMPERATURE,
        "minimum": 17.5,
        "maximum": const.DEFAULT_MAXIMUM_INDOOR_TEMPERATURE,
    }
    next_plan_at = hass.data[DOMAIN][entry.entry_id].next_plan_at
    assert next_plan_at is not None
    assert overview["next_plan_at"] == pytest.approx(next_plan_at)
    assert len(overview["plan"]) == 8
    assert set(overview["plan"][0]) == {
        "start",
        "end",
        "indoor",
        "heat",
        "simulated_outdoor",
        "offset",
        "outdoor",
    }
    assert "värme" in overview["summary"].lower()
    assert not {"settings", "definitions", "sensors", "output", "readiness"} & set(
        overview
    )
    assert OUTDOOR not in str(overview) and INDOOR not in str(overview)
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
    assert now["heat"] is not None
    assert now["paused"] is False
    assert set(now["predicted"]) == {"1", "3", "6"}
    assert [item["count"] for item in history["accuracy"]] == [0, 0, 0]
    assert 8 <= len(history["rows"]) <= 9

    controller = hass.data[DOMAIN][entry.entry_id]
    controller.history.predicted = lambda _at, lead: 20.0 + lead / 36000
    await client.send_json({"id": 2, "type": "kompromiss/overview", "history_hours": 3})
    assert (await receive(client))["success"]
    overview = (await receive(client))["event"]
    assert overview["history"][-1]["indoor"] == 20.5
    assert overview["history"][-1]["predicted"] == pytest.approx(20.3)
    assert now["told"] != now["outdoor"]
    assert overview["history"][-1]["offset"] == pytest.approx(
        now["told"] - now["outdoor"]
    )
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


async def test_spend_lists_each_day_and_needs_a_loaded_entry(hass, hass_ws_client):
    entry = await setup(hass)
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/spend", "entry_id": entry.entry_id}
    )
    spend = (await receive(client))["result"]
    assert spend["days"] == []
    assert len(spend["today"]) == 10

    await client.send_json({"id": 2, "type": "kompromiss/spend", "entry_id": "x"})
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


def _followers(entry, controller):
    return (
        len(controller._subscribers),
        len(entry.update_listeners),
        len(entry._on_state_change or []),
    )


@pytest.mark.parametrize("command", ["kompromiss/subscribe", "kompromiss/overview"])
async def test_a_subscription_follows_the_entry_through_a_reload(
    hass, hass_ws_client, command
):
    entry = await setup(hass)
    client = await hass_ws_client(hass)
    before = hass.data[DOMAIN][entry.entry_id]
    await client.send_json({"id": 1, "type": command, "entry_id": entry.entry_id})
    assert (await receive(client))["success"]
    assert (await receive(client))["event"]["now"]["outdoor"] == -2.0

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller is not before

    hass.states.async_set(OUTDOOR, "-7.0")
    await end_sensor_cooldown(hass)
    assert controller.planning.readings.outdoor == -7.0
    while (await receive(client))["event"]["now"]["outdoor"] != -7.0:
        pass

    hass.config_entries.async_update_entry(
        entry, options={**entry.options, const.TARGET_TEMPERATURE: 21.5}
    )
    await hass.async_block_till_done(wait_background_tasks=True)
    await client.send_json({"id": 2, "type": "ping"})
    updates = []
    while (message := await receive(client))["type"] != "pong":
        updates.append(message["event"])
    assert updates
    assert {update["now"]["outdoor"] for update in updates} == {-7.0}
    assert before._subscribers == []


@pytest.mark.parametrize("command", ["kompromiss/subscribe", "kompromiss/overview"])
@pytest.mark.parametrize("reload", [False, True])
async def test_unsubscribing_stops_the_updates(hass, hass_ws_client, command, reload):
    entry = await setup(hass)
    client = await hass_ws_client(hass)
    before = _followers(entry, hass.data[DOMAIN][entry.entry_id])
    await client.send_json({"id": 1, "type": command, "entry_id": entry.entry_id})
    assert (await receive(client))["success"]
    if reload:
        assert await hass.config_entries.async_reload(entry.entry_id)
        await hass.async_block_till_done(wait_background_tasks=True)
    controller = hass.data[DOMAIN][entry.entry_id]
    subscribers, listeners, _ = _followers(entry, controller)
    assert (subscribers, listeners) == (before[0] + 1, before[1] + 1)

    await client.send_json({"id": 2, "type": "unsubscribe_events", "subscription": 1})
    while (response := await receive(client))["id"] != 2:
        pass
    assert response["success"]
    assert _followers(entry, controller) == before

    assert await hass.config_entries.async_reload(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert _followers(entry, hass.data[DOMAIN][entry.entry_id]) == before
    await client.send_json({"id": 3, "type": "ping"})
    assert (await receive(client))["type"] == "pong"


@pytest.mark.parametrize("command", ["kompromiss/subscribe", "kompromiss/overview"])
async def test_removing_the_entry_lets_go_of_its_subscribers(
    hass, hass_ws_client, command
):
    entry = await setup(hass)
    controller = hass.data[DOMAIN][entry.entry_id]
    client = await hass_ws_client(hass)
    await client.send_json({"id": 1, "type": command, "entry_id": entry.entry_id})
    assert (await receive(client))["success"]

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert controller._subscribers == []

    await client.send_json({"id": 2, "type": "unsubscribe_events", "subscription": 1})
    while (response := await receive(client))["id"] != 2:
        pass
    assert response["success"]
    assert _followers(entry, controller) == (0, 0, 0)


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
    assert len(controller.planning.plan.indoor) == len(prices)


async def test_plan_is_retried_once_home_assistant_has_started(hass):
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
    assert controller.planning.plan.priced is False

    with patch.object(PriceRepository, "async_next_24h", return_value=prices):
        hass.set_state(CoreState.running)
        hass.bus.async_fire(EVENT_HOMEASSISTANT_STARTED)
        await hass.async_block_till_done()

    assert controller.planning.plan.priced is True
    assert len(controller.planning.plan.indoor) == 8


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
    assert steps["plan"]["status"] == "done"

    prices = [ElectricityPriceData("", "", 1.0)] * 32
    with (
        patch.object(PriceRepository, "async_next_24h", return_value=prices),
        patch.object(
            controller.planning.regulator,
            "async_plan",
            side_effect=RuntimeError("Infeasible problem"),
        ),
    ):
        await next_plan(hass)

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
    assert controller.planning.sensors.outdoor == ()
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
    assert snapshot["sensors"] == {"outdoor": [], "indoor": [], "names": {}}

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
        const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: [OUTDOOR],
        const.INDOOR_TEMPERATURE_SENSOR: [INDOOR],
        const.SENSOR_NAMES: {},
    }

    controller = hass.data[DOMAIN][entry.entry_id]
    assert controller.planning.solved_at is not None

    hass.states.async_set(INDOOR, "21.0", {"unit_of_measurement": "°C"})
    await hass.async_block_till_done()
    assert controller.planning.readings.indoor == 21.0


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


@pytest.mark.parametrize(
    ("field", "missing"),
    [
        (const.OUTPUT_ENTITY, "number.missing"),
        (const.OUTPUT_SWITCH, "switch.missing"),
    ],
)
async def test_an_output_that_does_not_exist_is_refused(
    hass, hass_ws_client, field, missing
):
    entry = await setup(hass)
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {field: missing},
        }
    )

    assert (await receive(client))["result"] == {
        "saved": False,
        "field": field,
        "error": "no_such_entity",
    }
    assert entry.options == OPTIONS


async def test_unknown_entries_are_not_found(hass, hass_ws_client):
    await setup(hass)
    client = await hass_ws_client(hass)
    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": "missing"}
    )
    response = await receive(client)
    assert response["error"]["code"] == "not_found"
