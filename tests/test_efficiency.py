import math
from dataclasses import replace

import numpy as np
import pytest

from custom_components.kompromiss.regulator.efficiency import (
    ASSUMED,
    Addon,
    Electricity,
    _gap,
    _knee,
    _levels,
    expected_power,
    fit_electricity,
)


def test_supply_outside_the_model_is_held_at_its_edges():
    np.testing.assert_allclose(
        ASSUMED.per_heat(np.array([0.0, 100.0])), [15 / 35, 65 / 35]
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
LEARNED = Electricity(
    watts=WATTS,
    base=BASE,
    source="scaled",
    addon_source="entity",
    heater_watts=(3000.0, 6000.0),
)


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


def test_each_running_heater_adds_its_own_learned_power():
    pump = expected_power(LEARNED, HEATING_ROW, WATER, _identity)
    off = HEATING_ROW | {"addon": 0.0, "heaters": [0.0, 0.0]}
    small = HEATING_ROW | {"addon": 0.5, "heaters": [0.5, 0.0]}
    large = HEATING_ROW | {"addon": 1.0, "heaters": [0.0, 1.0]}

    assert expected_power(LEARNED, off, WATER, _identity) == pytest.approx(pump)
    assert expected_power(LEARNED, small, WATER, _identity) == pytest.approx(
        pump + 1500.0
    )
    assert expected_power(LEARNED, large, WATER, _identity) == pytest.approx(
        pump + 6000.0
    )


def test_a_running_heater_of_unknown_power_expects_nothing():
    unknown = replace(LEARNED, heater_watts=(3000.0, None))
    first = HEATING_ROW | {"addon": 1.0, "heaters": [1.0, 0.0]}
    second = HEATING_ROW | {"addon": 1.0, "heaters": [0.0, 1.0]}
    unsplit = HEATING_ROW | {"addon": 1.0, "heaters": [None, None]}

    assert expected_power(unknown, first, WATER, _identity) is not None
    assert expected_power(unknown, second, WATER, _identity) is None
    assert expected_power(LEARNED, unsplit, WATER, _identity) is None
    assert (
        expected_power(replace(LEARNED, heater_watts=()), first, WATER, _identity)
        is None
    )


def test_a_quarter_without_an_emitter_estimate_expects_nothing():
    row = HEATING_ROW | {"emitter": None}

    assert expected_power(LEARNED, row, WATER, _identity) is None


def _compressor_peak(index, told):
    return 3000.0 + 20.0 * (_identity(told) - 35.0) + 100.0 * (index % 3)


def _starts(index, asked, steps_from):
    return asked - steps_from > 10.0 * ((index * 7) % 10) / 10


def _with_peaks(steps_from=None, count=400, steps=(3000.0,)):
    rows = _rows(count)
    for index, row in enumerate(rows):
        told = 15.0 - 40.0 * ((index * 11) % count) / count
        peak = _compressor_peak(index, told)
        power = row["power"]
        if steps_from is not None and _starts(index, _identity(told), steps_from):
            step = steps[index % len(steps)]
            power = peak + step / 2
            peak += step
        row |= {"told": told, "peak": peak, "power": power}
    return rows


def test_power_steps_above_the_compressor_teach_where_the_add_on_starts():
    learned = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)

    assert learned.addon_source == "power"
    assert learned.addon_levels == pytest.approx((3000.0,), rel=0.05)
    assert learned.addon_knee == pytest.approx(42.0, abs=2.0)
    assert learned.addon_rate > 0
    assert learned.addon_quarters >= 8
    assert learned.addon_power(learned.addon_knee - 1.0) == 0.0
    assert learned.addon_power(50.0) > learned.addon_power(46.0) > 0.0


def test_the_step_is_found_past_a_tail_of_higher_compressor_peaks():
    rows = _with_peaks(steps_from=42.0, steps=(2000.0,))
    ran = sum(1 for row in rows if row["peak"] > 5000.0)
    for index, row in enumerate(rows):
        row["peak"] += 150.0 * math.sin(index * 1.3)
        if index % 9 == 0:
            row["peak"] += 300.0 + 1200.0 * ((index * 5) % 7) / 7

    learned = fit_electricity(rows, WATER, _identity)

    assert learned.addon_source == "power"
    assert learned.addon_quarters == ran
    assert learned.addon_knee == pytest.approx(42.0, abs=2.0)


