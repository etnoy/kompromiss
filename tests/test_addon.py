import asyncio
import math
import time

import numpy as np
import pytest
import voluptuous as vol

from custom_components.kompromiss import const
from custom_components.kompromiss.api.settings import validate_settings
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.models import Delivery, EntityReading, PlanInputs
from custom_components.kompromiss.regulator.efficiency import (
    Addon,
    Electricity,
    fit_electricity,
)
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
from custom_components.kompromiss.services.addon import running, stages
from custom_components.kompromiss.services.planning import PlanningService
from custom_components.kompromiss.services.sensors import Sensors
from custom_components.kompromiss.services.timed import TimeWeightedMean
from tests.helpers import INDOOR, OUTDOOR, FakeSources, mock_entry
from tests.simulated_house import HeatPump, SimulatedHouse, run, stepped

SETTINGS = SupplyCurve(-0.7, 35.0, "settings")
FLOOR = HouseParameters(
    water=0.06, emitter_room=0.15, room_emitter=0.45, room_outdoor=0.06
)


def _history(parameters, boost, *, every=12.0, lasts=2.0, days=4.0):
    pump = HeatPump(
        slope=-0.7,
        intercept=35.0,
        addon_every=every,
        addon_for=lasts,
        addon_boost=boost,
    )
    house = SimulatedHouse(parameters, pump=pump, outdoor_mean=-2.0, sun=0.05)
    house.settle(house.outdoor(), 72)
    return run(house, stepped(4.0, 6.0), int(days * 96))


@pytest.fixture(scope="module")
def boosted():
    return _history(prior("radiators"), 6.0)


@pytest.fixture(scope="module")
def boosted_fit(boosted):
    return identify(boosted, SETTINGS, budget=200)


def test_the_fit_learns_how_far_the_addon_raises_the_supply(boosted_fit):
    addon = boosted_fit["addon"]

    assert addon["used"]
    assert addon["hours"] == pytest.approx(16.0, abs=1.0)
    assert addon["gain"] == pytest.approx(6.0, abs=1.5)
    assert addon["evidence"] >= 2.0
    assert addon["six_hours"] < addon["six_hours_without"] / 2


def test_the_fit_with_the_addon_forecasts_as_if_it_had_none(boosted_fit):
    plain = identify(_history(prior("radiators"), 0.0), SETTINGS, budget=200)

    assert boosted_fit["skill"][-1]["mean_abs"] < 1.5 * plain["skill"][-1]["mean_abs"]


def test_an_addon_that_adds_nothing_beyond_the_curve_is_not_used():
    result = identify(_history(FLOOR, 0.0), SETTINGS, budget=200)

    assert not result["addon"]["used"]
    assert result["addon"]["gain"] == 0.0
    assert result["addon"]["reason"] == "no_better"


def test_a_few_hours_of_addon_are_not_enough_to_learn_from():
    rows = _history(FLOOR, 6.0, every=24.0, lasts=0.5)

    result = identify(rows, SETTINGS, budget=60)

    assert result["addon"]["hours"] < 3.0
    assert result["addon"]["reason"] == "hours"
    assert not result["addon"]["used"]


def test_addon_quarters_do_not_tilt_the_supply_curve():
    rows = _history(prior("radiators"), 2.0, lasts=6.0, days=3)
    plain = [
        {key: value for key, value in row.items() if key != "addon"} for row in rows
    ]

    curve = fit_supply_curve(rows, SETTINGS)
    tilted = fit_supply_curve(plain, SETTINGS)

    assert curve.source == "measured"
    assert curve.intercept == pytest.approx(35.0, abs=0.3)
    assert tilted.intercept > curve.intercept + 0.5


def test_the_fit_filters_the_addon_the_way_the_live_filter_does(boosted):
    model = HouseModel(prior("radiators"))
    data = series(boosted[:192], SETTINGS)
    gain = 5.0

    filtered = run_filter(model, data, known=Inputs(addon_gain=gain))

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
                    addon=gain * data.addon[previous],
                ),
            )
            live.update(data.indoor[index])
        expected[index] = live.mean
    np.testing.assert_allclose(filtered.states, expected, rtol=1e-9, atol=1e-9)
    assert data.addon.max() == 1.0


