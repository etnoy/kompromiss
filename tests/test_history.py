import time
from datetime import UTC, timedelta, timezone

import pytest

from custom_components.kompromiss import const
from custom_components.kompromiss.history import (
    BUCKET,
    RETENTION,
    SPREAD,
    PlanHistory,
    Sample,
    accuracy,
    history_store,
    measured_savings,
)
from custom_components.kompromiss.models import RecordedPower
from tests.helpers import INDOOR, OUTDOOR, async_fire_time_changed, mock_entry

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
            heat=values.get("heat", 50.0),
            price=values.get("price"),
            paused=paused,
            reported=values.get("reported"),
            emitter=values.get("emitter"),
            disturbance=values.get("disturbance"),
            supply_status=values.get("supply_status"),
            reported_status=values.get("reported_status"),
        ),
        plan=plan,
        time_step=STEP,
    )


def rising(start=20.0, steps=40, per_step=0.1):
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

    assert history.predicted(START + 7 * STEP, 7 * STEP) == pytest.approx(20.7)
    assert history.predicted(START + 8 * STEP, 8 * STEP) is None
    assert history.predicted(START + 3 * HOUR, HOUR) is None
    assert history.predicted(START + HOUR, 2 * HOUR) is None


def test_plans_made_while_paused_are_not_forecasts():
    history = PlanHistory()
    sample(history, START, plan=rising(), paused=True)

    assert history.predicted(START + HOUR, HOUR) is None


def test_rows_carry_a_forecast_for_each_lead():
    history = PlanHistory()
    for step in range(30):
        sample(history, START + step * BUCKET, plan=rising(steps=21))

    row = history.rows(START + 29 * BUCKET + 60, 0.1)[-1]

    assert row["predicted"]["1"] == pytest.approx(20.4 + 0.1 * 60 / 2 / STEP)
    assert row["predicted"]["3"] == pytest.approx(21.2 + 0.1 * 60 / 2 / STEP)
    assert row["predicted"]["6"] is None


def test_a_plan_made_a_little_into_its_quarter_forecasts_six_hours_ahead():
    history = PlanHistory()
    for quarter in range(33):
        sample(history, START + quarter * BUCKET + 60, plan=rising())

    row = history.rows(START + 33 * BUCKET, 0.1)[-1]

    assert row["predicted"]["6"] == pytest.approx(22.4 + 0.1 * 390 / STEP)


def test_accuracy_compares_measured_with_forecast():
    rows = [
        {"indoor": 21.0, "predicted": {"1": 20.5, "3": None, "6": None}},
        {"indoor": 20.0, "predicted": {"1": 20.5, "3": 21.0, "6": None}},
        {"indoor": None, "predicted": {"1": 20.5, "3": 21.0, "6": None}},
    ]

    by_lead = {item["lead"]: item for item in accuracy(rows)}

    assert by_lead[1] | {"no_change_mean_abs": None, "skill": None} == {
        "lead": 1,
        "count": 2,
        "bias": 0.0,
        "mean_abs": 0.5,
        "no_change_mean_abs": None,
        "skill": None,
    }
    assert by_lead[3]["bias"] == -1.0
    assert by_lead[3]["mean_abs"] == 1.0
    assert by_lead[6]["count"] == 0
    assert by_lead[6]["mean_abs"] is None


def test_skill_compares_the_forecast_with_assuming_no_change():
    rows = [
        {
            "indoor": 20.0 + 0.1 * index,
            "predicted": {
                "1": 20.0 + 0.1 * index - 0.1 if index >= 4 else None,
                "3": None,
                "6": None,
            },
        }
        for index in range(12)
    ]

    (hour, *_rest) = accuracy(rows)

    assert hour["mean_abs"] == pytest.approx(0.1)
    assert hour["no_change_mean_abs"] == pytest.approx(0.4)
    assert hour["skill"] == pytest.approx(0.75)


def test_supply_is_averaged_over_the_time_each_reading_held():
    history = PlanHistory()
    history.record_supply(START, 30.0)
    history.record_supply(START + 600, 40.0)

    first, current = history.rows(START + BUCKET + 300, 0.25)

    assert first["supply"] == pytest.approx((30 * 600 + 40 * 300) / 900)
    assert current["supply"] == pytest.approx(40.0)


def test_the_heating_setpoint_is_averaged_like_the_supply():
    history = PlanHistory()
    history.record_setpoint(START, 40.0)
    history.record_supply(START, 38.0)
    history.record_setpoint(START + 300, 46.0)

    first, current = history.rows(START + BUCKET + 300, 0.25)

    assert first["setpoint"] == pytest.approx((40 * 300 + 46 * 600) / 900)
    assert first["supply"] == pytest.approx(38.0)
    assert current["setpoint"] == pytest.approx(46.0)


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

    rows = history.rows(later, RETENTION / HOUR + 100)

    assert len(rows) == RETENTION // BUCKET
    assert min(map(int, history._serialize()["buckets"])) >= later - RETENTION
    assert history.predicted(START + HOUR, HOUR) is None


