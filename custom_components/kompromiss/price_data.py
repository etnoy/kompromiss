"""Turn electricity prices from any provider into one price per quarter hour.

Providers differ in almost every way. Nord Pool quotes per MWh, Tibber per
kWh including taxes, sensors from HACS integrations in öre, cents or kronor.
Some give an end time, some only a start. Prices come per hour, per half
hour or per quarter hour, and around a DST change a day has 23 or 25 hours.

The plan needs none of that: it wants the price of each quarter hour, per
kWh, in a row from the quarter hour it is in now. This module makes that row
and nothing else, without Home Assistant, so it can be tested with plain
values.

Points are placed by their own timestamps, never by their position in a
list, so a list with a missing hour or the repeated hour of a DST change
cannot shift the prices. Each quarter hour gets the time-weighted mean of the
points that cover it: an hourly price fills four quarters, and four
five-minute prices make one. The row stops at the first quarter hour that is
not fully covered, so a gap never gets a made-up price.
"""

from __future__ import annotations

import math
import re
from collections import Counter
from collections.abc import Iterable, Mapping
from dataclasses import dataclass
from datetime import UTC, datetime, timedelta, tzinfo
from itertools import pairwise
from typing import Any, Final

from .models import ElectricityPriceData

QUARTER: Final = timedelta(minutes=15)

# Price lists that sensors from price integrations keep in their attributes:
# raw_today/raw_tomorrow (Nordpool from HACS, Energi Data Service),
# prices_today/prices_tomorrow/prices (ENTSO-e), today/tomorrow and data
# (several others). A list of plain numbers has no times and is skipped.
PRICE_LIST_ATTRIBUTES: Final = (
    "raw_today",
    "raw_tomorrow",
    "prices_today",
    "prices_tomorrow",
    "prices",
    "today",
    "tomorrow",
    "data",
)
_START_KEYS: Final = (
    "start",
    "start_time",
    "startsAt",
    "starts_at",
    "time",
    "hour",
    "from",
    "valid_from",
    "datetime",
)
_END_KEYS: Final = ("end", "end_time", "endsAt", "ends_at", "till", "to", "valid_to")
_PRICE_KEYS: Final = ("value", "price", "total", "price_total")

# Units of a hundredth, and the currency they usually belong to. Øre is used
# in both Denmark and Norway, so it needs the currency from somewhere else.
_SUBUNITS: Final[dict[str, str | None]] = {
    "öre": "SEK",
    "ore": "SEK",
    "øre": None,
    "cent": "EUR",
    "cents": "EUR",
    "c": "EUR",
    "ct": "EUR",
    "snt": "EUR",
    "p": "GBP",
    "pence": "GBP",
}
_SYMBOLS: Final[dict[str, str | None]] = {
    "€": "EUR",
    "$": "USD",
    "£": "GBP",
    "kr": None,
}
_ENERGY: Final[dict[str, float]] = {"kwh": 1.0, "mwh": 1000.0, "wh": 0.001}


@dataclass(frozen=True)
class PricePoint:
    """One price as a provider gives it, already per kWh."""

    start: datetime
    # None when the provider only gives start times.
    end: datetime | None
    price: float


@dataclass(frozen=True)
class PriceUnit:
    """How to read a provider's numbers as a price per kWh."""

    # Multiply by this to get the price per kWh in the main unit, such as SEK.
    factor: float
    currency: str | None


def parse_unit(unit: str | None, currency: str | None = None) -> PriceUnit:
    """Read a unit such as "SEK/kWh", "öre/kWh" or "EUR/MWh".

    `currency` is what the provider says separately, if anything; it wins
    over a guess from a symbol or a hundredth. A unit that cannot be read is
    taken as the main unit per kWh, which is what most price sensors use.
    """
    money, _, energy = (unit or "").strip().partition("/")
    money = money.strip()
    factor = 1 / _ENERGY.get(energy.strip().lower(), 1.0)
    guess: str | None = None
    if money.lower() in _SUBUNITS:
        factor /= 100
        guess = _SUBUNITS[money.lower()]
    elif money.lower() in _SYMBOLS:
        guess = _SYMBOLS[money.lower()]
    elif re.fullmatch(r"[A-Za-z]{3}", money):
        guess = money.upper()
    return PriceUnit(factor, (currency or "").strip().upper() or guess)


def is_price_unit(unit: Any) -> bool:
    """Whether a unit reads as money per energy, such as "SEK/kWh" or "€/MWh"."""
    if not isinstance(unit, str):
        return False
    _, slash, energy = unit.partition("/")
    return bool(slash) and energy.strip().lower() in _ENERGY


