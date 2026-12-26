import numpy as np
import pytest

from custom_components.kompromiss.regulator.house import (
    HouseModel,
    HouseParameters,
    prior,
)
from custom_components.kompromiss.regulator.identify import (
    SupplyCurve,
    _judge,
    better_than_prior,
    fit_supply_curve,
    identify,
    run_filter,
    series,
    skill,
)
from custom_components.kompromiss.regulator.kalman import NOISE, Heating, HouseFilter
from tests.simulated_house import (
    HeatPump,
    LivedInHouse,
    SimulatedHouse,
    held_at,
    run,
    stepped,
)

SETTINGS = SupplyCurve(-0.7, 35.0, "settings")
FLOOR = HouseParameters(
    water=0.06, emitter_room=0.15, room_emitter=0.45, room_outdoor=0.06
)

RADIATORS = HouseParameters(
    water=2.5, emitter_room=1.0, room_emitter=0.05, room_outdoor=0.04
)
HEAVY = HouseParameters(
    water=2.0, emitter_room=0.9, room_emitter=0.02, room_outdoor=0.015
)
SLAB = HouseParameters(
    water=0.012, emitter_room=0.03, room_emitter=0.3, room_outdoor=0.02
)
HARDLY_HEATED = HouseParameters(
    water=0.003, emitter_room=0.05, room_emitter=2.4, room_outdoor=0.14
)


def _response(parameters, hours=6.0, warmer=10.0):
    return warmer * HouseModel(parameters).discretize(hours)[1][0, 0]


def _balanced_pump(parameters):
    gain = HouseModel(parameters).supply_gain()
    return HeatPump(slope=-(1 - gain) / gain, intercept=21.5 / gain)


def _controlled(parameters, strength, days=7):
    house = LivedInHouse(parameters, pump=_balanced_pump(parameters), seed=4, room=21.5)
    house.settle(house.outdoor(), 72)
    return run(house, held_at(21.5, strength), days * 96)


def _history(parameters, days=4.0, amplitude=4.0, pump=None, **options):
    house = SimulatedHouse(
        parameters,
        pump=pump or HeatPump(slope=-0.7, intercept=35.0),
        outdoor_mean=-2.0,
        sun=0.05,
    )
    house.settle(house.outdoor(), 72)
    return run(house, stepped(amplitude, 6.0), int(days * 96), **options)


@pytest.fixture(scope="module")
def floor_fit():
    rows = _history(FLOOR)
    return identify(rows, SETTINGS, budget=200)


def test_the_supply_curve_is_read_from_the_supply_sensor():
    rows = _history(FLOOR, days=2.0, pump=HeatPump(slope=-0.9, intercept=40.0))

    curve = fit_supply_curve(rows, SETTINGS)

    assert curve.source == "measured"
    assert curve.slope == pytest.approx(-0.9, abs=0.1)
    assert curve.intercept == pytest.approx(40.0, abs=1.5)


def test_hot_water_readings_do_not_tilt_the_supply_curve():
    rng = np.random.default_rng(7)
    rows = []
    for quarter in range(21 * 96):
        told = -1.0 + 9.0 * np.sin(2 * np.pi * quarter / 288)
        supply = 27.83 - 0.355 * told + float(rng.normal(0.0, 0.1))
        if rng.random() < 1 / 16:
            supply = 55.0
        rows.append({"told": told, "supply": supply, "indoor": 21.0})
    hot = sum(row["supply"] == 55.0 for row in rows[2:])

    curve = fit_supply_curve(rows, SETTINGS)

    assert curve.source == "measured"
    assert curve.slope == pytest.approx(-0.355, abs=0.003)
    assert curve.intercept == pytest.approx(27.83, abs=0.05)
    assert curve.residual < 0.2
    assert curve.count == len(rows) - 2 - hot


def test_without_a_supply_sensor_the_setpoint_will_do():
    rows = _history(
        FLOOR,
        days=2.0,
        pump=HeatPump(slope=-0.9, intercept=40.0),
        supply_sensor=False,
        setpoint_sensor=True,
    )

    curve = fit_supply_curve(rows, SETTINGS)

    assert curve.source == "setpoint"
    assert curve.slope == pytest.approx(-0.9, abs=0.05)


def test_the_setpoint_comes_before_the_supply_sensor():
    rows = _history(
        FLOOR,
        days=2.0,
        pump=HeatPump(slope=-0.9, intercept=40.0),
        setpoint_sensor=True,
    )

    curve = fit_supply_curve(rows, SETTINGS)

    assert curve.source == "setpoint"
    assert curve.slope == pytest.approx(-0.9, abs=0.05)