async def test_history_survives_a_restart(hass):
    history = PlanHistory(history_store(hass, "entry"))
    sample(
        history,
        START,
        plan=rising(),
        price=1.5,
        reported=5.5,
        emitter=24.0,
        disturbance=0.1,
        supply_status="following",
        reported_status="matching",
    )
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


def test_a_bucket_keeps_the_checks_and_the_filter_estimates():
    history = PlanHistory()
    sample(
        history,
        START + 60,
        reported=4.0,
        emitter=24.0,
        disturbance=0.2,
        supply_status="following",
        reported_status="matching",
    )
    sample(
        history,
        START + 300,
        reported=6.0,
        emitter=25.0,
        disturbance=0.4,
        supply_status="warmer",
        reported_status="matching",
    )
    sample(history, START + 600, supply_status="following")

    (row,) = history.rows(START + 800, 0.1)

    assert row["reported"] == pytest.approx(5.0)
    assert row["emitter"] == pytest.approx(24.5)
    assert row["disturbance"] == pytest.approx(0.3)
    assert row["supply_status"] == ["following", "warmer"]
    assert row["reported_status"] == ["matching"]


def test_rows_without_checks_have_nulls():
    history = PlanHistory()
    sample(history, START)

    (row,) = history.rows(START + 60, 0.01)

    assert row["reported"] is None
    assert row["emitter"] is None
    assert row["supply_status"] is None
    assert row["reported_status"] is None


async def test_history_saved_before_the_checks_were_kept_still_loads(hass):
    store = history_store(hass, "entry")
    await store.async_save(
        {
            "buckets": {
                str(int(START)): {
                    "paused": False,
                    "indoor": [41.0, 2],
                    "supply": [35.0 * 600, 600.0],
                }
            },
            "plans": [],
        }
    )

    history = PlanHistory(store)
    await history.async_load()
    (row,) = history.rows(START + 600, 0.1)

    assert row["indoor"] == pytest.approx(20.5)
    assert row["supply"] == pytest.approx(35.0)
    assert row["reported"] is None
    assert row["supply_status"] is None
    assert row["emitter"] is None


def test_return_is_kept_apart_from_the_supply():
    history = PlanHistory()
    history.record_supply(START, 38.0)
    history.record_return(START, 33.0)

    (row,) = history.rows(START + 600, 0.1)

    assert row["supply"] == pytest.approx(38.0)
    assert row["return"] == pytest.approx(33.0)
    assert history.columns(START + 600)["return"][-1] == pytest.approx(33.0)


def test_a_replaced_sensor_is_forgotten():
    history = PlanHistory()
    history.record_supply(START, 38.0)
    history.record_return(START, 33.0)

    history.forget_supply()
    history.record_supply(START + 2 * BUCKET, 40.0)
    rows = history.rows(START + 2 * BUCKET + 60, 0.5)

    assert [row["supply"] for row in rows] == [None, None, pytest.approx(40.0)]
    assert [row["return"] for row in rows] == [pytest.approx(33.0)] * 3


def test_power_tank_and_hot_water_are_kept_per_quarter():
    history = PlanHistory()
    history.record_power(START, 1200.0)
    history.record_power(START + 450, 0.0)
    history.record_tank(START, 48.0)
    history.record(
        START + 60,
        Sample(
            indoor=20.0,
            outdoor=-2.0,
            told=5.0,
            heat=50.0,
            price=None,
            paused=False,
            hot_water=0.25,
            covered=60.0,
        ),
    )

    (row,) = history.rows(START + 900, 0.1)

    assert row["power"] == pytest.approx(600.0)
    assert row["tank"] == pytest.approx(48.0)
    assert row["hot_water"] == pytest.approx(0.25)
    columns = history.columns(START + 900)
    assert columns["power"][-1] == pytest.approx(600.0)
    assert columns["tank"][-1] == pytest.approx(48.0)


def hot_water(history, now, share, covered, paused=False):
    history.record(
        now,
        Sample(
            indoor=20.0,
            outdoor=-2.0,
            told=5.0,
            heat=50.0,
            price=None,
            paused=paused,
            hot_water=share,
            covered=covered,
        ),
    )


def shares(history, now, hours):
    return [row["hot_water"] for row in history.rows(now, hours)]


def test_hot_water_recorded_on_a_quarter_boundary_belongs_to_the_quarter_before():
    history = PlanHistory()

    hot_water(history, START + BUCKET, 0.8, BUCKET)

    before, after = history.rows(START + BUCKET + 60, 0.25)
    assert before["hot_water"] == pytest.approx(0.8)
    assert before["indoor"] is None
    assert after["hot_water"] is None
    assert after["indoor"] == pytest.approx(20.0)
    assert history.columns(START + BUCKET + 60)["hot_water"][-2:] == [0.8, None]


