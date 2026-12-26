import sys
from datetime import UTC, datetime, timedelta, timezone
from importlib.util import find_spec

import pytest
from homeassistant.components.recorder.statistics import (
    get_metadata,
    statistics_during_period,
)

from custom_components.kompromiss.history import first_whole_day, hourly_savings
from custom_components.kompromiss.repositories.saving import (
    SavingStatisticsRepository,
    saving_rows,
    saving_statistic_id,
)

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.components.recorder.common import (
        async_wait_recording_done,
    )
else:
    from pytest_homeassistant_custom_component.components.recorder.common import (
        async_wait_recording_done,
    )

HOUR = 3600
DAY = 24 * HOUR
MIDNIGHT = 1_799_971_200


def test_each_hour_saves_the_days_average_less_what_it_paid():
    quarters = [
        (MIDNIGHT, 2.0, 0.5),
        (MIDNIGHT + 900, 2.0, 0.5),
        (MIDNIGHT + HOUR, 1.0, 1.0),
        (MIDNIGHT + HOUR + 900, 1.0, 1.0),
    ]

    hours = hourly_savings(quarters, UTC)

    assert hours == {
        MIDNIGHT: pytest.approx(-0.5),
        MIDNIGHT + HOUR: pytest.approx(1.0),
    }
    assert sum(hours.values()) == pytest.approx(1.5 * 3 - 4.0)


def test_rows_add_up_and_carry_the_sum_through_hours_without_heating():
    rows = saving_rows(
        {MIDNIGHT: 1.0, MIDNIGHT + 2 * HOUR: 0.5},
        MIDNIGHT,
        MIDNIGHT + 2 * HOUR + 600,
        3.0,
    )

    assert [row["sum"] for row in rows] == [4.0, 4.0, 4.5]
    assert rows[0]["start"] == datetime.fromtimestamp(MIDNIGHT, UTC)


def test_the_first_whole_day_starts_at_the_next_local_midnight():
    zone = timezone(timedelta(hours=1))
    local = MIDNIGHT - HOUR

    assert first_whole_day(MIDNIGHT + 3 * DAY, zone, local) == local
    assert first_whole_day(MIDNIGHT + 3 * DAY, zone, local + 60) == local + DAY
    assert first_whole_day(local + DAY + 60, zone, local + 60) == local + DAY


def test_each_entry_has_its_own_statistic():
    assert saving_statistic_id("01ABC") == "kompromiss:price_timing_saving_01abc"


async def read(hass, statistic_id):
    await async_wait_recording_done(hass)
    rows = await hass.async_add_executor_job(
        statistics_during_period,
        hass,
        datetime.fromtimestamp(0, UTC),
        None,
        {statistic_id},
        "hour",
        None,
        {"sum"},
    )
    return {row["start"]: row["sum"] for row in rows.get(statistic_id, [])}


@pytest.mark.skipif(
    (3, 14) <= sys.version_info[:3] < (3, 14, 4),
    reason="unittest.mock before Python 3.14.4 cannot autospec the recorder",
)
async def test_the_saving_is_backfilled_then_only_the_last_days_are_rewritten(
    recorder_mock, hass
):
    saving = SavingStatisticsRepository(hass, "entry")
    start = MIDNIGHT - 10 * DAY
    hours = {start + index * HOUR: 0.25 for index in range(0, 10 * 24, 6)}

    await saving.async_write(
        "SEK",
        hours,
        backfill_from=start,
        refresh_from=MIDNIGHT - 2 * DAY,
        until=MIDNIGHT - HOUR,
    )
    first = await read(hass, saving.statistic_id)

    metadata = await hass.async_add_executor_job(
        lambda: get_metadata(hass, statistic_ids={saving.statistic_id})
    )
    assert metadata[saving.statistic_id][1]["unit_of_measurement"] == "SEK"
    assert len(first) == 10 * 24
    assert first[MIDNIGHT - HOUR] == pytest.approx(10.0)

    await saving.async_write(
        "SEK",
        hours | {MIDNIGHT - 2 * DAY: 2.0, MIDNIGHT: 1.0},
        backfill_from=start,
        refresh_from=MIDNIGHT - 2 * DAY,
        until=MIDNIGHT,
    )
    second = await read(hass, saving.statistic_id)

    assert second[MIDNIGHT - 2 * DAY - HOUR] == first[MIDNIGHT - 2 * DAY - HOUR]
    assert second[MIDNIGHT - HOUR] == pytest.approx(10.0 - 0.25 + 2.0)
    assert second[MIDNIGHT] == pytest.approx(12.75)

    saving.async_remove()
    assert await read(hass, saving.statistic_id) == {}
