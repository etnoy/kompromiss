"""The history of what Kompromiss measured, sent and expected."""

import pytest

from custom_components.kompromiss.history import (
    BUCKET,
    RETENTION,
    PlanHistory,
    Sample,
    accuracy,
    history_store,
)

# A quarter hour on the clock, so buckets line up with the test's times.
START = 1_800_000_000.0
STEP = 900.0
HOUR = 3600.0


def sample(history, now, indoor=20.0, plan=None, paused=False, **values):
    history.record(
        now,
        Sample(
            indoor=indoor,
            outdoor=values.get("outdoor", -2.0),
            told=values.get("told", 5.0),
            power=values.get("power", 3000.0),
            price=values.get("price"),
            paused=paused,
        ),
        plan=plan,
        time_step=STEP,
    )


def rising(start=20.0, steps=40, per_step=0.1):
    """A plan that warms the house by `per_step` degrees each step."""
    return [start + per_step * step for step in range(steps)]


def test_a_bucket_reports_the_mean_of_its_samples():
    history = PlanHistory()
    sample(history, START + 60, indoor=20.0, told=4.0)
    sample(history, START + 600, indoor=21.0, told=6.0)

    (row,) = history.rows(START + 800, 0.1)

    assert row["indoor"] == pytest.approx(20.5)
    assert row["told"] == pytest.approx(5.0)
    assert row["outdoor"] == pytest.approx(-2.0)
    assert row["price"] is None
    assert row["paused"] is False
    # The current bucket ends now.
    assert row["end"].startswith("2027-01-15T08:13:20")


def test_buckets_without_readings_are_empty_so_charts_break_there():
    history = PlanHistory()
    sample(history, START)
    sample(history, START + 3 * BUCKET)

    rows = history.rows(START + 3 * BUCKET + 1, 1)

    indoor = [row["indoor"] for row in rows]
    assert indoor[-4:] == [20.0, None, None, 20.0]


def test_a_paused_sample_marks_its_bucket():
    history = PlanHistory()
    sample(history, START)
    sample(history, START + 60, paused=True)

    assert history.rows(START + 120, 0.1)[-1]["paused"] is True


def test_the_forecast_comes_from_the_plan_made_a_lead_earlier():
    history = PlanHistory()
    sample(history, START, plan=rising())

    # Three hours on is twelve steps, a quarter hour later a little more.
    assert history.predicted(START + 3 * HOUR, 3 * HOUR) == pytest.approx(21.2)
    assert history.predicted(START + 3 * HOUR + 450, 3 * HOUR) == pytest.approx(21.25)


def test_only_the_first_plan_of_a_bucket_is_kept():
    history = PlanHistory()
    sample(history, START, plan=rising(20.0))
    sample(history, START + 300, plan=rising(25.0))

    assert history.predicted(START + HOUR + 300, HOUR) == pytest.approx(20.4 + 1 / 30)


def test_no_forecast_past_the_plan_or_across_a_gap():
    history = PlanHistory()
    sample(history, START, plan=rising(steps=8))

    # The plan reaches seven steps ahead.
    assert history.predicted(START + 7 * STEP, 7 * STEP) == pytest.approx(20.7)
    assert history.predicted(START + 8 * STEP, 8 * STEP) is None
    # The last plan was made two hours before the hour that forecasts from.
    assert history.predicted(START + 3 * HOUR, HOUR) is None
    # Nothing was planned before START.
    assert history.predicted(START + HOUR, 2 * HOUR) is None


def test_plans_made_while_paused_are_not_forecasts():
    history = PlanHistory()
    sample(history, START, plan=rising(), paused=True)

    assert history.predicted(START + HOUR, HOUR) is None


def test_rows_carry_a_forecast_for_each_lead():
    history = PlanHistory()
    for step in range(30):
        # Each plan reaches five hours ahead.
        sample(history, START + step * BUCKET, plan=rising(steps=21))

    row = history.rows(START + 29 * BUCKET + 60, 0.1)[-1]

    # Every plan starts at 20 °C, so a lead of n hours forecasts 20 + 0.4n.
    assert row["predicted"]["1"] == pytest.approx(20.4 + 0.1 * 60 / 2 / STEP)
    assert row["predicted"]["3"] == pytest.approx(21.2 + 0.1 * 60 / 2 / STEP)
    assert row["predicted"]["6"] is None


def test_accuracy_compares_measured_with_forecast():
    rows = [
        {"indoor": 21.0, "predicted": {"1": 20.5, "3": None, "6": None}},
        {"indoor": 20.0, "predicted": {"1": 20.5, "3": 21.0, "6": None}},
        {"indoor": None, "predicted": {"1": 20.5, "3": 21.0, "6": None}},
    ]

    by_lead = {item["lead"]: item for item in accuracy(rows)}

    assert by_lead[1] == {"lead": 1, "count": 2, "bias": 0.0, "mean_abs": 0.5}
    assert by_lead[3] == {"lead": 3, "count": 1, "bias": -1.0, "mean_abs": 1.0}
    assert by_lead[6] == {"lead": 6, "count": 0, "bias": None, "mean_abs": None}


def test_supply_is_averaged_over_the_time_each_reading_held():
    history = PlanHistory()
    history.record_supply(START, 30.0)
    history.record_supply(START + 600, 40.0)

    first, current = history.rows(START + BUCKET + 300, 0.25)

    # 30 °C for ten minutes, then 40 °C for five, however often it reported.
    assert first["supply"] == pytest.approx((30 * 600 + 40 * 300) / 900)
    # The reading held now counts up to now.
    assert current["supply"] == pytest.approx(40.0)


def test_an_unavailable_supply_sensor_breaks_the_line():
    history = PlanHistory()
    history.record_supply(START, 30.0)
    history.record_supply(START + 300, None)

    rows = history.rows(START + 2 * BUCKET + 60, 0.5)

    assert [row["supply"] for row in rows] == [pytest.approx(30.0), None, None]


def test_old_history_is_dropped():
    history = PlanHistory()
    sample(history, START, plan=rising())
    later = START + RETENTION + 8 * HOUR
    sample(history, later)

    rows = history.rows(later, 100)

    # Asking for more than is kept gives what is kept.
    assert len(rows) == RETENTION // BUCKET
    assert history.predicted(START + HOUR, HOUR) is None


async def test_history_survives_a_restart(hass):
    history = PlanHistory(history_store(hass, "entry"))
    sample(history, START, plan=rising(), price=1.5)
    history.record_supply(START, 35.0)
    history.record_supply(START + 30, None)
    await history.async_save()

    restored = PlanHistory(history_store(hass, "entry"))
    await restored.async_load()

    assert restored.rows(START + 60, 0.1) == history.rows(START + 60, 0.1)
    assert restored.rows(START + 60, 0.1)[-1]["supply"] == pytest.approx(35.0)
    assert restored.predicted(START + HOUR, HOUR) == pytest.approx(20.4)


async def test_history_that_does_not_load_starts_over(hass):
    store = history_store(hass, "entry")
    await store.async_save({"buckets": {"x": {}}, "plans": []})

    history = PlanHistory(store)
    await history.async_load()

    assert history.rows(START + 60, 0.1)[0]["indoor"] is None
