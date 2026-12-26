from dataclasses import replace
from datetime import timedelta
from importlib.util import find_spec

import numpy as np
import pytest
from homeassistant.helpers import issue_registry as ir

from custom_components.kompromiss import const
from custom_components.kompromiss import learning as learning_module
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.regulator.house import (
    PRIORS,
    HouseModel,
    HouseParameters,
)
from custom_components.kompromiss.regulator.identify import (
    SupplyCurve,
    fit_supply_curve,
    identify,
    run_filter,
    series,
    skill,
)
from custom_components.kompromiss.regulator.stops import (
    Stop,
    find_stops,
    without_stops,
)
from tests.helpers import INDOOR, OUTDOOR, mock_entry
from tests.simulated_house import HeatPump, SimulatedHouse, run, stepped

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

CURVE = SupplyCurve(-1.0, 45.0, "measured")
SETTINGS = SupplyCurve(-0.7, 35.0, "settings")
DEVICE = "number.ohmigo_temperature_set"
RUNNING, RESTING, CIRCULATION_OFF = 2000.0, 140.0, 25.0
FIRST = 200


def quarter(**changes):
    row = {
        "indoor": 21.0,
        "outdoor": 5.0,
        "told": 5.0,
        "supply": 40.0,
        "return": 37.0,
        "power": RUNNING,
        "peak": RUNNING,
        "hot_water": 0.0,
        "addon": None,
        "compressor": None,
    }
    return row | changes


def cycling(count):
    return [
        quarter()
        if index % 8 < 4
        else quarter(power=RESTING, peak=RESTING, supply=38.0)
        for index in range(count)
    ]


def with_stop(count, **changes):
    stopped = quarter(power=RESTING, peak=RESTING) | changes
    return cycling(FIRST) + [dict(stopped) for _ in range(count)] + cycling(40)


def test_a_heat_pump_that_cycles_has_no_stops():
    assert find_stops(cycling(400), CURVE) == []


def test_water_colder_than_the_curve_asks_for_shows_a_stop():
    rows = with_stop(16, supply=30.0, told=6.0)

    assert find_stops(rows, CURVE) == [Stop(FIRST, FIRST + 16, 6.0, 5.0)]


def test_a_stopped_circulation_pump_shows_a_stop_though_the_pipe_stays_warm():
    rows = with_stop(16, power=CIRCULATION_OFF, told=17.0, supply=36.0)

    (stop,) = find_stops(rows, CURVE)
    assert (stop.first, stop.end, stop.told) == (FIRST, FIRST + 16, 17.0)
    assert stop.told_mild


def test_a_rest_with_the_pipes_as_warm_as_asked_is_no_stop():
    assert find_stops(with_stop(40, told=17.0, supply=36.0), CURVE) == []


def test_a_short_stop_does_not_count():
    assert find_stops(with_stop(11, supply=30.0), CURVE) == []
    assert len(find_stops(with_stop(12, supply=30.0), CURVE)) == 1


@pytest.mark.parametrize(
    "hot", [{"hot_water": 1.0}, {"supply": 30.0, "return": 50.0, "hot_water": None}]
)
def test_hot_water_does_not_end_a_stop(hot):
    rows = with_stop(16, supply=30.0)
    rows[FIRST + 8] = quarter(**hot)

    (stop,) = find_stops(rows, CURVE)
    assert (stop.first, stop.end) == (FIRST, FIRST + 16)
    assert find_stops(rows[: FIRST + 12], CURVE) == []


def test_heating_ends_a_stop():
    rows = with_stop(20, supply=30.0)
    rows[FIRST + 10] = quarter()

    assert find_stops(rows, CURVE) == []


def test_a_long_run_of_hot_water_alone_is_no_stop():
    assert find_stops(with_stop(24, power=RUNNING, hot_water=1.0), CURVE) == []


def test_no_heat_is_missed_when_the_curve_asks_for_none():
    rows = with_stop(24, told=20.0, supply=21.0, power=CIRCULATION_OFF)

    assert find_stops(rows, CURVE) == []


def test_an_inverter_at_its_lowest_speed_is_not_stopped():
    assert find_stops(with_stop(24, power=0.2 * RUNNING, supply=30.0), CURVE) == []


def test_an_addon_that_heats_alone_is_no_stop():
    rows = with_stop(24, compressor=0.0, power=None, addon=1.0, supply=30.0)

    assert find_stops(rows, CURVE) == []


def test_a_compressor_sensor_shows_a_stop_without_a_meter():
    rows = [
        row | {"power": None, "compressor": float(row["power"] > RESTING)}
        for row in with_stop(16, supply=30.0)
    ]

    (stop,) = find_stops(rows, CURVE)
    assert (stop.first, stop.end) == (FIRST, FIRST + 16)
    assert without_stops(rows, [stop]) == rows


