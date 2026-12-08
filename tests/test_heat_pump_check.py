"""The supply water sensor, the learned model correction and floor heating in HA."""

import asyncio
import time
from datetime import timedelta
from importlib.util import find_spec

import pytest

from custom_components.kompromiss import const
from custom_components.kompromiss.websocket_api import history
from tests.helpers import INDOOR, OUTDOOR, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

SUPPLY = "sensor.supply"
SETPOINT = "sensor.heating_setpoint"
OPTIONS = {const.PREDICTION_HORIZON: 8}


async def receive(client):
    async with asyncio.timeout(30):
        return await client.receive_json()


async def setup(hass, **options):
    hass.states.async_set(OUTDOOR, "-2.0", {"device_class": "temperature"})
    hass.states.async_set(INDOOR, "20.5", {"device_class": "temperature"})
    hass.states.async_set(SUPPLY, "38.0", {"device_class": "temperature"})
    hass.states.async_set("sensor.humidity", "45", {"unit_of_measurement": "%"})
    entry = mock_entry(**(OPTIONS | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


async def snapshot(hass, hass_ws_client, entry):
    client = await hass_ws_client(hass)
    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]
    return (await receive(client))["event"]


def _unexplained_heat(hass, entry):
    return hass.data[const.DOMAIN][entry.entry_id].planning.state.unexplained_heat


async def test_without_a_supply_sensor_there_is_nothing_to_check(hass, hass_ws_client):
    entry = await setup(hass)

    result = await snapshot(hass, hass_ws_client, entry)

    assert result["supply"]["entity_id"] is None
    assert result["supply"]["status"] == "no_sensor"
    # The first plan has nothing to learn from yet.
    assert result["model"] == {
        "unexplained_heat": 0.0,
        "residual": None,
        "learning": None,
    }


async def test_supply_sensor_is_chosen_in_settings(hass, hass_ws_client):
    entry = await setup(hass)
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.SUPPLY_TEMPERATURE_SENSOR: "sensor.humidity"},
        }
    )
    assert (await receive(client))["result"] == {
        "saved": False,
        "field": const.SUPPLY_TEMPERATURE_SENSOR,
        "error": "not_a_sensor",
    }

    await client.send_json(
        {
            "id": 2,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY},
        }
    )
    assert (await receive(client))["result"]["saved"]
    await hass.async_block_till_done()

    result = await snapshot(hass, hass_ws_client, entry)
    assert result["supply"]["entity_id"] == SUPPLY
    assert result["supply"]["status"] == "waiting"
    assert result["supply"]["measured"] == 38.0


