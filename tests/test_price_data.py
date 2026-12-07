"""Prices from any provider become one price per quarter hour, per kWh."""

from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

import pytest

from custom_components.kompromiss.models import ElectricityPriceData
from custom_components.kompromiss.price_data import (
    PricePoint,
    PriceUnit,
    ended,
    is_price_unit,
    looks_like_prices,
    parse_unit,
    points_from_attributes,
    points_from_list,
    quarter_hours,
)

STOCKHOLM = ZoneInfo("Europe/Stockholm")
NOW = datetime(2026, 12, 7, 12, 7, tzinfo=UTC)
HOUR = timedelta(hours=1)
QUARTER = timedelta(minutes=15)


def _hourly(start: datetime, prices: list[float]) -> list[PricePoint]:
    return [
        PricePoint(start + index * HOUR, None, price)
        for index, price in enumerate(prices)
    ]


def _prices(row: list[ElectricityPriceData]) -> list[float]:
    return [round(point.price, 6) for point in row]


@pytest.mark.parametrize(
    ("unit", "currency", "factor", "expected"),
    [
        ("SEK/kWh", None, 1.0, "SEK"),
        ("öre/kWh", None, 0.01, "SEK"),
        ("EUR/MWh", None, 0.001, "EUR"),
        ("€/kWh", None, 1.0, "EUR"),
        ("c/kWh", None, 0.01, "EUR"),
        # Øre is Danish and Norwegian, so the currency has to be given.
        ("øre/kWh", "dkk", 0.01, "DKK"),
        ("øre/kWh", None, 0.01, None),
        ("kr/kWh", "NOK", 1.0, "NOK"),
        ("SEK/Wh", None, 1000.0, "SEK"),
        (None, None, 1.0, None),
    ],
)
def test_units_scale_to_the_main_currency_per_kwh(unit, currency, factor, expected):
    parsed = parse_unit(unit, currency)
    assert parsed.factor == pytest.approx(factor)
    assert parsed.currency == expected


def test_a_price_unit_is_money_per_energy():
    assert is_price_unit("SEK/kWh")
    assert is_price_unit("€/MWh")
    assert not is_price_unit("°C")
    assert not is_price_unit("W/m²")
    assert not is_price_unit(None)


def test_hourly_prices_fill_four_quarters_from_the_one_now_is_in():
    points = _hourly(datetime(2026, 12, 7, 12, tzinfo=UTC), [1.0, 2.0, 3.0])

    row = quarter_hours(points, NOW)

    # 12:00 to 15:00: twelve quarters, starting with the one going on now.
    assert row[0].start_time == "2026-12-07T12:00:00+00:00"
    assert row[0].end_time == "2026-12-07T12:15:00+00:00"
    assert _prices(row) == [1.0] * 4 + [2.0] * 4 + [3.0] * 4


def test_quarter_prices_keep_their_own_price():
    start = datetime(2026, 12, 7, 12, tzinfo=UTC)
    points = [
        PricePoint(start + index * QUARTER, start + (index + 1) * QUARTER, index)
        for index in range(8)
    ]

    assert _prices(quarter_hours(points, NOW)) == list(range(8))


def test_shorter_prices_are_averaged_over_the_quarter():
    start = datetime(2026, 12, 7, 12, tzinfo=UTC)
    five = timedelta(minutes=5)
    points = [
        PricePoint(start + index * five, start + (index + 1) * five, price)
        for index, price in enumerate([1.0, 2.0, 3.0, 4.0, 5.0, 6.0])
    ]

    assert _prices(quarter_hours(points, NOW)) == [2.0, 5.0]


def test_the_row_stops_at_a_gap_instead_of_making_up_prices():
    start = datetime(2026, 12, 7, 12, tzinfo=UTC)
    # 14:00 is missing. Without an end, each point lasts the usual hour, not
    # until the next start.
    points = [*_hourly(start, [1.0, 2.0]), *_hourly(start + 3 * HOUR, [4.0, 5.0])]

    assert _prices(quarter_hours(points, NOW)) == [1.0] * 4 + [2.0] * 4


def test_without_a_price_for_now_there_is_no_row():
    points = _hourly(datetime(2026, 12, 7, 13, tzinfo=UTC), [1.0, 2.0])

    assert quarter_hours(points, NOW) == []


def test_the_row_covers_at_most_the_asked_hours():
    points = _hourly(datetime(2026, 12, 7, tzinfo=UTC), [1.0] * 48)

    assert len(quarter_hours(points, NOW)) == 96
    assert len(quarter_hours(points, NOW, hours=2)) == 8


