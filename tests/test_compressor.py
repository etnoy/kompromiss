import asyncio
import math
import time

import numpy as np
import pytest
import voluptuous as vol

from custom_components.kompromiss import const
from custom_components.kompromiss.api.settings import validate_settings
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.models import Delivery, PlanInputs
from custom_components.kompromiss.regulator.efficiency import fit_electricity
from custom_components.kompromiss.regulator.house import (
    HouseModel,
    HouseParameters,
    prior,
)
from custom_components.kompromiss.regulator.identify import (
    Inputs,
    SupplyCurve,
    fit_supply_curve,
    identify,
    run_filter,
    series,
)
from custom_components.kompromiss.regulator.kalman import Heating, HouseFilter
from custom_components.kompromiss.regulator.mpc import MPCRegulator
from custom_components.kompromiss.repositories.entities import EntityRepository
from custom_components.kompromiss.services.planning import PlanningService
from custom_components.kompromiss.services.sensors import Sensors
from tests.helpers import INDOOR, OUTDOOR, FakeSources, mock_entry
from tests.simulated_house import HeatPump, SimulatedHouse, run, stepped
from tests.test_addon import Stored
from tests.test_planning_service import FakeEntities

SETTINGS = SupplyCurve(-0.7, 35.0, "settings")
FLOOR = HouseParameters(
    water=0.06, emitter_room=0.15, room_emitter=0.45, room_outdoor=0.06
)


def _history(parameters, *, every=8.0, lasts=1.5, days=4.0):
    pump = HeatPump(slope=-0.7, intercept=35.0, stop_every=every, stop_for=lasts)
    house = SimulatedHouse(parameters, pump=pump, outdoor_mean=-2.0, sun=0.05)
    house.settle(house.outdoor(), 72)
    return run(house, stepped(4.0, 6.0), int(days * 96))


@pytest.fixture(scope="module")
def blocked():
    return _history(FLOOR)


@pytest.fixture(scope="module")
def blocked_fit(blocked):
    return identify(blocked, SETTINGS, budget=200)


def test_the_fit_learns_that_a_stopped_compressor_gives_no_heat(blocked_fit):
    compressor = blocked_fit["compressor"]

    assert compressor["used"]
    assert compressor["hours"] == pytest.approx(18.0, abs=1.0)
    assert compressor["weight"] > 0.5
    assert compressor["evidence"] >= 2.0
    assert compressor["six_hours"] < compressor["six_hours_without"] / 2
    assert compressor["scale"] == 1.0
    assert 0.7 < compressor["share"] < 0.9


def test_the_fit_forecasts_better_with_the_compressor_than_without(blocked):
    plain = [
        {key: value for key, value in row.items() if key != "compressor"}
        for row in blocked
    ]
    with_compressor = identify(blocked, SETTINGS, budget=200)
    without = identify(plain, SETTINGS, budget=200)

    assert without["compressor"]["reason"] == "hours"
    assert (
        with_compressor["skill"][-1]["mean_abs"] < without["skill"][-1]["mean_abs"] / 2
    )


def test_a_compressor_reading_the_heat_does_not_follow_is_not_used():
    rows = _history(prior("radiators"), every=None)
    rng = np.random.default_rng(4)
    for row in rows:
        row["compressor"] = float(rng.uniform(0.2, 1.0))

    result = identify(rows, SETTINGS, budget=200)

    assert not result["compressor"]["used"]
    assert result["compressor"]["weight"] == 0.0
    assert result["compressor"]["reason"] == "no_better"


def test_a_few_stopped_hours_are_not_enough_to_learn_from():
    rows = _history(FLOOR, every=24.0, lasts=0.5)

    result = identify(rows, SETTINGS, budget=60)

    assert result["compressor"]["hours"] < 3.0
    assert result["compressor"]["reason"] == "hours"
    assert not result["compressor"]["used"]