def test_the_house_is_driven_by_the_setpoint_or_else_the_curve():
    rows = [
        {"told": 0.0, "outdoor": 0.0, "indoor": 21.0, "supply": 31.0},
        {"told": 0.0, "outdoor": 0.0, "indoor": 21.0, "supply": 31.0, "setpoint": 33.0},
        {"told": 0.0, "outdoor": 0.0, "indoor": 21.0, "supply": 55.0, "setpoint": 33.0},
    ]

    data = series(rows, SETTINGS)

    assert data.supply.tolist() == pytest.approx([35.0, 33.0, 33.0])
    assert data.hot_water.tolist() == [False, False, True]


def _measured(supply_for, warmest):
    return [
        {"told": told, "indoor": 21.0, "supply": supply_for(told)}
        for told in np.linspace(0.0, warmest, 21).tolist()
        for _ in range(6)
    ]


@pytest.mark.parametrize(
    ("warmest", "slope", "source"),
    [
        (3.1, -0.9, "measured"),
        (2.9, -0.08, "settings"),
        (10.0, 0.5, "settings"),
        (10.0, -0.04, "settings"),
        (10.0, -0.06, "measured"),
    ],
)
def test_a_curve_is_read_from_a_spread_of_weather_and_falls_with_warmth(
    warmest, slope, source
):
    rows = _measured(lambda told: 40.0 + slope * told, warmest)

    curve = fit_supply_curve(rows, SETTINGS)

    assert curve.source == source
    assert curve.slope == pytest.approx(slope if source == "measured" else -0.7)


def test_water_no_warmer_than_the_room_does_not_tilt_the_supply_curve():
    rows = _measured(lambda told: 35.0 - 0.7 * told if told < 12.0 else 23.9, 20.0)

    curve = fit_supply_curve(rows, SETTINGS)

    assert curve.source == "measured"
    assert curve.slope == pytest.approx(-0.7)
    assert curve.count == 12 * 6 - 2


def test_quarters_just_after_a_change_do_not_hide_the_supply_curve():
    rows = [
        {
            "told": told,
            "indoor": 21.0,
            "supply": 40.0 - 0.9 * told if settled else 40.0 - 0.9 * (5.0 - told),
        }
        for _ in range(12)
        for told in (0.0, 5.0)
        for settled in (False, False, True)
    ]

    curve = fit_supply_curve(rows, SETTINGS)

    assert curve.source == "measured"
    assert curve.slope == pytest.approx(-0.9)


def test_without_either_the_settings_stand():
    rows = _history(FLOOR, days=1.0, supply_sensor=False)

    assert fit_supply_curve(rows, SETTINGS) is SETTINGS


def test_a_day_is_not_enough():
    rows = _history(FLOOR, days=0.5)

    result = identify(rows, SETTINGS, budget=20)

    assert result["status"] == "not_enough_data"


def test_the_fit_finds_the_house(floor_fit):
    assert floor_fit["status"] == "ok"
    fitted = HouseModel(HouseParameters.from_dict(floor_fit["parameters"]))
    truth = HouseModel(FLOOR)

    assert fitted.supply_gain() == pytest.approx(truth.supply_gain(), rel=0.15)
    assert floor_fit["confidence"] == "high"


def test_the_fit_tells_floor_heating_from_radiators(floor_fit):
    assert floor_fit["heating"] == "floor"
    assert floor_fit["prior"] == prior("floor").as_dict()
    errors = floor_fit["heating_skill"]
    assert errors["floor"] < errors["radiators"]


def test_a_house_with_radiators_is_learned_as_one():
    rows = _history(RADIATORS, days=3.0)

    result = identify(rows, SETTINGS, budget=120)

    assert result["heating"] == "radiators"
    fitted = HouseModel(HouseParameters.from_dict(result["parameters"]))
    assert fitted.time_constants()[0] < 1.0


def test_the_fit_forecasts_better_than_the_prior_and_than_no_change(floor_fit):
    six_hours = floor_fit["skill"][-1]

    assert better_than_prior(floor_fit)
    assert six_hours["mean_abs"] < 0.5 * six_hours["no_change_mean_abs"]


def test_the_fit_forecasts_hours_ahead_nearly_as_well_as_the_house_itself(
    floor_fit,
):
    rows = _history(FLOOR)
    data = series(rows, fit_supply_curve(rows, SETTINGS))
    truth = HouseModel(FLOOR)
    true_six_hours = skill(truth, data, run_filter(truth, data))[-1]["mean_abs"]

    assert floor_fit["skill"][-1]["mean_abs"] < 2.0 * true_six_hours
    assert floor_fit["parameters"]["water"] < 2.0 * FLOOR.water


def test_rates_in_use_that_forecast_worse_than_the_prior_are_not_kept():
    rows = _history(FLOOR)
    fast = HouseParameters(
        water=1.5, emitter_room=0.25, room_emitter=0.08, room_outdoor=0.03
    )

    result = identify(rows, SETTINGS, start=fast, budget=60)

    assert result["chosen"] != "start"
    assert result["parameters"] != fast.as_dict()
    assert better_than_prior(result)


