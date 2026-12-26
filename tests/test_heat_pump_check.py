import asyncio
import time
from datetime import UTC, datetime, timedelta
from importlib.util import find_spec

import pytest
from homeassistant.util import dt as dt_util

from custom_components.kompromiss import const
from custom_components.kompromiss.api.websocket_api import history
from custom_components.kompromiss.history import BUCKET, Sample
from custom_components.kompromiss.models import (
    PriceProvider,
    PriceSource,
    RecordedPower,
)
from custom_components.kompromiss.regulator.identify import SupplyCurve
from tests.helpers import INDOOR, OUTDOOR, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

SUPPLY = "sensor.supply"
SETPOINT = "sensor.heating_setpoint"
RETURN = "sensor.return_water"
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


def _learning(hass, entry):
    return hass.data[const.DOMAIN][entry.entry_id].planning.regulator.learning()


async def test_without_a_supply_sensor_there_is_nothing_to_check(hass, hass_ws_client):
    entry = await setup(hass)

    result = await snapshot(hass, hass_ws_client, entry)

    assert result["supply"]["entity_id"] is None
    assert result["supply"]["status"] == "no_sensor"
    learning = result["learning"]
    assert learning["fitted"] is False
    assert learning["confidence"] == 0.0
    assert learning["authority"] == pytest.approx(6.0)
    assert learning["supply_curve"]["source"] == "settings"
    assert learning["filter"]["room"] == pytest.approx(20.5)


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


async def test_a_return_sensor_is_chosen_in_settings(hass, hass_ws_client):
    entry = await setup(hass, **{const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    hass.states.async_set(RETURN, "33.0", {"device_class": "temperature"})
    controller.history.record_return(0.0, 30.0)
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.RETURN_TEMPERATURE_SENSOR: RETURN},
        }
    )
    assert (await receive(client))["result"]["saved"]
    await hass.async_block_till_done()
    hass.states.async_set(RETURN, "34.0", {"device_class": "temperature"})
    await hass.async_block_till_done()

    result = await snapshot(hass, hass_ws_client, entry)
    assert result["supply"]["entity_id"] == SUPPLY
    assert result["supply"]["return_entity_id"] == RETURN
    assert result["supply"]["return"] == 34.0
    assert result["supply"]["input"] == "supply"
    assert result["supply"]["measured"] == 38.0
    rows = history(controller, 1.0)["rows"]
    assert rows[-1]["return"] == pytest.approx(34.0, abs=1.0)
    assert all(row["return"] != pytest.approx(30.0) for row in rows)