def test_the_disturbance_does_not_take_up_the_addon_heat(boosted):
    model = HouseModel(prior("radiators"))
    data = series(boosted, SETTINGS)
    running = data.addon > 0

    known = run_filter(model, data, known=Inputs(addon_gain=6.0)).states[96:, 2]
    unknown = run_filter(model, data).states[96:, 2]

    later = running[96:]
    assert np.mean(unknown[later]) > np.mean(known[later]) + 0.03
    assert np.mean(np.abs(known)) < np.mean(np.abs(unknown)) / 2


WATER = 2.0


def _power_rows(count=300, watts=(3000.0, 2000.0)):
    rows = []
    for index in range(count):
        told = -4.0 + 8.0 * ((index * 7) % count) / count
        supply = 35.0 - 0.7 * told
        emitter = supply - 1 - (index % 5)
        heat = WATER * max(supply - emitter, 0.0)
        heaters = [float(index % 10 == 0), float(index % 30 == 0)]
        rows.append(
            {
                "power": 40.0
                + 150.0 * (supply / 35.0) * heat
                + watts[0] * heaters[0]
                + watts[1] * heaters[1]
                + 3.0 * math.sin(index * 1.7),
                "supply": supply,
                "emitter": emitter,
                "outdoor": told,
                "told": told,
                "hot_water": 0.0,
                "addon": sum(heaters),
                "heaters": heaters,
            }
        )
    return rows


def _curve(told):
    return 35.0 - 0.7 * told


def test_the_electricity_fit_leaves_the_addon_out_and_prices_each_heater():
    electricity = fit_electricity(_power_rows(), WATER, _curve, Addon(heaters=2))

    assert electricity.source == "scaled"
    assert electricity.watts == pytest.approx(150.0, rel=0.01)
    assert electricity.base == pytest.approx(40.0, abs=1.0)
    assert electricity.addon_source == "entity"
    assert electricity.heater_watts == pytest.approx((3000.0, 2000.0), rel=0.02)
    assert electricity.addon_quarters == 30
    assert Electricity.from_dict(electricity.as_dict()) == electricity


def test_without_enough_addon_quarters_its_power_is_unknown():
    rows = [row | {"addon": 0.0, "heaters": [0.0, 0.0]} for row in _power_rows()]
    rows[0] |= {"addon": 1.0, "heaters": [1.0, 0.0]}

    electricity = fit_electricity(rows, WATER, _curve, Addon(heaters=2))

    assert electricity.heater_watts == (None, None)
    assert electricity.addon_quarters == 1
    assert electricity.watts == pytest.approx(150.0, rel=0.01)


def test_quarters_from_before_each_heater_was_kept_teach_one_heater_alone():
    rows = [row | {"heaters": []} for row in _power_rows(watts=(3000.0, 3000.0))]

    one = fit_electricity(rows, WATER, _curve, Addon(heaters=1))
    two = fit_electricity(rows, WATER, _curve, Addon(heaters=2))

    assert one.heater_watts == pytest.approx((3000.0,), rel=0.02)
    assert two.heater_watts == (None, None)
    assert two.addon_quarters == 30


def test_each_switch_that_is_on_is_a_stage():
    assert running(["on", "off", "unavailable", None]) == (1.0, 0.0, None, None)
    assert stages(running(["on", "off", "on"])) == 2.0
    assert stages(running(["off", "unavailable"])) == 0.0
    assert stages(running(["unknown", None])) is None
    assert stages(running([])) is None


def test_the_monitor_weighs_the_stages_by_time():
    monitor = TimeWeightedMean()
    monitor.update(0.0, 0.0)
    monitor.update(600.0, 2.0)

    assert monitor.take_mean(900.0) == pytest.approx(2.0 * 300 / 900)
    assert monitor.take_mean(1800.0) == pytest.approx(2.0)
    monitor.update(1800.0, None)
    assert monitor.take_mean(2700.0) is None