@pytest.mark.parametrize(
    ("parameters", "strength"),
    [(RADIATORS, 8.0), (HEAVY, 8.0), (FLOOR, 8.0)],
    ids=["radiators", "heavy", "floor"],
)
def test_control_that_answers_every_change_does_not_hide_the_heat(parameters, strength):
    rows = _controlled(parameters, strength)

    result = identify(rows, SETTINGS, start=HARDLY_HEATED, budget=200)

    fitted = HouseParameters.from_dict(result["parameters"])
    truth = _response(parameters)
    assert truth / 2 < _response(fitted) < truth * 2
    assert better_than_prior(result)


def test_forecasts_alone_would_take_a_house_that_heat_hardly_reaches():
    data = series(_controlled(HEAVY, 20.0), SETTINGS)
    weak, true = (
        _judge(parameters, data, NOISE) for parameters in (HARDLY_HEATED, HEAVY)
    )

    assert weak.six_hours < true.six_hours
    assert true.score < weak.score


def test_a_slow_slab_can_still_be_learned():
    house = SimulatedHouse(
        SLAB, pump=HeatPump(slope=-1.0, intercept=26.5), sun=0.05, outdoor_mean=0.0
    )
    house.settle(0.0, 300)
    rows = run(house, stepped(8.0, 12.0), 14 * 96)

    result = identify(rows, SETTINGS, budget=200)

    fitted = HouseParameters.from_dict(result["parameters"])
    assert _response(fitted) < 0.5 * _response(prior("floor"))
    assert _response(fitted) == pytest.approx(_response(SLAB), rel=0.5)


def test_with_no_variation_the_fit_is_not_confident():
    house = SimulatedHouse(FLOOR, outdoor_mean=-2.0, outdoor_swing=0.5)
    house.settle(house.outdoor(), 72)
    rows = run(house, lambda h: h.outdoor(), 2 * 96)

    result = identify(rows, SETTINGS, budget=60)

    assert result["confidence"] == "low"


@pytest.mark.parametrize(("days", "confidence"), [(2.0, "medium"), (3.0, "high")])
def test_a_fit_is_only_highly_confident_after_three_days(days, confidence):
    result = identify(_history(FLOOR, days=days), SETTINGS, budget=20)

    assert result["offset_swing"] > 4.0
    assert result["confidence"] == confidence


def test_a_fit_no_better_than_the_prior_is_not_used():
    result = {
        "status": "ok",
        "skill": [{"mean_abs": 0.5}],
        "prior_skill": [{"mean_abs": 0.4}],
    }

    assert not better_than_prior(result)
    assert not better_than_prior({"status": "not_enough_data"})


def test_the_fit_filters_the_way_the_live_filter_does():
    rows = _history(FLOOR, days=2)
    for index in range(20, 26):
        rows[index]["indoor"] = None
    for index in range(40, 44):
        rows[index]["supply"] = 60.0
    for index in range(80, 84):
        rows[index]["told"] = None
    model = HouseModel(prior("floor"))
    data = series(rows, SETTINGS)

    filtered = run_filter(model, data)

    live = HouseFilter()
    expected = np.full((data.length, 3), np.nan)
    for index in range(data.length):
        if np.isnan(data.outdoor[index]):
            live = HouseFilter()
            continue
        room = data.indoor[index]
        if not live.started or data.restart[index]:
            live.start(model, room, data.supply[index])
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
                ),
            )
            if not np.isnan(room):
                live.update(room)
        expected[index] = live.mean
    np.testing.assert_allclose(filtered.states, expected, rtol=1e-9, atol=1e-9)
    assert not data.trusted[40:44].any()
    assert data.hot_water[40:44].all()
    assert np.isnan(filtered.states[80:84]).all()


@pytest.mark.parametrize("heating", ["radiators", "floor"])
def test_quarters_of_hot_water_are_quarters_without_heat(heating):
    parameters = prior(heating)
    pump = HeatPump(slope=-0.7, intercept=35.0, hot_water_every=8.0)
    house = SimulatedHouse(parameters, pump=pump, outdoor_mean=-2.0)
    house.outdoor_swing = 0.0
    house.settle(-2.0, 240)
    rows = run(house, lambda _house: -2.0, 4 * 96)
    data = series(rows, SETTINGS)
    model = HouseModel(parameters)

    learned = np.nanmean(run_filter(model, data).states[96:, 2])
    data.hot_water[:] = False
    as_heat = np.nanmean(run_filter(model, data).states[96:, 2])

    assert data.trusted.sum() == len(rows) - 12 * 2
    assert learned == pytest.approx(0.0, abs=0.02)
    assert as_heat < learned - 0.008


def test_a_quarter_spent_mostly_on_the_tank_is_hot_water():
    rows = _history(FLOOR, days=1)
    rows[10]["hot_water"] = 0.75
    rows[11]["hot_water"] = 0.25

    data = series(rows, SETTINGS)

    assert data.hot_water[10]
    assert not data.trusted[10]
    assert not data.hot_water[11]
    assert data.trusted[11]