def looks_like_prices(attributes: Mapping[str, Any], timezone: tzinfo) -> bool:
    """Whether a sensor is a price sensor: a price unit and timed prices.

    Requiring the unit keeps out sensors that merely have a list of timed
    values, such as forecasts of temperature or solar power.
    """
    return is_price_unit(
        attributes.get("unit_of_measurement") or attributes.get("unit")
    ) and bool(points_from_attributes(attributes, timezone))


def parse_time(value: Any, timezone: tzinfo) -> datetime | None:
    """A datetime or an ISO 8601 string; a time without an offset is in `timezone`."""
    if isinstance(value, datetime):
        moment = value
    elif isinstance(value, str):
        try:
            moment = datetime.fromisoformat(value.strip())
        except ValueError:
            return None
    else:
        return None
    if moment.tzinfo is None:
        moment = moment.replace(tzinfo=timezone)
    return moment.astimezone(UTC)


def parse_price(value: Any) -> float | None:
    """A finite number, or None. True and False are not prices."""
    if isinstance(value, bool):
        return None
    try:
        price = float(value)
    except (TypeError, ValueError):
        return None
    return price if math.isfinite(price) else None


def _first(item: Mapping[str, Any], keys: Iterable[str]) -> Any:
    return next((item[key] for key in keys if item.get(key) is not None), None)


def points_from_list(items: Any, unit: PriceUnit, timezone: tzinfo) -> list[PricePoint]:
    """The points in a list of mappings, each with a start time and a price.

    Entries without both are skipped, so a list of plain numbers gives
    nothing rather than prices at guessed times.
    """
    if not isinstance(items, list | tuple):
        return []
    points = []
    for item in items:
        if not isinstance(item, Mapping):
            continue
        start = parse_time(_first(item, _START_KEYS), timezone)
        price = parse_price(_first(item, _PRICE_KEYS))
        if start is None or price is None:
            continue
        points.append(
            PricePoint(
                start,
                parse_time(_first(item, _END_KEYS), timezone),
                price * unit.factor,
            )
        )
    return points


def points_from_attributes(
    attributes: Mapping[str, Any], timezone: tzinfo
) -> list[PricePoint]:
    """Every price a sensor keeps in its attributes, scaled by its unit."""
    unit = parse_unit(
        attributes.get("unit_of_measurement") or attributes.get("unit"),
        attributes.get("currency"),
    )
    return [
        point
        for name in PRICE_LIST_ATTRIBUTES
        for point in points_from_list(attributes.get(name), unit, timezone)
    ]


def _with_ends(points: list[PricePoint]) -> list[PricePoint]:
    """Sorted by start, one per start, each with an end.

    A point without an end lasts as long as the usual step between starts,
    so a missing hour stays a gap instead of stretching the price before it.
    """
    by_start: dict[datetime, PricePoint] = {}
    for point in points:
        by_start.setdefault(point.start, point)
    ordered = [by_start[start] for start in sorted(by_start)]

    steps = Counter(later.start - earlier.start for earlier, later in pairwise(ordered))
    usual = steps.most_common(1)[0][0] if steps else timedelta(hours=1)
    return [
        point
        if point.end is not None and point.end > point.start
        else PricePoint(point.start, point.start + usual, point.price)
        for point in ordered
    ]


def quarter_hours(
    points: list[PricePoint], now: datetime, hours: float = 24
) -> list[ElectricityPriceData]:
    """The price of each quarter hour from the one `now` is in, for `hours` hours.

    Stops at the first quarter hour the points do not fully cover, so the
    result is always an unbroken row starting now.
    """
    now = now.astimezone(UTC)
    first = now.replace(minute=now.minute - now.minute % 15, second=0, microsecond=0)
    timed = _with_ends(points)

    out: list[ElectricityPriceData] = []
    for index in range(math.ceil(hours * 4)):
        start = first + index * QUARTER
        end = start + QUARTER
        covered = 0.0
        weighted = 0.0
        for point in timed:
            if point.start >= end:
                break
            overlap = (min(end, point.end) - max(start, point.start)).total_seconds()
            if overlap > 0:
                covered += overlap
                weighted += overlap * point.price
        # Points that overlap, such as hourly and quarter-hour lists of the
        # same day, are averaged; the quarter only has to be covered once.
        if covered < QUARTER.total_seconds() - 1:
            break
        out.append(
            ElectricityPriceData(start.isoformat(), end.isoformat(), weighted / covered)
        )
    return out


def ended(point: ElectricityPriceData, now: datetime) -> bool:
    """Whether the price's quarter hour is over. A price without times never is."""
    end = parse_time(point.end_time, UTC)
    return end is not None and end <= now
