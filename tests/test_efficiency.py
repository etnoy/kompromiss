from dataclasses import replace

import numpy as np
import pytest

from custom_components.kompromiss.regulator.efficiency import (
    ASSUMED,
    Electricity,
    electricity_per_heat,
    expected_power,
    fit_electricity,
)


def test_heat_at_35_degrees_supply_counts_as_a_kwh():
    assert electricity_per_heat(35.0) == pytest.approx(1.0)


def test_warm_supply_water_takes_more_electricity():
    assert electricity_per_heat(55.0) == pytest.approx(55 / 35)
    assert electricity_per_heat(25.0) < electricity_per_heat(35.0)


def test_supply_outside_the_model_is_held_at_its_edges():
    np.testing.assert_allclose(
        electricity_per_heat(np.array([0.0, 100.0])), [15 / 35, 65 / 35]
    )


WATER = 2.0
WATTS = 150.0
BASE = 40.0
SHAPE = Electricity(supply=0.02, outdoor=-0.01, constant=0.3)


def _rows(count=400, shape=SHAPE, outdoor_span=12.0, supply_span=12.0):
    rows = []
    for index in range(count):
        outdoor = -8.0 + outdoor_span * ((index * 7) % count) / count
        supply = 28.0 + supply_span * ((index * 13) % count) / count
        emitter = supply - (index % 6)
        heat = WATER * max(supply - emitter, 0.0)
        power = BASE + WATTS * float(shape.per_heat(supply, outdoor)) * heat
        rows.append(
            {
                "power": power,
                "supply": supply,
                "emitter": emitter,
                "outdoor": outdoor,
                "hot_water": 0.0,
            }
        )
    return rows


def _identity(told):
    return 35.0 - 0.7 * told


def test_the_assumed_shape_is_the_supply_over_35_degrees():
    assert ASSUMED.source == "assumed"
    assert ASSUMED.watts is None
    assert ASSUMED.power(10.0, 35.0, 0.0) is None
    np.testing.assert_allclose(
        ASSUMED.per_heat(np.array([25.0, 45.0]), np.array([-20.0, 10.0])),
        [25 / 35, 45 / 35],
    )


def test_colder_outdoors_costs_more_once_measured():
    assert SHAPE.per_heat(35.0, -10.0) > SHAPE.per_heat(35.0, 5.0)
    assert SHAPE.per_heat(35.0, -100.0) == SHAPE.per_heat(35.0, -30.0)


def test_a_learned_shape_is_saved_and_restored():
    fitted = fit_electricity(_rows(), WATER, _identity)

    assert Electricity.from_dict(fitted.as_dict()) == fitted
    assert Electricity.from_dict(None) == ASSUMED
    with pytest.raises(ValueError, match="source"):
        Electricity.from_dict(fitted.as_dict() | {"source": "guessed"})


def test_too_little_history_keeps_the_assumed_shape():
    fitted = fit_electricity(_rows()[:50], WATER, _identity)

    assert fitted.source == "assumed"
    assert fitted.count == 50
    assert fitted.watts is None


def test_power_that_spans_supply_and_outdoor_learns_the_shape():
    fitted = fit_electricity(_rows(), WATER, _identity)

    assert fitted.source == "measured"
    assert fitted.supply == pytest.approx(SHAPE.supply, rel=1e-3)
    assert fitted.outdoor == pytest.approx(SHAPE.outdoor, rel=1e-3)
    assert fitted.watts == pytest.approx(WATTS, rel=1e-3)
    assert fitted.base == pytest.approx(BASE, abs=0.5)
    assert fitted.power(10.0, 35.0, 0.0) == pytest.approx(BASE + WATTS * 10.0, rel=1e-3)


def test_power_in_one_kind_of_weather_only_learns_the_scale():
    fitted = fit_electricity(_rows(outdoor_span=0.0), WATER, _identity)

    assert fitted.source == "scaled"
    assert fitted.supply == ASSUMED.supply
    assert fitted.outdoor == 0.0
    assert fitted.watts == pytest.approx(
        WATTS * float(SHAPE.per_heat(35.0, -8.0)), rel=0.1
    )


def test_a_shape_where_warm_water_is_cheaper_is_not_believed():
    backwards = Electricity(supply=-0.01, outdoor=0.0, constant=1.35)

    fitted = fit_electricity(_rows(shape=backwards), WATER, _identity)

    assert fitted.source == "scaled"


