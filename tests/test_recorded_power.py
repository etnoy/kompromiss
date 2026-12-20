import pytest

from custom_components.kompromiss.repositories.recorded_power import (
    quarter_energy,
    quarter_peak,
    quarter_watts,
)

QUARTER = 900
START = 1_800_000_000 // QUARTER * QUARTER


def rows(*means, start=START):
    return [
        {"start": float(start + index * 300), "mean": mean}
        for index, mean in enumerate(means)
    ]


def test_five_minute_means_add_up_to_energy_per_quarter():
    energy = quarter_energy(
        {"sensor.heat_pump": rows(1.2, 1.2, 2.4, 0.0, 0.0, 0.6)},
        ["sensor.heat_pump"],
    )

    assert energy == {
        START: pytest.approx(0.4),
        START + QUARTER: pytest.approx(0.05),
    }


def test_phases_are_added_together():
    energy = quarter_energy(
        {
            "sensor.l1": rows(1.0, 1.0, 1.0),
            "sensor.l2": rows(0.5, 0.5, 0.5),
            "sensor.l3": rows(0.25, 0.25, 0.25),
        },
        ["sensor.l1", "sensor.l2", "sensor.l3"],
    )

    assert energy == {START: pytest.approx(0.4375)}


def test_a_quarter_counts_only_when_every_sensor_covers_all_of_it():
    energy = quarter_energy(
        {
            "sensor.l1": rows(1.0, 1.0, 1.0, 1.0, 1.0, 1.0),
            "sensor.l2": rows(1.0, None, 1.0, 1.0, 1.0)
            + rows(1.0, start=START + QUARTER + 600),
        },
        ["sensor.l1", "sensor.l2"],
    )

    assert energy == {START + QUARTER: pytest.approx(0.5)}


def test_a_sensor_without_statistics_leaves_nothing():
    assert (
        quarter_energy({"sensor.l1": rows(1.0, 1.0, 1.0)}, ["sensor.l1", "sensor.l2"])
        == {}
    )
    assert quarter_energy({}, []) == {}


def test_the_peak_is_the_highest_five_minutes_of_a_quarter_in_watts():
    peaks = quarter_peak(
        {"sensor.heat_pump": rows(1.2, 6.4, 2.4, 0.1, 0.1, 0.1)},
        ["sensor.heat_pump"],
    )

    assert peaks == {
        START: pytest.approx(6400.0),
        START + QUARTER: pytest.approx(100.0),
    }


def test_the_peak_adds_the_phases_five_minutes_at_a_time():
    peaks = quarter_peak(
        {
            "sensor.l1": rows(1.0, 3.0, 1.0),
            "sensor.l2": rows(2.0, 0.5, 0.5),
        },
        ["sensor.l1", "sensor.l2"],
    )

    assert peaks == {START: pytest.approx(3500.0)}


def test_a_peak_counts_only_when_every_sensor_covers_the_whole_quarter():
    peaks = quarter_peak(
        {
            "sensor.l1": rows(1.0, 1.0, 1.0, 1.0, 1.0, 1.0),
            "sensor.l2": rows(1.0, None, 1.0, 1.0, 1.0, 1.0),
        },
        ["sensor.l1", "sensor.l2"],
    )

    assert peaks == {START + QUARTER: pytest.approx(2000.0)}
    assert quarter_peak({}, []) == {}


def test_each_phase_keeps_its_own_mean_watts_per_whole_quarter():
    watts = quarter_watts(
        {
            "sensor.l1": rows(1.2, 1.2, 2.4, 0.3),
            "sensor.l2": rows(0.0, 0.0, 0.0),
        },
        ["sensor.l1", "sensor.l2", "sensor.l3"],
    )

    assert watts == {
        "sensor.l1": {START: pytest.approx(1600.0)},
        "sensor.l2": {START: 0.0},
        "sensor.l3": {},
    }