async def test_heat_pump_that_ignores_kompromiss_is_reported(hass, freezer):
    entry = await setup(hass, **{const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    hass.states.async_set(SUPPLY, "75.0", {"device_class": "temperature"})
    await hass.async_block_till_done()
    assert controller.planning.water.supply_status(time.time()) == "waiting"

    for _ in range(3):
        freezer.tick(timedelta(seconds=const.REPLAN_INTERVAL))
        async_fire_time_changed(hass)
        await hass.async_block_till_done(wait_background_tasks=True)

    assert controller.planning.water.supply_status(time.time()) == "warmer"
    assert controller.planning.water.supply.expected < 75.0
    assert controller.planning.inputs.delivery.trusted is False


async def test_history_has_the_measured_and_expected_supply(hass, freezer):
    freezer.move_to("2027-01-15T08:00:00+00:00")
    entry = await setup(hass, **{const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    freezer.tick(timedelta(minutes=5))
    hass.states.async_set(SUPPLY, "42.0", {"device_class": "temperature"})
    await hass.async_block_till_done()
    freezer.tick(timedelta(minutes=5))

    rows = history(controller, 1)["rows"]

    assert rows[-1]["supply"] == pytest.approx(40.0)
    slope, intercept = controller.planning.water.supply.curve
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

    assert history(controller, 1)["rows"][-1]["setpoint"] == pytest.approx(41.1)


async def change(hass, entry, **options):
    hass.config_entries.async_update_entry(entry, options={**entry.options, **options})
    await hass.async_block_till_done(wait_background_tasks=True)


RECORDED = {
    const.SUPPLY_TEMPERATURE_SENSOR: ("supply", SUPPLY, "38.0"),
    const.RETURN_TEMPERATURE_SENSOR: ("return", RETURN, "33.0"),
    const.HEATING_SETPOINT_SENSOR: ("setpoint", SETPOINT, "50.0"),
    const.POWER_SENSORS: ("power", "sensor.heat_pump_power", "900"),
    const.HOT_WATER_TANK_SENSOR: ("tank", "sensor.hot_water_tank", "48.0"),
    const.ADDON_HEATERS: ("addon", "switch.addon", "on"),
    const.COMPRESSOR_SENSOR: ("compressor", "binary_sensor.compressor", "on"),
}


@pytest.mark.parametrize("new", ["", "sensor.other"])
@pytest.mark.parametrize("option", RECORDED)
async def test_only_the_history_of_a_replaced_sensor_is_forgotten(
    hass, freezer, option, new
):
    entry = await setup(hass, **{key: row[1] for key, row in RECORDED.items()})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    for _, sensor, state in RECORDED.values():
        hass.states.async_set(sensor, state)
    await hass.async_block_till_done()
    freezer.tick(timedelta(minutes=20))
    recorded = {name for name, _, _ in RECORDED.values()}

    def columns():
        rows = controller.history.rows(time.time(), 1)
        return {name for name in recorded if any(row[name] is not None for row in rows)}

    assert columns() == recorded

    await change(hass, entry, **{option: new})

    assert columns() == recorded - {RECORDED[option][0]}
    rows = controller.history.rows(time.time(), 1)
    assert any(any(row["heaters"]) for row in rows) is (option != const.ADDON_HEATERS)


@pytest.mark.parametrize(("source", "kept"), [("setpoint", False), ("measured", True)])
async def test_another_setpoint_sensor_drops_only_a_curve_learned_from_the_old_one(
    hass, source, kept
):
    hass.states.async_set(SETPOINT, "50.0", {"device_class": "temperature"})
    entry = await setup(hass, **SETPOINT_OPTIONS)
    planning = hass.data[const.DOMAIN][entry.entry_id].planning
    house = planning.regulator.house
    learned = SupplyCurve(-0.3, 55.0, source)
    house.fitted_curve = learned
    house.curve_correction = 10.0

    await change(hass, entry, **{const.PREDICTION_HORIZON: 9})
    assert house.fitted_curve == learned

    await change(hass, entry, **{const.HEATING_SETPOINT_SENSOR: "sensor.other"})

    assert (house.fitted_curve == learned) is kept
    assert (house.curve_correction > 9.0) is kept
    base = planning.regulator.base_curve
    assert base.source == (source if kept else "settings")
    assert planning.water.supply.curve == (base.slope, base.intercept)


async def test_plan_is_refreshed_on_a_schedule(hass, freezer):
    entry = await setup(hass)
    controller = hass.data[const.DOMAIN][entry.entry_id]
    first = controller.planning.solved_at

    freezer.tick(timedelta(seconds=const.REPLAN_INTERVAL + 1))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert controller.planning.solved_at > first


FITTED = {
    "water": 0.1,
    "emitter_room": 0.2,
    "room_emitter": 0.5,
    "room_outdoor": 0.06,
}


async def test_what_was_learned_survives_a_restart(hass, hass_storage):
    entry = await setup(hass)
    key = f"{const.DOMAIN}.{entry.entry_id}.learned_model"
    assert hass_storage[key]["data"]["version"] == 3
    assert hass_storage[key]["data"]["parameters"] is None
    assert await hass.config_entries.async_unload(entry.entry_id)

    hass_storage[key]["data"] |= {"parameters": FITTED}
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    assert _learning(hass, entry)["fitted"] is True
    assert _learning(hass, entry)["parameters"] == FITTED

    assert await hass.config_entries.async_remove(entry.entry_id)
    assert key not in hass_storage


async def test_what_was_learned_can_be_cleared(hass, hass_ws_client, hass_storage):
    entry = await setup(hass)
    key = f"{const.DOMAIN}.{entry.entry_id}.learned_model"
    assert await hass.config_entries.async_unload(entry.entry_id)
    hass_storage[key]["data"] |= {"parameters": FITTED}
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/clear_learned", "entry_id": entry.entry_id}
    )
    assert (await receive(client))["success"]

    assert _learning(hass, entry)["fitted"] is False
    assert hass_storage[key]["data"]["parameters"] is None


async def setup_floor(hass, hass_storage):
    hass.states.async_set(OUTDOOR, "-2.0", {"device_class": "temperature"})
    hass.states.async_set(INDOOR, "20.5", {"device_class": "temperature"})
    entry = mock_entry(**OPTIONS)
    entry.add_to_hass(hass)
    hass_storage[f"{const.DOMAIN}.{entry.entry_id}.learned_model"] = {
        "version": 1,
        "minor_version": 1,
        "key": f"{const.DOMAIN}.{entry.entry_id}.learned_model",
        "data": {"version": 3, "heating": "floor"},
    }
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    assert _learning(hass, entry)["heating"] == "floor"
    return entry


async def test_floor_heating_plans_the_floor_temperature(
    hass, hass_ws_client, hass_storage
):
    entry = await setup_floor(hass, hass_storage)

    result = await snapshot(hass, hass_ws_client, entry)

    assert len(result["plan"]) == 8
    assert all(row["emitter"] > row["indoor"] for row in result["plan"])


async def test_floor_heating_keeps_the_floor_estimate_in_history(hass, hass_storage):
    entry = await setup_floor(hass, hass_storage)
    controller = hass.data[const.DOMAIN][entry.entry_id]

    row = history(controller, 1)["rows"][-1]

    assert row["emitter"] == pytest.approx(
        controller.planning.regulator.learning()["filter"]["emitter"]
    )
    assert row["emitter"] > row["indoor"]
    assert row["disturbance"] < 0
    assert row["supply_status"] == ["no_sensor"]
    assert row["reported_status"] == ["no_sensor"]


PHASE_A = "sensor.heat_pump_phase_a_power"
PHASE_B = "sensor.heat_pump_phase_b_power"
TANK = "sensor.hot_water_tank"


async def test_power_sensors_are_chosen_in_settings(hass, hass_ws_client):
    entry = await setup(hass)
    controller = hass.data[const.DOMAIN][entry.entry_id]
    hass.states.async_set(
        PHASE_A, "400", {"device_class": "power", "unit_of_measurement": "W"}
    )
    hass.states.async_set(PHASE_B, "0.35", {"unit_of_measurement": "kW"})
    client = await hass_ws_client(hass)

    await client.send_json({"id": 1, "type": "kompromiss/power_sensors"})
    listed = (await receive(client))["result"]
    assert [sensor["entity_id"] for sensor in listed] == [PHASE_A, PHASE_B]

    await client.send_json(
        {
            "id": 2,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.POWER_SENSORS: f"{PHASE_A},{SUPPLY}"},
        }
    )
    assert (await receive(client))["result"] == {
        "saved": False,
        "field": const.POWER_SENSORS,
        "error": "not_a_power_sensor",
    }

    await client.send_json(
        {
            "id": 3,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.POWER_SENSORS: f" {PHASE_A}, {PHASE_B}"},
        }
    )
    saved = (await receive(client))["result"]
    assert saved["settings"][const.POWER_SENSORS] == f"{PHASE_A},{PHASE_B}"
    await hass.async_block_till_done()

    result = await snapshot(hass, hass_ws_client, entry)
    assert result["power"] == {
        "entity_ids": [PHASE_A, PHASE_B],
        "watts": 750.0,
        "scales": {PHASE_A: 1.0, PHASE_B: 1000.0},
    }
    assert result["learning"]["electricity"]["source"] == "assumed"
    hass.states.async_set(
        PHASE_A, "1000", {"device_class": "power", "unit_of_measurement": "W"}
    )
    await hass.async_block_till_done()
    row = history(controller, 1.0)["rows"][-1]
    assert row["power"] is not None
    assert row["power_expected"] is None


class _Recorder:
    def __init__(self, quarters):
        self.quarters = quarters
        self.asked = []

    async def async_quarter_power(self, entity_ids, start, end):
        self.asked.append((entity_ids, end - start))
        return RecordedPower(energy=dict(self.quarters))


async def test_the_first_recorded_power_is_learned_from_at_once(hass, monkeypatch):
    entry = await setup(hass, **{const.POWER_SENSORS: PHASE_A})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    refits = []

    async def refit(_hass):
        refits.append(dict(controller.recorded_power.energy))

    recorder = _Recorder({0: 0.5})
    monkeypatch.setattr(controller, "_power_recorder", recorder)
    monkeypatch.setattr(controller.learning, "async_refit_electricity", refit)
    controller.recorded_power = RecordedPower()

    await controller._async_read_recorded_power()
    await controller._async_read_recorded_power()

    assert refits == [{0: 0.5}]
    assert recorder.asked == [([PHASE_A], 7 * 24 * 3600 + 900)] * 2


class _HeldRecorder:
    def __init__(self, **quarters):
        self.quarters = quarters
        self.free = {name: asyncio.Event() for name in quarters}
        self.asked = []

    async def async_quarter_power(self, entity_ids, start, end):
        (entity_id,) = entity_ids
        name = entity_id.removeprefix("sensor.")
        self.asked.append(name)
        await self.free[name].wait()
        return RecordedPower(energy={0: self.quarters[name]})


async def test_a_replaced_meter_takes_its_recorded_power_with_it(hass, monkeypatch):
    entry = await setup(hass, **{const.POWER_SENSORS: "sensor.old"})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    recorder = _HeldRecorder(old=0.5, new=2.0)
    monkeypatch.setattr(controller, "_power_recorder", recorder)
    recorder.free["old"].set()
    await controller._async_read_recorded_power()
    assert controller.recorded_power.energy == {0: 0.5}

    hass.config_entries.async_update_entry(
        entry, options={**entry.options, const.POWER_SENSORS: "sensor.new"}
    )
    await hass.async_block_till_done()

    assert controller.recorded_power.energy == {}
    assert controller.history.meter.recorded == {}
    assert controller.history.meter.meters == ("sensor.new",)
    assert recorder.asked == ["old", "new"]

    recorder.free["new"].set()
    await hass.async_block_till_done(wait_background_tasks=True)

    assert controller.recorded_power.energy == {0: 2.0}


async def test_recorded_power_read_from_a_meter_replaced_meanwhile_is_dropped(
    hass, monkeypatch
):
    entry = await setup(hass, **{const.POWER_SENSORS: "sensor.old"})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    recorder = _HeldRecorder(old=0.5, new=2.0)
    monkeypatch.setattr(controller, "_power_recorder", recorder)
    recorder.free["new"].set()
    reading = hass.async_create_task(controller._async_read_recorded_power())
    await asyncio.sleep(0)
    assert recorder.asked == ["old"]

    hass.config_entries.async_update_entry(
        entry, options={**entry.options, const.POWER_SENSORS: "sensor.new"}
    )
    async with asyncio.timeout(10):
        while controller.recorded_power.energy != {0: 2.0}:
            await asyncio.sleep(0)
    recorder.free["old"].set()
    await reading

    assert controller.recorded_power.energy == {0: 2.0}
    assert controller.history.meter.meters == ("sensor.new",)


class _Saving:
    def __init__(self):
        self.written = []

    async def async_write(self, currency, hours, *, backfill_from, refresh_from, until):
        self.written.append((currency, hours, backfill_from, refresh_from, until))


async def test_the_price_timing_saving_covers_a_month_in_the_currency_of_the_prices(
    hass, freezer, monkeypatch
):
    zone = dt_util.get_default_time_zone()

    def local(month, day, hour=0):
        year = 2026 if month == 12 else 2027
        return round(datetime(year, month, day, hour, tzinfo=zone).timestamp())

    now = local(1, 15, 12)
    freezer.move_to(datetime.fromtimestamp(now, UTC))
    entry = await setup(hass, **{const.POWER_SENSORS: PHASE_A})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    quarters = range(local(12, 10), now, BUCKET)
    for start in quarters:
        controller.history.record(
            start,
            Sample(
                indoor=21.0,
                outdoor=-2.0,
                told=-2.0,
                heat=None,
                price=1.0 if start // 3600 % 2 else 3.0,
                paused=False,
            ),
        )
    saving = _Saving()
    monkeypatch.setattr(controller, "_saving", saving)
    monkeypatch.setattr(
        controller, "_power_recorder", _Recorder(dict.fromkeys(quarters, 0.25))
    )
    monkeypatch.setattr(
        controller.planning.prices,
        "source",
        lambda: PriceSource("sensor.price", PriceProvider.SENSOR, "Price", "SEK"),
    )

    await controller._async_read_recorded_power()

    ((currency, hours, backfill_from, refresh_from, until),) = saving.written
    assert currency == "SEK"
    assert backfill_from == local(12, 17)
    assert refresh_from == local(1, 9)
    assert until == now
    assert set(range(local(12, 17), now, 3600)) <= set(hours)
    first = local(1, 10)
    dear, cheap = (first, first + 3600)[:: -1 if first // 3600 % 2 else 1]
    assert hours[cheap] == pytest.approx(1.0)
    assert hours[dear] == pytest.approx(-1.0)


async def test_the_first_settings_ever_saved_read_the_recorded_power_at_once(
    hass, monkeypatch
):
    entry = mock_entry()
    entry.add_to_hass(hass)
    hass.states.async_set(OUTDOOR, "-2.0", {"device_class": "temperature"})
    hass.states.async_set(INDOOR, "20.5", {"device_class": "temperature"})
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    controller = hass.data[const.DOMAIN][entry.entry_id]
    monkeypatch.setattr(controller, "_power_recorder", _Recorder({0: 0.5}))

    await change(hass, entry, **{const.POWER_SENSORS: PHASE_A})

    assert controller.recorded_power.energy == {0: 0.5}
    assert controller.history.meter.meters == (PHASE_A,)


async def test_a_restart_with_the_same_sensors_forgets_nothing(hass, freezer):
    options = SETPOINT_OPTIONS | {
        const.POWER_SENSORS: PHASE_A,
        const.HOT_WATER_TANK_SENSOR: TANK,
    }
    hass.states.async_set(SETPOINT, "40.0", {"device_class": "temperature"})
    hass.states.async_set(TANK, "48.0", {"device_class": "temperature"})
    hass.states.async_set(PHASE_A, "900", {"unit_of_measurement": "W"})
    entry = await setup(hass, **options)
    freezer.tick(timedelta(minutes=20))
    history(hass.data[const.DOMAIN][entry.entry_id], 1.0)
    assert await hass.config_entries.async_unload(entry.entry_id)
    for sensor in (SUPPLY, SETPOINT, TANK, PHASE_A):
        hass.states.async_set(sensor, "unavailable")

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    rows = history(hass.data[const.DOMAIN][entry.entry_id], 1.0)["rows"]
    kept = {
        name: [row[name] for row in rows if row[name] is not None]
        for name in ("supply", "setpoint", "tank", "power")
    }
    assert {name: values[0] for name, values in kept.items()} == {
        "supply": pytest.approx(38.0),
        "setpoint": pytest.approx(40.0),
        "tank": pytest.approx(48.0),
        "power": pytest.approx(900.0),
    }


async def test_the_hot_water_tank_is_chosen_in_settings(hass, hass_ws_client):
    entry = await setup(hass)
    hass.states.async_set(TANK, "48.0", {"device_class": "temperature"})
    client = await hass_ws_client(hass)

    await client.send_json(
        {
            "id": 1,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.HOT_WATER_TANK_SENSOR: TANK},
        }
    )
    assert (await receive(client))["result"]["saved"]
    await hass.async_block_till_done()
    hass.states.async_set(TANK, "50.0", {"device_class": "temperature"})
    await hass.async_block_till_done()

    result = await snapshot(hass, hass_ws_client, entry)
    assert result["tank"] == {"entity_id": TANK, "temperature": 50.0, "heating": True}


async def test_a_restart_keeps_the_water_history(hass, freezer):
    entry = await setup(hass, **{const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY})
    controller = hass.data[const.DOMAIN][entry.entry_id]
    freezer.tick(timedelta(minutes=20))
    hass.states.async_set(SUPPLY, "39.0", {"device_class": "temperature"})
    await hass.async_block_till_done()
    assert any(row["supply"] is not None for row in history(controller, 1.0)["rows"])
    assert await hass.config_entries.async_unload(entry.entry_id)

    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    controller = hass.data[const.DOMAIN][entry.entry_id]
    supplies = [row["supply"] for row in history(controller, 1.0)["rows"]]
    assert supplies[0] is None
    assert any(supply == pytest.approx(38.0, abs=1.0) for supply in supplies[:-1])