def test_hot_water_is_left_out_of_the_fit():
    rows = _rows()
    for row in rows[::5]:
        row["hot_water"] = 0.6
        row["power"] += 4000.0

    fitted = fit_electricity(rows, WATER, _identity)

    assert fitted.source == "measured"
    assert fitted.count == 320
    assert fitted.watts == pytest.approx(WATTS, rel=1e-3)


def test_without_a_water_sensor_the_curve_gives_the_supply():
    rows = _rows()
    for row in rows:
        row["told"] = (35.0 - row.pop("supply")) / 0.7

    fitted = fit_electricity(rows, WATER, _identity)

    assert fitted.source == "measured"
    assert fitted.watts == pytest.approx(WATTS, rel=1e-3)


HEATING_ROW = {"supply": 35.0, "emitter": 30.0, "outdoor": 0.0, "hot_water": 0.0}
LEARNED = Electricity(watts=WATTS, base=BASE, source="scaled", addon_watts=3000.0)


def test_nothing_is_expected_before_the_electricity_is_learned():
    assert expected_power(ASSUMED, HEATING_ROW, WATER, _identity) is None


def test_the_learned_shape_gives_the_power_a_quarter_should_have_drawn():
    expected = expected_power(LEARNED, HEATING_ROW, WATER, _identity)

    assert expected == pytest.approx(BASE + WATTS * WATER * 5.0)


def test_hot_water_is_not_expected_and_a_stopped_compressor_draws_the_base():
    hot = HEATING_ROW | {"hot_water": 0.5}
    stopped = HEATING_ROW | {"compressor": 0.0}

    assert expected_power(LEARNED, hot, WATER, _identity) is None
    assert expected_power(LEARNED, stopped, WATER, _identity) == BASE


def test_a_running_add_on_heater_adds_its_learned_power():
    pump = expected_power(LEARNED, HEATING_ROW, WATER, _identity)
    both = expected_power(LEARNED, HEATING_ROW | {"addon": 2.0}, WATER, _identity)

    assert both == pytest.approx(pump + 6000.0)


def test_a_quarter_without_an_emitter_estimate_expects_nothing():
    row = HEATING_ROW | {"emitter": None}

    assert expected_power(LEARNED, row, WATER, _identity) is None


def _with_peaks(steps_from=None, count=400):
    rows = _rows(count)
    for index, row in enumerate(rows):
        told = 15.0 - 40.0 * ((index * 11) % count) / count
        peak = 3000.0 + 20.0 * (_identity(told) - 35.0) + 100.0 * (index % 3)
        power = row["power"]
        above = None if steps_from is None else _identity(told) - steps_from
        if above is not None and above > 10.0 * ((index * 7) % 10) / 10:
            power = peak + 1500.0
            peak += 3000.0
        row |= {"told": told, "peak": peak, "power": power}
    return rows


def test_power_steps_above_the_compressor_teach_where_the_add_on_starts():
    learned = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)

    assert learned.addon_knee == pytest.approx(42.0, abs=2.0)
    assert learned.addon_rate > 0
    assert learned.addon_quarters >= 8
    assert learned.addon_power(learned.addon_knee - 1.0) == 0.0
    assert learned.addon_power(50.0) > learned.addon_power(46.0) > 0.0


def test_without_steps_above_the_compressor_no_add_on_is_learned():
    learned = fit_electricity(_with_peaks(), WATER, _identity)

    assert learned.ceiling is not None
    assert learned.addon_knee is None
    assert learned.addon_quarters == 0
    assert learned.addon_power(55.0) == 0.0


def test_without_five_minute_peaks_nothing_is_learned_about_the_add_on():
    rows = [row | {"peak": None} for row in _with_peaks(steps_from=42.0)]

    learned = fit_electricity(rows, WATER, _identity)

    assert learned.ceiling is None
    assert learned.addon_knee is None


def test_the_learned_add_on_is_saved_and_restored():
    learned = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)

    assert Electricity.from_dict(learned.as_dict()) == learned


def test_a_quarter_without_heater_switches_expects_the_learned_add_on():
    knee = replace(LEARNED, addon_knee=30.0, addon_rate=100.0)
    row = HEATING_ROW | {"addon": None, "told": 0.0}

    pump = expected_power(LEARNED, row, WATER, _identity)

    assert expected_power(knee, row, WATER, _identity) == pytest.approx(pump + 500.0)