async def test_heat_pump_that_ignores_kompromiss_is_reported(hass, freezer):
    """Far hotter supply water than any heat curve value, for over half an hour."""
    entry = await setup(hass, **{const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    hass.states.async_set(SUPPLY, "75.0", {"device_class": "temperature"})
    await hass.async_block_till_done()
    assert controller.planning.supply_status() == "waiting"

    # Moving the clock this far would expire a websocket login, so read the
    # controller the snapshot is built from.
    for _ in range(3):
        freezer.tick(timedelta(seconds=const.REPLAN_INTERVAL))
        async_fire_time_changed(hass)
        await hass.async_block_till_done(wait_background_tasks=True)

    assert controller.planning.supply_status() == "warmer"
    assert controller.planning.supply.expected < 75.0
    # Nothing is learned while the heat pump follows neither input.
    assert controller.planning.state.unexplained_heat == 0.0


async def test_history_has_the_measured_and_expected_supply(hass, freezer):
    # On a quarter hour, so the whole test falls in one history bucket.
    freezer.move_to("2027-01-15T08:00:00+00:00")
    entry = await setup(hass, **{const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    freezer.tick(timedelta(minutes=5))
    hass.states.async_set(SUPPLY, "42.0", {"device_class": "temperature"})
    await hass.async_block_till_done()
    freezer.tick(timedelta(minutes=5))

    rows = history(controller, 1)["rows"]

    # 38 °C for five minutes, then 42 °C for five.
    assert rows[-1]["supply"] == pytest.approx(40.0)
    slope, intercept = controller.planning.supply.curve
    for row in rows:
        if row["told"] is None:
            assert row["supply_expected"] is None
        else:
            assert row["supply_expected"] == pytest.approx(
                intercept + slope * row["told"]
            )


SETPOINT_OPTIONS = {
    const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY,
    const.HEATING_SETPOINT_SENSOR: SETPOINT,
}


async def test_the_panel_shows_the_heating_setpoint(hass, hass_ws_client):
    hass.states.async_set(SETPOINT, "39.6", {"device_class": "temperature"})
    entry = await setup(hass, **SETPOINT_OPTIONS)

    result = await snapshot(hass, hass_ws_client, entry)

    assert result["supply"]["setpoint_entity_id"] == SETPOINT
    assert result["supply"]["setpoint"] == 39.6
    # The supply is judged against what the heat pump aims for.
    assert result["supply"]["expected"] == pytest.approx(39.6)


async def test_history_keeps_the_heating_setpoint(hass, freezer):
    freezer.move_to("2027-01-15T08:00:00+00:00")
    hass.states.async_set(SETPOINT, "39.6", {"device_class": "temperature"})
    entry = await setup(hass, **SETPOINT_OPTIONS)
    controller = hass.data[const.DOMAIN][entry.entry_id]
    freezer.tick(timedelta(minutes=5))
    hass.states.async_set(SETPOINT, "42.6", {"device_class": "temperature"})
    await hass.async_block_till_done()
    freezer.tick(timedelta(minutes=5))

    # 39.6 °C for five minutes, then 42.6 °C for five.
    assert history(controller, 1)["rows"][-1]["setpoint"] == pytest.approx(41.1)


async def test_plan_is_refreshed_on_a_schedule(hass, freezer):
    entry = await setup(hass)
    controller = hass.data[const.DOMAIN][entry.entry_id]
    first = controller.planning.solved_at

    freezer.tick(timedelta(seconds=const.REPLAN_INTERVAL + 1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert controller.planning.solved_at > first


async def test_learned_heat_survives_a_restart(hass, hass_storage):
    entry = await setup(hass)
    key = f"{const.DOMAIN}.{entry.entry_id}.learned_heat"
    assert hass_storage[key]["data"]["disturbance"] == 0.0
    assert await hass.config_entries.async_unload(entry.entry_id)

    hass_storage[key]["data"]["disturbance"] = 450.0
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert _unexplained_heat(hass, entry) == 450.0

    assert await hass.config_entries.async_remove(entry.entry_id)
    assert key not in hass_storage


async def test_learned_heat_can_be_cleared(hass, hass_ws_client, hass_storage):
    entry = await setup(hass)
    key = f"{const.DOMAIN}.{entry.entry_id}.learned_heat"
    assert await hass.config_entries.async_unload(entry.entry_id)
    hass_storage[key]["data"]["disturbance"] = 450.0
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/clear_learned_heat", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]

    assert _unexplained_heat(hass, entry) == 0.0
    assert hass_storage[key]["data"]["disturbance"] == 0.0


async def test_floor_heating_plans_the_slab_temperature(hass, hass_ws_client):
    entry = await setup(hass, **{const.FLOOR_HEATING: True})

    result = await snapshot(hass, hass_ws_client, entry)

    assert len(result["plan"]) == 8
    # The slab is warmer than the room: it is what heats it.
    assert all(row["floor"] > row["indoor"] for row in result["plan"])


async def test_floor_heating_keeps_the_slab_estimate_in_history(hass):
    entry = await setup(hass, **{const.FLOOR_HEATING: True})
    controller = hass.data[const.DOMAIN][entry.entry_id]

    row = history(controller, 1)["rows"][-1]

    assert row["floor"] == pytest.approx(
        controller.planning.state.projected_floor_temperature[0]["temperature"]
    )
    assert row["floor"] > row["indoor"]
    assert row["supply_status"] == ["no_sensor"]
    assert row["reported_status"] == ["no_sensor"]


async def test_history_shows_why_an_hour_was_not_learned(hass, freezer):
    """Hot water all hour: the hour is skipped, and the history says so."""
    freezer.move_to("2027-01-15T08:00:00+00:00")
    entry = await setup(hass, **{const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    hass.states.async_set(SUPPLY, "75.0", {"device_class": "temperature"})
    await hass.async_block_till_done()

    for _ in range(5):
        freezer.tick(timedelta(seconds=const.REPLAN_INTERVAL))
        async_fire_time_changed(hass)
        await hass.async_block_till_done(wait_background_tasks=True)

    assert controller.planning.state.model_learning is False
    rows = history(controller, 2)["rows"]
    updated = [row for row in rows if row["residual"] is not None]
    assert len(updated) == 1
    assert updated[0]["unexplained_heat"] == 0.0
    # The hour from 08:00 to 09:00 was skipped; the update is noted in the
    # quarter it ended in, which no closed hour has touched yet.
    assert [row["learned"] for row in rows[-5:]] == [False] * 4 + [None]
    assert updated[0] is rows[-1]
    assert rows[-2]["supply_status"] == ["warmer"]

    (hour,) = controller.history.learning(time.time(), 2)
    assert hour["learned"] is False
    assert hour["supply_status"] == ["waiting", "warmer"]
