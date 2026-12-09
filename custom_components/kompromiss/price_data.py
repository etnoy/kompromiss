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
    start: datetime
    end: datetime | None
    price: float


@dataclass(frozen=True)
class PriceUnit:
    factor: float
    currency: str | None


def parse_unit(unit: str | None, currency: str | None = None) -> PriceUnit:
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
    if not isinstance(unit, str):
        return False
    _, slash, energy = unit.partition("/")
    return bool(slash) and energy.strip().lower() in _ENERGY


def looks_like_prices(attributes: Mapping[str, Any], timezone: tzinfo) -> bool:
    return is_price_unit(
        attributes.get("unit_of_measurement") or attributes.get("unit")
    ) and bool(points_from_attributes(attributes, timezone))


def parse_time(value: Any, timezone: tzinfo) -> datetime | None:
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
        if covered < QUARTER.total_seconds() - 1:
            break
        out.append(
            ElectricityPriceData(start.isoformat(), end.isoformat(), weighted / covered)
        )
    return out


def ended(point: ElectricityPriceData, now: datetime) -> bool:
    end = parse_time(point.end_time, UTC)
    return end is not None and end <= now