def test_without_evidence_nothing_is_a_stop():
    rows = with_stop(24, supply=30.0)

    assert find_stops(rows, replace(CURVE, source="settings")) == []
    assert find_stops([row | {"power": None} for row in rows], CURVE) == []
    assert find_stops(rows[-60:], CURVE) == []


def test_only_a_stop_at_a_mild_temperature_that_is_not_real_is_told_mild():
    assert Stop(0, 16, 17.0, 5.0).told_mild
    assert not Stop(0, 16, 17.0, 16.0).told_mild
    assert not Stop(0, 16, 6.0, -2.0).told_mild
    assert not Stop(0, 16, 17.0, None).told_mild


def test_stops_are_left_out_and_the_rest_is_kept():
    rows = with_stop(16, supply=30.0)
    kept = without_stops(rows, find_stops(rows, CURVE))

    assert kept[:FIRST] == rows[:FIRST]
    assert kept[FIRST + 16 :] == rows[FIRST + 16 :]
    for row in kept[FIRST : FIRST + 16]:
        assert row["told"] is None
        assert row["power"] is None
        assert row["indoor"] == 21.0
    assert rows[FIRST]["told"] == 5.0


HOUSE = replace(PRIORS["floor"], water=0.15)


def simulated(seed, days, stop_every=None):
    pump = HeatPump(stop_every=stop_every, stop_for=12.0)
    house = SimulatedHouse(HOUSE, pump=pump, seed=seed, sun=0.1, hours=12.0)
    rows = run(house, stepped(4.0, 6.0, seed), days * 96)
    still = np.array([row.pop("compressor", 1.0) for row in rows]) == 0
    for row, off in zip(rows, still, strict=True):
        row["power"] = RESTING if off else RUNNING
    return rows, still


@pytest.fixture(scope="module")
def stopped_house():
    return simulated(seed=1, days=6, stop_every=60.0)


def test_the_fit_leaves_stops_out(stopped_house):
    rows, still = stopped_house
    left_out = np.zeros(len(rows), dtype=bool)
    for stop in find_stops(rows, fit_supply_curve(rows, SETTINGS)):
        left_out[stop.first : stop.end] = True

    result = identify(rows, SETTINGS, budget=20)

    assert not left_out[~still].any()
    assert left_out[still].mean() > 0.9
    assert result["stopped_hours"] == left_out.sum() / 4


def test_the_house_is_forecast_better_once_stops_are_left_out(stopped_house):
    rows, _ = stopped_house
    unmetered = [row | {"power": None} for row in rows]
    later, _ = simulated(seed=51, days=5)
    data = series(later, fit_supply_curve(later, SETTINGS))

    def error(result):
        model = HouseModel(HouseParameters.from_dict(result["parameters"]))
        return skill(model, data, run_filter(model, data))[-1]["mean_abs"]

    result = identify(rows, SETTINGS, budget=100)
    without = identify(unmetered, SETTINGS, budget=100)

    assert without["stopped_hours"] == 0
    assert error(result) < 0.6 * error(without)


async def test_a_stop_at_a_mild_temperature_is_reported_until_the_setting_is_lower(
    hass, freezer, monkeypatch
):
    found = [Stop(0, 16, 17.2, 5.0), Stop(40, 56, 18.0, 5.0)]
    monkeypatch.setattr(learning_module, "find_stops", lambda *_: found)

    async def accept(_call) -> None:
        return None

    hass.services.async_register("number", "set_value", accept)
    hass.states.async_set(OUTDOOR, "5.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set(DEVICE, "5.0", {"min": -40.0, "max": 40.0, "step": 0.1})
    entry = mock_entry(**{const.PREDICTION_HORIZON: 8, const.OUTPUT_ENTITY: DEVICE})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    async def shown():
        freezer.tick(timedelta(minutes=1))
        async_fire_time_changed(hass)
        await hass.async_block_till_done()
        return ir.async_get(hass).async_get_issue(
            DOMAIN, f"heating_stopped_{entry.entry_id}"
        )

    raised = await shown()
    assert raised is not None
    assert raised.severity is ir.IssueSeverity.WARNING
    assert raised.translation_placeholders == {"value": "17.2"}

    controller = hass.data[DOMAIN][entry.entry_id]
    await controller.update_parameters_from_options(
        {const.HIGHEST_SIMULATED_TEMPERATURE: 17.2}
    )
    assert await shown() is not None
    await controller.update_parameters_from_options(
        {const.HIGHEST_SIMULATED_TEMPERATURE: 15.0}
    )
    assert await shown() is None

    await controller.update_parameters_from_options(
        {const.HIGHEST_SIMULATED_TEMPERATURE: 19.0}
    )
    assert await shown() is not None
    await controller.async_set_enabled(False)
    assert await shown() is None