def test_order_and_repeats_in_the_lists_do_not_matter():
    start = datetime(2026, 12, 7, 12, tzinfo=UTC)
    points = _hourly(start, [1.0, 2.0])

    assert _prices(quarter_hours([*reversed(points), *points], NOW)) == (
        [1.0] * 4 + [2.0] * 4
    )


def test_the_repeated_hour_in_autumn_gets_its_own_price():
    # On 25 October 2026 Stockholm turns the clocks back at 03:00, so 02:00
    # to 03:00 local comes twice: first at +02:00, then at +01:00. Nord Pool
    # sorts these by wall clock; the row goes by real time.
    items = [
        {"start": "2026-10-25T02:00:00+01:00", "price": 4.0},
        {"start": "2026-10-25T01:00:00+02:00", "price": 1.0},
        {"start": "2026-10-25T02:00:00+02:00", "price": 2.0},
        {"start": "2026-10-25T03:00:00+01:00", "price": 5.0},
    ]
    points = points_from_list(items, PriceUnit(1.0, None), STOCKHOLM)
    now = datetime(2026, 10, 24, 23, 30, tzinfo=UTC)

    assert _prices(quarter_hours(points, now)) == (
        [1.0] * 2 + [2.0] * 4 + [4.0] * 4 + [5.0] * 4
    )


def test_list_entries_without_a_time_or_a_price_are_skipped():
    items = [
        0.5,
        {"price": 1.0},
        {"start": "2026-12-07T12:00:00+01:00"},
        {"start": "2026-12-07T12:00:00+01:00", "price": True},
        {"start": "not a time", "price": 1.0},
        {"start": "2026-12-07T13:00:00+01:00", "value": "1.5"},
    ]

    points = points_from_list(items, PriceUnit(1.0, None), STOCKHOLM)

    assert points == [PricePoint(datetime(2026, 12, 7, 12, tzinfo=UTC), None, 1.5)]


def test_a_time_without_an_offset_is_local():
    items = [{"start": "2026-12-07T13:00:00", "end": "2026-12-07T14:00", "price": 1}]

    (point,) = points_from_list(items, PriceUnit(1.0, None), STOCKHOLM)

    assert point.start == datetime(2026, 12, 7, 12, tzinfo=UTC)
    assert point.end == datetime(2026, 12, 7, 13, tzinfo=UTC)


def test_a_hacs_nordpool_sensor_in_ore_is_read_per_kwh():
    attributes = {
        "unit_of_measurement": "öre/kWh",
        "currency": "SEK",
        # Plain numbers have no times and are left alone.
        "today": [150.0, 160.0],
        "raw_today": [
            {
                "start": "2026-12-07T13:00:00+01:00",
                "end": "2026-12-07T14:00:00+01:00",
                "value": 150.0,
            },
        ],
        "raw_tomorrow": [
            {
                "start": "2026-12-07T14:00:00+01:00",
                "end": "2026-12-07T15:00:00+01:00",
                "value": 160.0,
            },
        ],
    }

    assert looks_like_prices(attributes, STOCKHOLM)
    row = quarter_hours(points_from_attributes(attributes, STOCKHOLM), NOW)
    assert _prices(row) == [1.5] * 4 + [1.6] * 4


def test_energi_data_service_and_entsoe_shapes_are_read():
    energi_data_service = {
        "unit_of_measurement": "DKK/kWh",
        "raw_today": [{"hour": "2026-12-07T13:00:00+01:00", "price": 2.0}],
    }
    entsoe = {
        "unit_of_measurement": "€/kWh",
        "prices": [{"time": "2026-12-07T12:00:00+00:00", "price": 0.2}],
        "prices_today": [{"time": "2026-12-07T12:00:00+00:00", "price": 0.2}],
    }

    for attributes, price in ((energi_data_service, 2.0), (entsoe, 0.2)):
        assert looks_like_prices(attributes, STOCKHOLM)
        row = quarter_hours(points_from_attributes(attributes, STOCKHOLM), NOW)
        assert _prices(row) == [price] * 4


def test_a_sensor_with_timed_values_but_no_price_unit_is_not_a_price_sensor():
    attributes = {
        "unit_of_measurement": "°C",
        "data": [{"time": "2026-12-07T12:00:00+00:00", "value": 3.0}],
    }

    assert not looks_like_prices(attributes, STOCKHOLM)


def test_a_price_has_ended_once_its_quarter_is_over():
    point = ElectricityPriceData(
        "2026-12-07T12:00:00+00:00", "2026-12-07T12:15:00+00:00", 1.0
    )

    assert not ended(point, datetime(2026, 12, 7, 12, 14, tzinfo=UTC))
    assert ended(point, datetime(2026, 12, 7, 12, 15, tzinfo=UTC))
    assert not ended(ElectricityPriceData("", "", 1.0), NOW)