def test_hot_water_recorded_mid_quarter_is_split_by_the_seconds_in_each_quarter():
    history = PlanHistory()

    hot_water(history, START + 300, 1.0, BUCKET)
    hot_water(history, START + 300 + BUCKET, 0.0, BUCKET)

    assert shares(history, START + 2 * BUCKET, 0.75) == pytest.approx([1.0, 1 / 3, 0.0])


def test_a_short_interval_of_hot_water_weighs_less_than_a_long_one():
    history = PlanHistory()

    hot_water(history, START + 60, 1.0, 60.0)
    hot_water(history, START + BUCKET, 0.0, BUCKET - 60.0)

    assert shares(history, START + BUCKET, 0.25) == pytest.approx([60 / BUCKET])


def test_a_long_interval_of_hot_water_is_kept_to_the_end_of_it():
    history = PlanHistory()

    hot_water(history, START + 300, 0.5, 4 * HOUR)

    kept = SPREAD // BUCKET + 1
    assert shares(history, START + 600, 5) == [None] * (21 - kept) + [0.5] * kept


async def test_hot_water_from_long_ago_makes_no_quarters_to_keep(hass):
    store = history_store(hass, "entry")
    history = PlanHistory(store)

    hot_water(history, START + 300, 0.5, 2.0 * RETENTION)
    hot_water(history, START + 600, 0.5, float("inf"))
    await history.async_save()

    saved = await store.async_load()
    assert sorted(float(start) for start in saved["buckets"]) == [
        START - SPREAD,
        START - BUCKET,
        START,
    ]


@pytest.mark.parametrize(
    ("share", "covered"),
    [(None, BUCKET), (0.5, 0.0), (0.5, -BUCKET), (float("nan"), BUCKET)],
)
def test_without_a_share_or_the_time_it_covers_nothing_is_known_of_hot_water(
    share, covered
):
    history = PlanHistory()

    hot_water(history, START + BUCKET, share, covered)

    assert shares(history, START + BUCKET + 60, 0.25) == [None, None]


def test_hot_water_while_paused_is_kept_in_the_quarter_it_ran_in():
    history = PlanHistory()

    hot_water(history, START + BUCKET, 1.0, BUCKET, paused=True)

    before, after = history.rows(START + BUCKET + 60, 0.25)
    assert (before["hot_water"], before["paused"]) == (1.0, False)
    assert (after["hot_water"], after["paused"]) == (None, True)


async def test_hot_water_survives_a_restart(hass):
    history = PlanHistory(history_store(hass, "entry"))
    hot_water(history, START + 300, 1.0, BUCKET)
    hot_water(history, START + 300 + BUCKET, 0.25, BUCKET)
    await history.async_save()

    restored = PlanHistory(history_store(hass, "entry"))
    await restored.async_load()
    hot_water(restored, START + 2 * BUCKET, 0.25, 600.0)
    hot_water(history, START + 2 * BUCKET, 0.25, 600.0)

    assert shares(restored, START + 2 * BUCKET, 0.75) == pytest.approx([1.0, 0.5, 0.25])
    assert restored.rows(START + 2 * BUCKET, 0.75) == history.rows(
        START + 2 * BUCKET, 0.75
    )


async def test_hot_water_saved_as_the_mean_of_its_plans_still_loads(hass):
    store = history_store(hass, "entry")
    await store.async_save(
        {
            "buckets": {
                str(int(START)): {"paused": False, "hot_water": [1.5, 2]},
                str(int(START + BUCKET)): {"paused": False, "hot_water": [0.0, 1]},
            },
            "plans": [],
        }
    )

    history = PlanHistory(store)
    await history.async_load()

    assert shares(history, START + 2 * BUCKET, 0.5) == pytest.approx([0.75, 0.0])


SUPPLY = "sensor.supply"
HOT, HEATING = 75.0, 38.0