TAIL = [float(watts) for watts in range(350, 1501, 50) for _ in range(10)]


@pytest.mark.parametrize(
    ("above", "found"),
    [
        ([2000.0] * 8, (300.0, 2000.0)),
        ([2000.0] * 7, None),
        ([710.0] * 40, (300.0, 710.0)),
        ([690.0] * 40, None),
        (TAIL + [2200.0] * 9, (1500.0, 2200.0)),
        (TAIL + [2100.0] * 9, None),
        (TAIL + [2000.0] * 8 + [2600.0] * 40, (1500.0, 2600.0)),
        (TAIL + [2000.0] * 9 + [2600.0] * 40, None),
    ],
    ids=[
        "enough quarters",
        "too few quarters",
        "wider than the noise",
        "within the noise",
        "wide for its size",
        "narrow for its size",
        "a few strays",
        "too many strays",
    ],
)
def test_a_gap_in_the_power_is_wide_and_has_enough_quarters_above_it(above, found):
    assert _gap(np.array(above), 100.0) == found


def test_a_level_has_a_few_quarters_and_a_gap_around_it():
    above = np.array([3000.0] * 20 + [3390.0] * 20 + [4500.0] * 3 + [6000.0] * 2)

    assert _levels(above, 100.0) == (3195.0, 4500.0)


@pytest.mark.parametrize(("coldest_run", "found"), [(40.0, False), (41.0, True)])
def test_a_start_must_explain_the_power_of_the_add_on(coldest_run, found):
    asked = np.linspace(30.0, 50.0, 81)
    extra = np.where(asked < coldest_run, 1000.0, 0.0)

    assert (_knee(asked, extra, extra > 0) is not None) is found


def test_two_sizes_of_power_step_are_two_levels():
    rows = _with_peaks(steps_from=42.0, steps=(3000.0, 6000.0))

    learned = fit_electricity(rows, WATER, _identity)

    assert learned.addon_levels == pytest.approx((3000.0, 6000.0), rel=0.05)


def test_without_steps_above_the_compressor_no_add_on_is_learned():
    learned = fit_electricity(_with_peaks(), WATER, _identity)

    assert learned.ceiling is not None
    assert learned.addon_source is None
    assert learned.addon_knee is None
    assert learned.addon_quarters == 0
    assert learned.addon_power(55.0) == 0.0


def test_power_that_rises_without_a_gap_is_not_taken_for_an_add_on():
    rows = _with_peaks()
    for index, row in enumerate(rows):
        speed = ((index * 37) % len(rows)) / len(rows)
        row["peak"] = 1200.0 + 3800.0 * speed**3 + 40.0 * (index % 3)

    learned = fit_electricity(rows, WATER, _identity)

    assert learned.ceiling is not None
    assert learned.addon_source is None
    assert learned.addon_knee is None
    assert learned.addon_levels == ()


def test_with_the_search_turned_off_the_power_teaches_no_add_on():
    rows = _with_peaks(steps_from=42.0)

    learned = fit_electricity(rows, WATER, _identity, Addon(detect=False))

    assert learned.source != "assumed"
    assert learned.ceiling is None
    assert learned.addon_source is None
    assert learned.addon_knee is None


def test_without_five_minute_peaks_nothing_is_learned_about_the_add_on():
    rows = [row | {"peak": None} for row in _with_peaks(steps_from=42.0)]

    learned = fit_electricity(rows, WATER, _identity)

    assert learned.ceiling is None
    assert learned.addon_knee is None


def _with_heaters(watts=(3000.0, 6000.0), steps_from=42.0, rare=None):
    rows = _with_peaks()
    for index, row in enumerate(rows):
        shares = [0.0] * len(watts)
        if _starts(index, _identity(row["told"]), steps_from):
            heater = index % len(watts)
            if heater == rare and index % 40 != rare:
                heater = 0
            shares[heater] = 0.5 if index % 4 == 0 else 1.0
        drawn = sum(share * heater for share, heater in zip(shares, watts, strict=True))
        if drawn:
            row["power"] = row["peak"] + drawn
            row["peak"] += max(
                heater for share, heater in zip(shares, watts, strict=True) if share
            )
        row |= {"heaters": shares, "addon": sum(shares)}
    return rows


