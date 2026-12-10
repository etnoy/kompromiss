import numpy as np
import pytest

from custom_components.kompromiss.regulator.efficiency import (
    ASSUMED,
    Electricity,
    electricity_per_heat,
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