async def running(hass, freezer):
    freezer.move_to("2027-01-15T08:00:00+00:00")
    hass.states.async_set(OUTDOOR, "-2.0", {"device_class": "temperature"})
    hass.states.async_set(INDOOR, "20.5", {"device_class": "temperature"})
    hass.states.async_set(SUPPLY, str(HEATING), {"device_class": "temperature"})
    entry = mock_entry(
        **{const.PREDICTION_HORIZON: 8, const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY}
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return hass.data[const.DOMAIN][entry.entry_id]


async def supply_reads(hass, value):
    hass.states.async_set(SUPPLY, str(value), {"device_class": "temperature"})
    await hass.async_block_till_done()


async def next_quarter(hass, freezer):
    freezer.tick(timedelta(seconds=const.REPLAN_INTERVAL))
    async_fire_time_changed(hass)
    await hass.async_block_till_done(wait_background_tasks=True)


async def test_hot_water_between_two_plans_is_kept_in_the_quarter_it_ran_in(
    hass, freezer
):
    controller = await running(hass, freezer)
    await supply_reads(hass, HOT)
    await next_quarter(hass, freezer)
    await supply_reads(hass, HEATING)
    await next_quarter(hass, freezer)

    assert shares(controller.history, time.time(), 0.5) == [1.0, 0.0]


async def test_hot_water_is_kept_when_the_plan_after_it_fails(
    hass, freezer, monkeypatch
):
    controller = await running(hass, freezer)
    await supply_reads(hass, HOT)

    async def fail(_inputs):
        raise RuntimeError("no plan")

    monkeypatch.setattr(controller.planning.regulator, "async_plan", fail)
    await next_quarter(hass, freezer)

    assert controller.readiness()[-1]["status"] == "failed"
    assert shares(controller.history, time.time() + 60, 0.25) == [1.0, None]


async def test_hot_water_is_kept_while_kompromiss_is_paused(hass, freezer):
    controller = await running(hass, freezer)
    await controller.async_set_enabled(False)
    await supply_reads(hass, HOT)
    await next_quarter(hass, freezer)

    rows = controller.history.rows(time.time() + 60, 0.25)
    assert [row["hot_water"] for row in rows] == [1.0, None]
    assert [row["paused"] for row in rows] == [True, True]


async def test_hot_water_is_counted_once_and_not_spread_over_a_wait_for_readings(
    hass, freezer
):
    controller = await running(hass, freezer)
    await supply_reads(hass, HOT)
    hass.states.async_set(INDOOR, "unavailable")
    await hass.async_block_till_done()
    for _ in range(8):
        await next_quarter(hass, freezer)

    waiting = shares(controller.history, time.time(), 2)
    hass.states.async_set(INDOOR, "20.5", {"device_class": "temperature"})
    await hass.async_block_till_done(wait_background_tasks=True)

    assert waiting == [1.0, 1.0] + [None] * 6
    assert shares(controller.history, time.time(), 2) == (
        [1.0, 1.0] + [None] * 4 + [1.0, 1.0]
    )


def test_a_replaced_meter_or_tank_is_forgotten():
    history = PlanHistory()
    history.record_power(START, 900.0)
    history.record_tank(START, 48.0)

    history.forget_power()
    history.forget_tank()
    (row,) = history.rows(START + 600, 0.1)

    assert row["power"] is None
    assert row["tank"] is None


def test_each_heater_is_kept_as_the_share_of_the_quarter_it_was_on():
    history = PlanHistory()
    history.record_addon(START, 0.0, (0.0, 0.0))
    history.record_addon(START + 300, 1.0, (0.0, 1.0))
    history.record_addon(START + 750, 1.0, (1.0, None))

    (row,) = history.rows(START + 900, 0.1)

    assert row["addon"] == pytest.approx(600 / 900)
    assert row["heaters"] == [pytest.approx(150 / 900), pytest.approx(450 / 750)]
    columns = history.columns(START + 900)
    assert [heater[-1] for heater in columns["heaters"]] == [0.167, 0.6]


def test_without_add_on_heaters_a_quarter_has_none_to_show():
    history = PlanHistory()
    history.record_addon(START, None)

    (row,) = history.rows(START + 900, 0.1)

    assert row["addon"] is None
    assert row["heaters"] == []
    assert history.columns(START + 900)["heaters"] == []


def test_replaced_add_on_heaters_are_forgotten_one_by_one():
    history = PlanHistory()
    history.record_addon(START, 2.0, (1.0, 1.0))

    history.forget_addon()
    history.record_addon(START + 300, 0.0, (0.0,))
    (row,) = history.rows(START + 600, 0.1)

    assert row["addon"] == pytest.approx(0.0)
    assert row["heaters"] == [pytest.approx(0.0)]


async def test_each_heater_survives_a_restart(hass):
    history = PlanHistory(history_store(hass, "entry"))
    history.record_addon(START, 1.0, (0.0, 1.0))
    history.record_addon(START + 450, 1.0, (1.0, 0.0))
    history.rows(START + 900, 0.1)
    await history.async_save()

    restored = PlanHistory(history_store(hass, "entry"))
    await restored.async_load()
    (row,) = restored.rows(START + 900, 0.1)

    assert row["heaters"] == [pytest.approx(0.5), pytest.approx(0.5)]


def quarters(*pairs, start=START):
    return [
        (round(start) + index * BUCKET, price, used)
        for index, (price, used) in enumerate(pairs)
    ]


def metered(history, now, **values):
    return history.metering(now, **values)[0]


def priced_quarter(history, start, price, watts):
    history.record_power(start, watts)
    sample(history, start + 60, price=price)


def test_metered_quarters_pair_each_price_with_the_energy_used():
    history = PlanHistory()
    priced_quarter(history, START, 2.0, 1200.0)
    priced_quarter(history, START + BUCKET, 0.5, 2400.0)
    history.record_power(START + 2 * BUCKET, 0.0)

    quarters = metered(history, START + 2 * BUCKET + 300)

    assert quarters == [
        (START, pytest.approx(2.0), pytest.approx(0.3)),
        (START + BUCKET, pytest.approx(0.5), pytest.approx(0.6)),
    ]


def test_metering_leaves_out_quarters_without_a_price_or_power_and_the_current_one():
    history = PlanHistory()
    history.record_power(START, 1200.0)
    sample(history, START + 60)
    priced_quarter(history, START + BUCKET, 1.0, 1200.0)
    sample(history, START + 2 * BUCKET + 60, price=3.0)

    assert metered(history, START + 2 * BUCKET + 600) == [
        (START + BUCKET, pytest.approx(1.0), pytest.approx(0.3))
    ]


def test_metering_looks_back_only_a_week():
    history = PlanHistory()
    priced_quarter(history, START, 1.0, 1000.0)
    history.record_power(START + BUCKET, None)
    priced_quarter(history, START + 2 * HOUR, 1.5, 1000.0)
    history.record_power(START + 2 * HOUR + BUCKET, None)
    priced_quarter(history, START + 169 * HOUR, 2.0, 1000.0)

    now = START + 169 * HOUR + BUCKET
    assert [price for _, price, _ in metered(history, now)] == [
        pytest.approx(1.5),
        pytest.approx(2.0),
    ]


def test_metering_prefers_recorded_energy_and_fills_quarters_without_held_power():
    history = PlanHistory()
    sample(history, START + 60, price=1.0)
    priced_quarter(history, START + BUCKET, 2.0, 1200.0)
    priced_quarter(history, START + 2 * BUCKET, 3.0, 1200.0)
    history.record_power(START + 3 * BUCKET, None)

    recorded = {START: 0.5, START + BUCKET: 0.25}
    quarters = metered(history, START + 3 * BUCKET, recorded=recorded)

    assert quarters == [
        (START, pytest.approx(1.0), pytest.approx(0.5)),
        (START + BUCKET, pytest.approx(2.0), pytest.approx(0.25)),
        (START + 2 * BUCKET, pytest.approx(3.0), pytest.approx(0.3)),
    ]


def test_recorded_energy_fills_quarters_kompromiss_held_no_power_for():
    history = PlanHistory()
    sample(history, START + 60, price=1.0)
    priced_quarter(history, START + BUCKET, 2.0, 1200.0)

    recorded = {START: 0.5, START + BUCKET: 0.25}
    rows = history.rows(START + 2 * BUCKET, 0.5, recorded=recorded)

    assert [row["power"] for row in rows] == [
        pytest.approx(2000.0),
        pytest.approx(1200.0),
    ]
    assert history.rows(START + 2 * BUCKET, 0.5)[0]["power"] is None


def test_the_recorded_peak_of_each_quarter_is_kept_for_the_fit():
    history = PlanHistory()
    sample(history, START + 60, price=1.0)

    peaks = {START: 6100.0}
    rows = history.rows(START + 2 * BUCKET, 0.5, peaks=peaks)
    columns = history.columns(START + 2 * BUCKET, peaks=peaks)

    assert [row["peak"] for row in rows] == [pytest.approx(6100.0), None]
    assert columns["peak"][-2:] == [pytest.approx(6100.0), None]


def test_heating_in_cheap_quarters_saves_against_the_average_price():
    result = measured_savings(
        quarters((2.0, 0.3), (0.5, 0.6), (1.1, 0.0), (0.8, 0.1)), UTC
    )

    assert result["hours"] == 1.0
    assert result["energy"] == pytest.approx(1.0)
    assert result["cost"] == pytest.approx(0.98)
    assert result["average_price"] == pytest.approx(1.1)
    assert result["flat_cost"] == pytest.approx(1.1)
    assert result["saved"] == pytest.approx(0.12)
    assert result["share"] == pytest.approx(0.12 / 1.1)


def test_heating_in_dear_quarters_saves_less_than_nothing():
    result = measured_savings(quarters((2.0, 1.0), (0.5, 0.0)), UTC)

    assert result["saved"] == pytest.approx(-0.75)
    assert result["share"] == pytest.approx(-0.6)


def test_no_share_is_measured_when_the_average_price_is_not_positive():
    result = measured_savings(quarters((-0.5, 1.0), (0.1, 1.0)), UTC)

    assert result["share"] is None


def test_no_savings_are_measured_without_energy():
    assert measured_savings([], UTC) is None
    assert measured_savings(quarters((1.0, 0.0)), UTC) is None


def test_each_days_energy_is_priced_at_that_days_average():
    cold = quarters((3.0, 30.0), (1.0, 30.0), start=0)
    mild = quarters((1.5, 10.0), (0.5, 10.0), start=24 * HOUR)

    result = measured_savings(cold + mild, UTC)

    assert result["cost"] == pytest.approx(140.0)
    assert result["flat_cost"] == pytest.approx(140.0)
    assert result["saved"] == pytest.approx(0.0)
    assert result["average_price"] == pytest.approx(140.0 / 80.0)


def test_days_end_at_local_midnight():
    zone = timezone(timedelta(hours=2))
    evening = quarters((2.0, 1.0), start=21 * HOUR)
    night = quarters((1.0, 0.0), start=22 * HOUR)

    in_utc = measured_savings(evening + night, UTC)
    at_home = measured_savings(evening + night, zone)

    assert in_utc["saved"] == pytest.approx(-0.5)
    assert at_home["saved"] == pytest.approx(0.0)


DAY = 24 * HOUR
MIDNIGHT = START - START % DAY


def priced_days(history, first, count, prices=(2.0, 1.0)):
    for index in range(round(count * DAY / BUCKET)):
        start = first + index * BUCKET
        sample(history, start + 60, price=prices[index % len(prices)])


def energy(first, count, used=(0.25, 0.75)):
    return {
        round(first + index * BUCKET): used[index % len(used)]
        for index in range(round(count * DAY / BUCKET))
    }


def month(history, now, recorded=None):
    return metered(history, now, hours=RETENTION / HOUR, recorded=recorded)


def settle(history, now, recorded=None):
    history.ledger.settle(month(history, now, recorded), now, UTC)


def spend(history, now, recorded=None):
    return history.ledger.spend(month(history, now, recorded), now, UTC)


def by_date(spend):
    return {day["date"]: day for day in spend["days"]}


def test_a_settled_day_outlives_its_quarter_hours():
    history = PlanHistory()
    priced_days(history, MIDNIGHT - 0.5 * DAY, 3)
    now = MIDNIGHT + 2 * DAY - BUCKET
    recorded = energy(MIDNIGHT - 0.5 * DAY, 3)

    settle(history, now, recorded)
    later = by_date(spend(history, now + 40 * DAY))

    assert sorted(later) == ["2027-01-14", "2027-01-15"]
    assert later["2027-01-14"]["hours"] == 12.0
    day = later["2027-01-15"]
    assert day["hours"] == 24.0
    assert day["energy"] == pytest.approx(48.0)
    assert day["cost"] == pytest.approx(48 * 2.0 * 0.25 + 48 * 1.0 * 0.75)
    assert day["flat_cost"] == pytest.approx(1.5 * 48.0)
    assert (day["low"], day["mean"], day["high"]) == (1.0, 1.5, 2.0)
    assert day["quarters"] is None


def test_days_older_than_a_week_keep_what_was_settled():
    history = PlanHistory()
    priced_days(history, MIDNIGHT, 1)
    now = MIDNIGHT + DAY + BUCKET

    settle(history, now, energy(MIDNIGHT, 1, (0.5,)))
    settle(history, now, energy(MIDNIGHT, 1, (1.0,)))
    settle(history, now + 8 * DAY, energy(MIDNIGHT, 1, (2.0,)))

    day = by_date(spend(history, now + 8 * DAY))["2027-01-15"]
    assert day["energy"] == pytest.approx(96.0)


def test_spend_shows_today_so_far_and_the_quarter_hours_of_each_recent_day():
    history = PlanHistory()
    priced_days(history, MIDNIGHT, 1.5)
    now = MIDNIGHT + 1.5 * DAY
    recorded = energy(MIDNIGHT, 1.5)
    settle(history, now, recorded)

    result = spend(history, now, recorded)
    days = by_date(result)

    assert result["today"] == "2027-01-16"
    assert days["2027-01-16"]["start"] == MIDNIGHT + DAY
    assert days["2027-01-16"]["end"] == MIDNIGHT + 2 * DAY
    assert days["2027-01-16"]["hours"] == 12.0
    assert len(days["2027-01-16"]["quarters"]) == 48
    assert days["2027-01-15"]["quarters"][0] == [round(MIDNIGHT), 2.0, 0.25]
    assert len(days["2027-01-15"]["quarters"]) == 96


def test_the_first_day_the_history_only_half_holds_is_left_out():
    history = PlanHistory()
    priced_days(history, MIDNIGHT, 31.5)
    now = MIDNIGHT + 31.5 * DAY
    recorded = energy(MIDNIGHT, 31.5)

    settle(history, now, recorded)
    days = by_date(spend(history, now, recorded))

    assert "2027-01-16" not in days
    assert days["2027-01-17"]["hours"] == 24.0


async def test_settled_days_survive_a_restart(hass):
    history = PlanHistory(history_store(hass, "entry"))
    priced_days(history, MIDNIGHT, 1)
    now = MIDNIGHT + DAY + BUCKET
    settle(history, now, energy(MIDNIGHT, 1))
    await history.async_save()

    restored = PlanHistory(history_store(hass, "entry"))
    await restored.async_load()

    later = now + 40 * DAY
    assert spend(restored, later) == spend(history, later)
    assert len(spend(restored, later)["days"]) == 1
    assert spend(restored, later)["days"][0]["energy"] == pytest.approx(48.0)


def stuck_meter(history, first, quarters, watts=0.0, compressor=1.0, price=2.0):
    history.record_power(first - BUCKET, 2400.0)
    sample(history, first - BUCKET + 60, price=price)
    history.record_power(first - 1, watts)
    for index in range(quarters):
        start = first + index * BUCKET
        history.record_compressor(start, compressor)
        sample(history, start + 60, price=price)
    after = first + quarters * BUCKET
    priced_quarter(history, after, price, 1200.0)
    priced_quarter(history, after + BUCKET, price, 1600.0)
    return after + 2 * BUCKET


def test_a_meter_stuck_while_the_compressor_runs_is_left_out_of_the_cost():
    history = PlanHistory()
    now = stuck_meter(history, START, 8)

    quarters, stuck = history.metering(now)

    assert [start for start, _ in stuck] == [
        START - BUCKET + index * BUCKET for index in range(10)
    ]
    assert [start for start, _, _ in quarters] == [START + 9 * BUCKET]


def test_a_steady_meter_while_the_heat_pump_stands_still_counts():
    history = PlanHistory()
    now = stuck_meter(history, START, 8, watts=15.0, compressor=0.0)

    quarters, stuck = history.metering(now)

    assert stuck == []
    assert len(quarters) == 11


def test_a_meter_stuck_for_less_than_an_hour_counts():
    history = PlanHistory()
    now = stuck_meter(history, START, 3)

    assert history.metering(now)[1] == []


def test_supply_getting_warmer_shows_a_stuck_meter_without_a_compressor_sensor():
    history = PlanHistory()
    history.record_power(START - 1, 0.0)
    for index in range(6):
        start = START + index * BUCKET
        history.record_supply(start, 25.0 + 2.0 * index)
        sample(history, start + 60, price=1.0)
    history.record_power(START + 6 * BUCKET, 900.0)

    stuck = history.metering(START + 7 * BUCKET)[1]

    assert [start for start, _ in stuck] == [
        START + index * BUCKET for index in range(6)
    ]


def test_a_running_add_on_shows_a_stuck_meter_without_a_compressor_sensor():
    history = PlanHistory()
    history.record_power(START - 1, 0.0)
    for index in range(6):
        start = START + index * BUCKET
        history.record_addon(start, 1.0)
        sample(history, start + 60, price=1.0)
    history.record_power(START + 6 * BUCKET, 900.0)

    stuck = history.metering(START + 7 * BUCKET)[1]

    assert [start for start, _ in stuck] == [
        START + index * BUCKET for index in range(6)
    ]


def test_the_fit_and_the_charts_see_no_power_while_the_meter_is_stuck():
    history = PlanHistory()
    now = stuck_meter(history, START, 8)
    peaks = {START + 2 * BUCKET: 0.0}

    rows = history.rows(now, 4, peaks=peaks)
    columns = history.columns(now, peaks=peaks)

    stuck = [row for row in rows if row["meter_stuck"]]
    assert len(stuck) == 10
    assert all(row["power"] is None and row["peak"] is None for row in stuck)
    assert rows[-1]["power"] == pytest.approx(1600.0)
    assert sum(columns["meter_stuck"]) == 10


def test_a_day_the_meter_was_stuck_says_so_and_counts_no_energy():
    history = PlanHistory()
    now = stuck_meter(history, MIDNIGHT, 96)

    quarters, stuck = history.metering(now, hours=RETENTION / HOUR)
    history.ledger.settle(quarters, now, UTC, stuck)
    days = by_date(history.ledger.spend(quarters, now, UTC, stuck=stuck))

    day = days["2027-01-15"]
    assert day["hours"] == 0.0
    assert day["stuck"] == 24.0
    assert day["energy"] == 0.0
    assert (day["low"], day["mean"], day["high"]) == (2.0, 2.0, 2.0)
    assert days["2027-01-14"]["stuck"] == 0.25


def test_a_wrong_day_settled_before_is_measured_again_without_the_stuck_hours():
    history = PlanHistory()
    now = stuck_meter(history, MIDNIGHT, 96)
    quarters, stuck = history.metering(now, hours=RETENTION / HOUR)
    history.ledger.settle(quarters + [(round(MIDNIGHT), 2.0, 0.0)], now, UTC)

    history.ledger.settle(quarters, now, UTC, stuck)

    day = by_date(history.ledger.spend([], now + 40 * DAY, UTC))["2027-01-15"]
    assert day["hours"] == 0.0
    assert day["stuck"] == 24.0


def silent_meter(history, first, quarters, compressor=1.0, price=2.0):
    priced_quarter(history, first - BUCKET, price, 2400.0)
    history.record_power(first, None)
    for index in range(quarters):
        start = first + index * BUCKET
        history.record_compressor(start, compressor)
        sample(history, start + 60, price=price)
    after = first + quarters * BUCKET
    priced_quarter(history, after, price, 1200.0)
    priced_quarter(history, after + BUCKET, price, 1600.0)
    return after + 2 * BUCKET


def test_a_meter_without_a_reading_while_the_compressor_runs_is_left_out():
    history = PlanHistory()
    now = silent_meter(history, START, 2)

    quarters, stuck = history.metering(now)

    assert [start for start, _ in stuck] == [
        START - BUCKET + index * BUCKET for index in range(4)
    ]
    assert [start for start, _, _ in quarters] == [START + 3 * BUCKET]


def test_a_meter_without_a_reading_while_idle_is_only_unmeasured():
    history = PlanHistory()
    now = silent_meter(history, START, 2, compressor=0.0)

    quarters, stuck = history.metering(now)

    assert stuck == []
    assert [start for start, _, _ in quarters] == [
        START - BUCKET,
        START + 2 * BUCKET,
        START + 3 * BUCKET,
    ]


def test_quarters_before_the_meter_first_read_are_not_stuck():
    history = PlanHistory()
    for index in range(6):
        history.record_compressor(START + index * BUCKET, 1.0)
        sample(history, START + index * BUCKET + 60, price=2.0)
    priced_quarter(history, START + 6 * BUCKET, 2.0, 1200.0)

    assert history.metering(START + 8 * BUCKET)[1] == []


def test_a_meter_that_still_gives_no_reading_is_stuck_once_it_is_set():
    history = PlanHistory()
    priced_quarter(history, START, 2.0, 1200.0)
    history.record_power(START + BUCKET, None)
    for index in range(1, 4):
        history.record_compressor(START + index * BUCKET, 1.0)
        sample(history, START + index * BUCKET + 60, price=2.0)
    now = START + 4 * BUCKET + 60

    assert history.metering(now)[1] == []

    history.meter.use(("sensor.meter",), RecordedPower())
    assert [start for start, _ in history.metering(now)[1]] == [
        START + index * BUCKET for index in range(4)
    ]


def phase_history(history, quarters, level):
    for index in range(quarters):
        start = START + index * BUCKET
        history.record_compressor(start, 1.0)
        priced_quarter(history, start, 2.0, 1000.0 + 10.0 * index)
    moving = {START + index * BUCKET: 600.0 + 10.0 * index for index in range(quarters)}
    held = dict.fromkeys(moving, level)
    return moving, held


def test_one_stuck_phase_leaves_its_quarters_out():
    history = PlanHistory()
    moving, held = phase_history(history, 6, 412.5)
    history.meter.use(
        ("sensor.one", "sensor.two"),
        RecordedPower(phases={"sensor.one": moving, "sensor.two": held}),
    )

    quarters, stuck = history.metering(START + 6 * BUCKET + 60)

    assert [start for start, _ in stuck] == [
        START + index * BUCKET for index in range(6)
    ]
    assert quarters == []


def test_a_phase_at_zero_is_stuck_only_once_it_has_carried_the_heat_pump():
    history = PlanHistory()
    moving, held = phase_history(history, 6, 0.0)
    phases = {"sensor.one": moving, "sensor.two": held}
    history.meter.use(("sensor.one", "sensor.two"), RecordedPower(phases=phases))
    now = START + 6 * BUCKET + 60

    assert history.metering(now)[1] == []

    phases["sensor.two"] = held | {START - 4 * BUCKET: 1500.0}
    history.meter.use(("sensor.one", "sensor.two"), RecordedPower(phases=phases))
    assert len(history.metering(now)[1]) == 6


def test_one_phase_alone_is_not_checked_on_its_own():
    history = PlanHistory()
    _, held = phase_history(history, 6, 412.5)
    history.meter.use(("sensor.one",), RecordedPower(phases={"sensor.one": held}))

    assert history.metering(START + 6 * BUCKET + 60)[1] == []


def test_a_restart_finds_how_long_the_meter_has_held_its_value():
    history = PlanHistory()
    now = stuck_meter(history, START, 8) - 2 * BUCKET

    assert history.meter.held_since(None, 0.0, START + 7 * BUCKET + 60) == (
        START,
        True,
    )
    assert history.meter.held_since(None, 999.0, now) is None


def test_a_restart_finds_how_long_the_meter_has_given_no_reading():
    history = PlanHistory()
    silent_meter(history, START, 6)

    assert history.meter.held_since(None, None, START + 5 * BUCKET + 60) == (
        START,
        True,
    )


def test_a_restart_finds_a_phase_held_in_the_recorder_behind_its_lag():
    history = PlanHistory()
    moving, held = phase_history(history, 6, 412.5)
    history.meter.use(
        ("sensor.one", "sensor.two"),
        RecordedPower(phases={"sensor.one": moving, "sensor.two": held}),
    )

    found = history.meter.held_since("sensor.two", 412.5, START + 7 * BUCKET + 60)

    assert found == (START, True)
    assert history.meter.loaded("sensor.two")
    assert not history.meter.loaded("sensor.three")


def test_the_day_lists_its_stuck_quarters_and_their_prices():
    history = PlanHistory()
    now = silent_meter(history, MIDNIGHT, 2, price=5.0)
    quarters, stuck = history.metering(now)

    day = by_date(history.ledger.spend(quarters, now, UTC, stuck=stuck))["2027-01-15"]

    assert day["stuck_quarters"] == [
        [round(MIDNIGHT) + index * BUCKET, 5.0] for index in range(3)
    ]
    assert day["high"] == 5.0