def test_each_heater_entity_gets_the_power_the_meter_shows_for_it():
    rows = _with_heaters()

    learned = fit_electricity(rows, WATER, _identity, Addon(heaters=2))

    assert learned.addon_source == "entity"
    assert learned.heater_watts == pytest.approx((3000.0, 6000.0), rel=0.05)
    assert learned.addon_levels == ()
    assert learned.addon_quarters == sum(1 for row in rows if row["addon"])
    assert learned.addon_knee == pytest.approx(42.0, abs=2.5)
    assert learned.addon_power(50.0) > learned.addon_power(46.0) > 0.0


def test_a_heater_that_has_run_in_few_quarters_has_no_power_yet():
    learned = fit_electricity(_with_heaters(rare=1), WATER, _identity, Addon(heaters=2))

    assert learned.heater_watts[0] == pytest.approx(3000.0, rel=0.05)
    assert learned.heater_watts[1] is None
    assert learned.addon_knee is not None


def test_with_heater_entities_only_they_say_when_the_add_on_ran():
    rows = [
        row | {"addon": 0.0, "heaters": [0.0]} for row in _with_peaks(steps_from=42.0)
    ]

    learned = fit_electricity(rows, WATER, _identity, Addon(heaters=1))

    assert learned.addon_source == "entity"
    assert learned.heater_watts == (None,)
    assert learned.addon_quarters == 0
    assert learned.addon_knee is None
    assert learned.addon_power(55.0) == 0.0


def test_heater_entities_without_any_reading_teach_nothing():
    learned = fit_electricity(
        _with_peaks(steps_from=42.0), WATER, _identity, Addon(heaters=2)
    )

    assert learned.addon_source == "entity"
    assert learned.heater_watts == (None, None)
    assert learned.addon_knee is None


def _mild(rows, warmest=40.0):
    return [row for row in rows if _identity(row["told"]) < warmest]


def test_a_mild_spell_does_not_forget_where_the_add_on_starts():
    known = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)

    mild = fit_electricity(_mild(_with_peaks()), WATER, _identity, Addon(known=known))
    unknown = fit_electricity(_mild(_with_peaks()), WATER, _identity)

    assert unknown.addon_knee is None
    assert mild.addon_source == "power"
    assert (mild.addon_knee, mild.addon_rate) == (known.addon_knee, known.addon_rate)
    assert mild.addon_levels == known.addon_levels
    assert mild.addon_quarters == 0
    assert mild.addon_kept
    assert not known.addon_kept
    assert Electricity.from_dict(mild.as_dict()) == mild


def test_cold_quarters_without_the_add_on_forget_where_it_started():
    known = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)

    learned = fit_electricity(_with_peaks(), WATER, _identity, Addon(known=known))

    assert learned.addon_knee is None
    assert learned.addon_source is None
    assert not learned.addon_kept


def test_a_newly_learned_start_replaces_the_one_kept():
    known = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)

    learned = fit_electricity(
        _with_peaks(steps_from=46.0), WATER, _identity, Addon(known=known)
    )

    assert learned.addon_knee == pytest.approx(46.0, abs=2.0)
    assert not learned.addon_kept


def test_what_the_power_taught_is_not_kept_for_heater_entities():
    known = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)
    rows = [row | {"addon": 0.0, "heaters": [0.0]} for row in _mild(_with_peaks())]

    learned = fit_electricity(rows, WATER, _identity, Addon(heaters=1, known=known))

    assert learned.addon_source == "entity"
    assert learned.addon_knee is None


def test_a_start_saved_without_its_source_is_not_kept():
    known = Electricity(addon_knee=42.0, addon_rate=300.0)

    learned = fit_electricity(
        _mild(_with_peaks()), WATER, _identity, Addon(known=known)
    )

    assert learned.addon_knee is None