def _fit(gain, *, used=True, chosen="refined"):
    return {
        "status": "ok",
        "heating": "radiators",
        "chosen": chosen,
        "confidence": "medium",
        "parameters": prior("radiators").as_dict(),
        "skill": [{"lead": 6, "count": 10, "mean_abs": 0.1}],
        "prior_skill": [{"lead": 6, "count": 10, "mean_abs": 0.2}],
        "addon": {"hours": 10.0, "gain": gain, "used": used},
    }


def test_the_regulator_uses_the_fitted_gain_while_the_switches_stay():
    regulator = MPCRegulator()
    regulator.house.use_addon_heaters(("switch.addon",))

    regulator.house.apply_fit(_fit(5.0))

    assert regulator.house.addon_gain == 5.0
    assert regulator.learning()["addon"] == {"gain": 5.0}
    restored = MPCRegulator()
    restored.house.restore(regulator.house.saved())
    assert restored.house.addon_gain == 5.0

    regulator.house.apply_fit(_fit(5.0, used=False))
    assert regulator.house.addon_gain == 0.0

    regulator.house.apply_fit(_fit(4.0, chosen="prior"))
    assert regulator.house.addon_gain == 4.0

    regulator.house.use_addon_heaters(("switch.other",))
    assert regulator.house.addon_gain == 0.0


def test_replaced_heaters_forget_what_the_meter_taught_about_the_add_on():
    regulator = MPCRegulator()
    learned = Electricity(
        watts=150.0,
        source="scaled",
        addon_source="entity",
        heater_watts=(3000.0,),
        addon_knee=45.0,
        addon_rate=200.0,
    )
    regulator.house.use_addon_heaters(("switch.addon",))
    regulator.house.electricity = learned

    regulator.house.use_addon_heaters(("switch.addon",))
    assert regulator.house.electricity == learned

    regulator.house.use_addon_heaters(("switch.other",))
    assert regulator.house.electricity == Electricity(watts=150.0, source="scaled")


def test_without_switches_no_gain_is_used():
    regulator = MPCRegulator()
    regulator.house.use_addon_heaters(())

    regulator.house.apply_fit(_fit(5.0))

    assert regulator.house.addon_gain == 0.0


def test_the_live_filter_adds_the_addon_while_it_runs():
    regulator = MPCRegulator(clock=lambda: 0.0)
    regulator.house.use_addon_heaters(("switch.addon",))
    regulator.house.apply_fit(_fit(6.0))
    filters = []
    for addon in (None, 1.0):
        regulator.house.filter = HouseFilter()
        regulator.house.filtered_at = None
        inputs = PlanInputs(outdoor=0.0, indoor=21.0)
        regulator.house.observe(0.0, inputs, regulator.settings)
        inputs = PlanInputs(outdoor=0.0, indoor=21.0, delivery=Delivery(addon=addon))
        regulator.house.observe(900.0, inputs, regulator.settings)
        filters.append(regulator.house.filter.emitter)

    assert filters[1] > filters[0] + 0.5


class Switches:
    def __init__(self, **states: str) -> None:
        self.states = {
            entity_id.replace("__", "."): state for entity_id, state in states.items()
        }

    def value(self, entity_id):
        return None

    def watts(self, entity_id):
        return None

    def reading(self, entity_id):
        if entity_id not in self.states:
            return None
        return EntityReading(entity_id, entity_id, self.states[entity_id], None)


class Stored:
    async def async_load(self):
        return None

    async def async_save(self, learned):
        return None