def test_speeds_are_shares_of_the_fastest_and_on_off_stays_as_it_is():
    rows = [
        {"indoor": 21.0, "outdoor": 0.0, "told": 0.0, "compressor": value}
        for value in (0.0, 30.0, 90.0, None)
    ]
    on_off = [row | {"compressor": share} for row, share in zip(rows, (0, 1, 0.5, 1))]

    assert series(rows, SETTINGS).compressor[:3].tolist() == pytest.approx(
        [0.0, 1 / 3, 1.0]
    )
    assert math.isnan(series(rows, SETTINGS).compressor[3])
    assert series(on_off, SETTINGS).compressor.tolist() == [0.0, 1.0, 0.5, 1.0]


def test_stopped_quarters_do_not_tilt_the_supply_curve():
    rows = []
    for index in range(96):
        told = -4.0 + 8.0 * (index // 3 % 16) / 15
        stopped = index % 5 < 3
        supply = SETTINGS(told) - (6.0 if stopped else 0.0)
        rows.append(
            {
                "told": told,
                "indoor": 21.0,
                "supply": supply,
                "compressor": 0 if stopped else 1,
            }
        )
    plain = [row | {"compressor": None} for row in rows]

    curve = fit_supply_curve(rows, SETTINGS)
    tilted = fit_supply_curve(plain, SETTINGS)

    assert curve.source == "measured"
    assert curve.intercept == pytest.approx(35.0, abs=0.01)
    assert tilted.intercept < 30.0


def test_the_fit_filters_the_compressor_the_way_the_live_filter_does(blocked):
    model = HouseModel(FLOOR)
    data = series(blocked[:192], SETTINGS)
    weight = 0.8

    filtered = run_filter(model, data, known=Inputs(compressor_weight=weight))

    live = HouseFilter()
    expected = np.full((data.length, 3), np.nan)
    for index in range(data.length):
        if not live.started:
            live.start(model, data.indoor[index], data.supply[index])
        else:
            previous = index - 1
            live.predict(
                model,
                0.25,
                Heating(
                    data.supply[previous],
                    data.outdoor[previous],
                    trusted=bool(data.trusted[previous]),
                    hot_water=float(data.hot_water[previous]),
                    running=1 - weight * (1 - data.compressor[previous]),
                ),
            )
            live.update(data.indoor[index])
        expected[index] = live.mean
    np.testing.assert_allclose(filtered.states, expected, rtol=1e-9, atol=1e-9)
    assert data.compressor.min() == 0.0


WATER = 2.0


def _curve(told):
    return 35.0 - 0.7 * told


def test_the_electricity_fit_leaves_quarters_with_the_compressor_stopped_out():
    rows = []
    for index in range(300):
        told = -4.0 + 8.0 * ((index * 7) % 300) / 300
        supply = _curve(told)
        emitter = supply - 1 - (index % 5)
        stopped = index % 4 == 0
        heat = WATER * max(supply - emitter, 0.0)
        rows.append(
            {
                "power": 40.0
                + (0.0 if stopped else 150.0 * (supply / 35.0) * heat)
                + 3.0 * math.sin(index * 1.7),
                "supply": supply,
                "emitter": emitter,
                "outdoor": told,
                "told": told,
                "hot_water": 0.0,
                "compressor": 0.0 if stopped else 1.0,
            }
        )

    electricity = fit_electricity(rows, WATER, _curve)
    blind = fit_electricity([row | {"compressor": None} for row in rows], WATER, _curve)

    assert electricity.watts == pytest.approx(150.0, rel=0.02)
    assert electricity.base == pytest.approx(40.0, abs=2.0)
    assert electricity.count == 225
    assert electricity.residual < blind.residual / 5


def _fit(weight, *, used=True, chosen="refined", share=0.6, scale=90.0):
    return {
        "status": "ok",
        "heating": "radiators",
        "chosen": chosen,
        "confidence": "medium",
        "parameters": prior("radiators").as_dict(),
        "skill": [{"lead": 6, "count": 10, "mean_abs": 0.1}],
        "prior_skill": [{"lead": 6, "count": 10, "mean_abs": 0.2}],
        "compressor": {
            "hours": 10.0,
            "weight": weight,
            "used": used,
            "share": share,
            "scale": scale,
        },
    }


def test_the_regulator_uses_the_fitted_weight_while_the_sensor_stays():
    regulator = MPCRegulator()
    regulator.house.compressor.use("sensor.compressor_frequency")

    regulator.house.apply_fit(_fit(0.8))

    assert regulator.house.compressor.weight == 0.8
    assert regulator.house.compressor.share_of(45.0) == pytest.approx(0.5)
    assert regulator.learning()["compressor"] == {
        "weight": 0.8,
        "share": 0.6,
        "planned": pytest.approx(1 - 0.8 * 0.4),
    }
    restored = MPCRegulator()
    restored.house.restore(regulator.house.saved())
    assert restored.house.compressor.weight == 0.8
    assert restored.house.compressor.share_of(45.0) == pytest.approx(0.5)

    regulator.house.apply_fit(_fit(0.8, used=False))
    assert regulator.house.compressor.weight == 0.0

    regulator.house.apply_fit(_fit(0.7, chosen="prior"))
    assert regulator.house.compressor.weight == 0.7

    regulator.house.compressor.use("binary_sensor.compressor")
    assert regulator.house.compressor.weight == 0.0
    assert regulator.house.compressor.share_of(45.0) == 1.0


def test_the_plan_expects_only_the_heat_the_compressor_has_time_for():
    regulator = MPCRegulator()
    regulator.house.compressor.use("binary_sensor.compressor")
    regulator.house.apply_fit(_fit(1.0, share=0.5))

    expected = regulator.house.forecast_model().parameters

    assert expected.water == pytest.approx(0.5 * prior("radiators").water)
    assert regulator.house.model().parameters == prior("radiators")


def test_without_a_sensor_no_weight_is_used():
    regulator = MPCRegulator()
    regulator.house.compressor.use(None)

    regulator.house.apply_fit(_fit(0.8))

    assert regulator.house.compressor.weight == 0.0
    assert regulator.learning()["compressor"]["planned"] == 1.0


def _observe(regulator, now, **delivery):
    inputs = PlanInputs(outdoor=0.0, indoor=21.0, delivery=Delivery(**delivery))
    regulator.house.observe(now, inputs, regulator.settings)


def _filtered_emitter(regulator, compressor):
    regulator.house.filter = HouseFilter()
    regulator.house.filtered_at = None
    _observe(regulator, 0.0)
    _observe(regulator, 900.0, compressor=compressor)
    return regulator.house.filter.emitter


def test_the_live_filter_gives_no_heat_while_the_compressor_is_stopped():
    regulator = MPCRegulator(clock=lambda: 0.0)
    regulator.house.compressor.use("binary_sensor.compressor")
    regulator.house.apply_fit(_fit(1.0, scale=1.0))

    running = _filtered_emitter(regulator, 1.0)
    unknown = _filtered_emitter(regulator, None)
    stopped = _filtered_emitter(regulator, 0.0)

    assert running == pytest.approx(unknown)
    assert stopped < running - 0.5


def test_the_curve_is_not_corrected_while_the_compressor_is_stopped():
    regulator = MPCRegulator(clock=lambda: 0.0)
    regulator.house.compressor.use("binary_sensor.compressor")
    _observe(regulator, 0.0)
    _observe(regulator, 3600.0, supply=20.0, compressor=0.0)

    assert regulator.learning()["curve_correction"] == 0.0

    _observe(regulator, 7200.0, supply=20.0, compressor=1.0)

    assert regulator.learning()["curve_correction"] < 0.0


def test_the_planning_service_reads_and_averages_the_compressor():
    entities = FakeEntities(compressor=0.0)
    clock = {"now": 0.0}
    planning = PlanningService(
        FakeSources(entities, learned_model=Stored()),
        Sensors(outdoor=(OUTDOOR,), indoor=(INDOOR,)),
        clock=lambda: clock["now"],
    )

    assert planning.instruments.compressor() is None
    planning.apply_options({const.COMPRESSOR_SENSOR: "sensor.compressor"})

    assert planning.sensors.compressor == "sensor.compressor"
    assert planning.update_compressor() == 0.0
    clock["now"] = 600.0
    entities.values["sensor.compressor"] = 1.0
    planning.update_compressor()
    clock["now"] = 900.0
    planning.update_compressor()
    assert planning.instruments.compressor()["reading"] == 1.0
    assert planning.water.compressor.take_mean(900.0) == pytest.approx(300 / 900)


def test_the_compressor_sensor_is_an_on_off_entity_or_a_sensor():
    for chosen in ("binary_sensor.compressor", "sensor.compressor_hz", ""):
        options = validate_settings({const.COMPRESSOR_SENSOR: chosen}, {})
        assert options[const.COMPRESSOR_SENSOR] == chosen
    with pytest.raises(vol.Invalid):
        validate_settings({const.COMPRESSOR_SENSOR: "number.compressor"}, {})


@pytest.mark.parametrize(
    ("entity_id", "state", "attributes", "expected"),
    [
        ("binary_sensor.compressor", "on", {}, 1.0),
        ("switch.compressor", "off", {}, 0.0),
        ("binary_sensor.compressor", "unavailable", {}, None),
        ("sensor.compressor", "45", {"unit_of_measurement": "%"}, 0.45),
        ("sensor.compressor", "52.5", {"unit_of_measurement": "Hz"}, 52.5),
        ("sensor.compressor", "3200", {"unit_of_measurement": "rpm"}, 3200.0),
        ("sensor.compressor", "unknown", {"unit_of_measurement": "Hz"}, None),
    ],
)
async def test_compressor_readings(hass, entity_id, state, attributes, expected):
    hass.states.async_set(entity_id, state, attributes)

    assert EntityRepository(hass).compressor_reading(entity_id) == expected


async def test_only_on_off_entities_and_speeds_are_compressor_sensors(hass):
    hass.states.async_set("binary_sensor.compressor", "on")
    hass.states.async_set(
        "sensor.compressor_frequency", "40", {"device_class": "frequency"}
    )
    hass.states.async_set("sensor.compressor_speed", "40", {"unit_of_measurement": "%"})
    hass.states.async_set(
        "sensor.humidity",
        "40",
        {"unit_of_measurement": "%", "device_class": "humidity"},
    )
    hass.states.async_set("sensor.indoor", "21", {"unit_of_measurement": "°C"})

    listed = {found.entity_id for found in EntityRepository(hass).compressor_sensors()}

    assert listed == {
        "binary_sensor.compressor",
        "sensor.compressor_frequency",
        "sensor.compressor_speed",
    }


async def _receive(client):
    async with asyncio.timeout(30):
        return await client.receive_json()


async def test_the_compressor_is_listened_to_and_kept_in_the_history(
    hass, hass_ws_client
):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set(
        "sensor.compressor_frequency", "0", {"unit_of_measurement": "Hz"}
    )
    entry = mock_entry(**{const.PREDICTION_HORIZON: 8})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    client = await hass_ws_client(hass)

    await client.send_json({"id": 1, "type": "kompromiss/compressor_sensors"})
    listed = {item["entity_id"] for item in (await _receive(client))["result"]}
    assert "sensor.compressor_frequency" in listed
    assert OUTDOOR not in listed

    await client.send_json(
        {
            "id": 2,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.COMPRESSOR_SENSOR: OUTDOOR},
        }
    )
    assert (await _receive(client))["result"]["error"] == "not_a_compressor_sensor"

    await client.send_json(
        {
            "id": 3,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.COMPRESSOR_SENSOR: "sensor.compressor_frequency"},
        }
    )
    assert (await _receive(client))["result"]["saved"]
    await hass.async_block_till_done(wait_background_tasks=True)

    controller = hass.data[DOMAIN][entry.entry_id]
    hass.states.async_set(
        "sensor.compressor_frequency", "60", {"unit_of_measurement": "Hz"}
    )
    await hass.async_block_till_done(wait_background_tasks=True)
    assert controller.planning.instruments.compressor_reading == 60.0

    await client.send_json(
        {"id": 4, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await _receive(client))["success"]
    snapshot = (await _receive(client))["event"]
    assert snapshot["compressor"]["entity_id"] == "sensor.compressor_frequency"
    assert snapshot["compressor"]["unit"] == "Hz"
    assert snapshot["compressor"]["reading"] == 60.0
    rows = controller.history.rows(time.time() + 1, 1)
    assert 30.0 < rows[-1]["compressor"] <= 60.0
