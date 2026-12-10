import pytest

from custom_components.kompromiss.repositories.recorded_power import quarter_energy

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