def test_the_planning_service_counts_the_stages_that_are_on():
    switches = Switches(switch__one="on", binary_sensor__two="off")
    planning = PlanningService(
        FakeSources(switches, learned_model=Stored()),
        Sensors(outdoor=(OUTDOOR,), indoor=(INDOOR,)),
    )

    assert planning.instruments.addon_stages is None
    planning.apply_options({const.ADDON_HEATERS: "switch.one, binary_sensor.two"})

    assert planning.sensors.addon == ("switch.one", "binary_sensor.two")
    assert planning.instruments.addon_stages == 1.0
    assert planning.instruments.addon_running == (1.0, 0.0)
    switches.states["binary_sensor.two"] = "on"
    assert planning.instruments.addon_stages == 2.0
    heaters = planning.instruments.addon_heaters()
    assert [heater["state"] for heater in heaters] == ["on", "on"]


def test_addon_heaters_must_be_switches_or_binary_sensors():
    options = validate_settings(
        {const.ADDON_HEATERS: " binary_sensor.a, input_boolean.b ,switch.c"}, {}
    )

    assert options[const.ADDON_HEATERS] == "binary_sensor.a,input_boolean.b,switch.c"
    with pytest.raises(vol.Invalid):
        validate_settings({const.ADDON_HEATERS: "sensor.power"}, {})


async def _receive(client):
    async with asyncio.timeout(30):
        return await client.receive_json()


async def test_the_addon_is_listened_to_and_kept_in_the_history(hass, hass_ws_client):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set("switch.addon_one", "off")
    hass.states.async_set("binary_sensor.addon_two", "off")
    entry = mock_entry(**{const.PREDICTION_HORIZON: 8})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    client = await hass_ws_client(hass)

    await client.send_json({"id": 1, "type": "kompromiss/addon_heaters"})
    listed = {item["entity_id"] for item in (await _receive(client))["result"]}
    assert {"switch.addon_one", "binary_sensor.addon_two"} <= listed
    assert OUTDOOR not in listed

    await client.send_json(
        {
            "id": 2,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.ADDON_HEATERS: "switch.addon_one,switch.missing"},
        }
    )
    assert (await _receive(client))["result"]["error"] == "not_an_on_off_entity"

    await client.send_json(
        {
            "id": 3,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {
                const.ADDON_HEATERS: "switch.addon_one,binary_sensor.addon_two"
            },
        }
    )
    assert (await _receive(client))["result"]["saved"]
    await hass.async_block_till_done(wait_background_tasks=True)

    controller = hass.data[DOMAIN][entry.entry_id]
    hass.states.async_set("switch.addon_one", "on")
    await hass.async_block_till_done(wait_background_tasks=True)
    assert controller.planning.instruments.addon_stages == 1.0

    await client.send_json(
        {"id": 4, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await _receive(client))["success"]
    snapshot = (await _receive(client))["event"]
    assert snapshot["addon"]["stages"] == 1.0
    assert snapshot["addon"]["entity_ids"] == [
        "switch.addon_one",
        "binary_sensor.addon_two",
    ]
    rows = controller.history.rows(time.time() + 1, 1)
    assert 0.5 < rows[-1]["addon"] <= 1.0
    assert rows[-1]["heaters"] == [rows[-1]["addon"], 0.0]


async def test_a_new_source_for_the_add_on_is_learned_from_at_once(
    hass, hass_ws_client, monkeypatch
):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set("switch.addon_one", "off")
    entry = mock_entry(**{const.PREDICTION_HORIZON: 8})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    controller = hass.data[DOMAIN][entry.entry_id]
    client = await hass_ws_client(hass)
    refits = []

    async def refit(_hass):
        planning = controller.planning
        refits.append((planning.sensors.addon, planning.addon_detection))

    monkeypatch.setattr(controller.learning, "async_refit_electricity", refit)
    changes = (
        {const.ADDON_DETECTION: False},
        {const.TARGET_TEMPERATURE: 21.0},
        {const.ADDON_HEATERS: "switch.addon_one"},
    )
    for number, settings in enumerate(changes, start=1):
        await client.send_json(
            {
                "id": number,
                "type": "kompromiss/save_settings",
                "entry_id": entry.entry_id,
                "settings": settings,
            }
        )
        assert (await _receive(client))["result"]["saved"]
        await hass.async_block_till_done(wait_background_tasks=True)

    assert refits == [((), False), (("switch.addon_one",), False)]
