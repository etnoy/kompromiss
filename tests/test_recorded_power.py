from types import SimpleNamespace
from unittest.mock import patch

import pytest
from homeassistant.exceptions import HomeAssistantError
from sqlalchemy.exc import OperationalError

from custom_components.kompromiss.models import RecordedPower
from custom_components.kompromiss.repositories.recorded_power import (
    RecordedPowerRepository,
    quarter_energy,
    quarter_peak,
    quarter_watts,
)

REPOSITORIES = "custom_components.kompromiss.repositories"
QUARTER = 900
START = 1_800_000_000 // QUARTER * QUARTER


def rows(*means, start=START):
    return [
        {"start": float(start + index * 300), "mean": mean}
        for index, mean in enumerate(means)
    ]


async def read(hass, statistics):
    hass.config.components.add("recorder")
    with (
        patch(f"{REPOSITORIES}.recorded_power.statistics_during_period", statistics),
        patch(
            f"{REPOSITORIES}.recorder.get_instance",
            return_value=SimpleNamespace(
                async_add_executor_job=hass.async_add_executor_job
            ),
        ),
    ):
        return await RecordedPowerRepository(hass).async_quarter_power(
            ["sensor.heat_pump"], START, START + QUARTER
        )


async def test_the_recorded_power_is_read_in_kilowatts_every_five_minutes(hass):
    asked = []

    def statistics(_hass, start, end, *options):
        asked.append((start.timestamp(), end.timestamp(), *options))
        return {"sensor.heat_pump": rows(1.2, 6.0, 2.4)}

    recorded = await read(hass, statistics)

    assert asked == [
        (
            START,
            START + QUARTER,
            {"sensor.heat_pump"},
            "5minute",
            {"power": "kW"},
            {"mean"},
        )
    ]
    assert recorded.energy == {START: pytest.approx(0.8)}
    assert recorded.peak == {START: pytest.approx(6000.0)}
    assert recorded.phases == {"sensor.heat_pump": {START: pytest.approx(3200.0)}}


@pytest.mark.parametrize(
    "error",
    [
        HomeAssistantError("not ready"),
        ValueError("bad range"),
        OperationalError("SELECT", {}, Exception("database is locked")),
    ],
)
async def test_a_failed_recorder_read_is_told_from_an_empty_one(hass, error):
    def fail(*_args):
        raise error

    assert await read(hass, fail) is None
    assert await read(hass, lambda *_args: {}) == RecordedPower(
        phases={"sensor.heat_pump": {}}
    )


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