def test_heater_entities_keep_their_start_and_power_through_a_mild_spell():
    known = fit_electricity(_with_heaters(), WATER, _identity, Addon(heaters=2))

    mild = fit_electricity(
        _mild(_with_heaters()), WATER, _identity, Addon(heaters=2, known=known)
    )
    fewer = fit_electricity(
        _mild(_with_heaters()), WATER, _identity, Addon(heaters=1, known=known)
    )

    assert mild.heater_watts == known.heater_watts
    assert (mild.addon_knee, mild.addon_rate) == (known.addon_knee, known.addon_rate)
    assert mild.addon_kept
    assert fewer.heater_watts == (None,)
    assert fewer.addon_knee is None


def test_heater_entities_that_stay_off_in_the_cold_forget_the_start():
    known = fit_electricity(_with_heaters(), WATER, _identity, Addon(heaters=2))
    rows = [row | {"addon": 0.0, "heaters": [0.0, 0.0]} for row in _with_peaks()]

    learned = fit_electricity(rows, WATER, _identity, Addon(heaters=2, known=known))

    assert learned.addon_knee is None
    assert learned.heater_watts == known.heater_watts


def test_the_learned_add_on_is_saved_and_restored():
    found = fit_electricity(_with_peaks(steps_from=42.0), WATER, _identity)
    told = fit_electricity(_with_heaters(rare=1), WATER, _identity, Addon(heaters=2))

    assert Electricity.from_dict(found.as_dict()) == found
    assert Electricity.from_dict(told.as_dict()) == told


def test_an_add_on_from_an_unknown_source_is_not_restored():
    saved = LEARNED.as_dict() | {"addon_source": "guess"}

    with pytest.raises(ValueError, match="add-on source"):
        Electricity.from_dict(saved)


def test_a_quarter_without_heater_switches_expects_the_learned_add_on():
    knee = replace(LEARNED, addon_knee=30.0, addon_rate=100.0)
    row = HEATING_ROW | {"addon": None, "told": 0.0}

    pump = expected_power(LEARNED, row, WATER, _identity)

    assert expected_power(knee, row, WATER, _identity) == pytest.approx(pump + 500.0)


def _with_compressor(rows):
    marked = []
    for index, row in enumerate(rows):
        stopped = index % 4 == 0
        marked.append(
            row
            | {
                "compressor": 0.0 if stopped else 1.0,
                "power": 120.0 + index % 3 if stopped else row["power"],
            }
        )
    return marked


def test_the_compressor_sensor_teaches_standby_and_running_power():
    rows = _with_compressor(_rows())
    fitted = fit_electricity(rows, WATER, _identity)

    assert fitted.standby == pytest.approx(121.0)
    running = [row["power"] for row in rows if row["compressor"] == 1.0]
    assert fitted.running == pytest.approx(float(np.median(running)))
    assert Electricity.from_dict(fitted.as_dict()) == fitted


def test_only_quarters_near_full_speed_teach_the_running_power():
    speeds = {0: (0.0, 100.0), 1: (0.3, 600.0), 2: (0.3, 600.0), 3: (1.0, 2000.0)}
    rows = []
    for index, row in enumerate(_rows()):
        speed, watts = speeds[index % 4]
        rows.append(row | {"compressor": speed, "power": watts + index % 5})

    fitted = fit_electricity(rows, WATER, _identity)

    assert fitted.standby == pytest.approx(102.0)
    assert fitted.running == pytest.approx(2002.0)


@pytest.mark.parametrize("key", ["hot_water", "addon"])
def test_hot_water_and_the_add_on_do_not_count_as_standby_or_running(key):
    rows = _with_compressor(_rows())
    plain = fit_electricity(rows, WATER, _identity)
    marked = [row | {key: 1.0, "power": 9000.0} for row in rows]

    fitted = fit_electricity(rows + marked, WATER, _identity)

    assert fitted.standby == plain.standby
    assert fitted.running == plain.running


def test_without_a_compressor_sensor_standby_is_not_known():
    fitted = fit_electricity(_rows(), WATER, _identity)

    assert fitted.standby is None
    assert fitted.running is None
