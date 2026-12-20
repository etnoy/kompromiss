from __future__ import annotations

import logging
import math
from bisect import bisect_right
from collections.abc import Mapping, Sequence
from dataclasses import dataclass
from datetime import UTC, date, datetime, timedelta, tzinfo
from typing import Any, Final

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store

from .const import DOMAIN
from .services.meter import FROZEN_AFTER, SUPPLY_RISE

_LOGGER: Final = logging.getLogger(__name__)

BUCKET: Final = 900
SPREAD: Final = 2 * BUCKET
RETENTION: Final = 30 * 24 * 3600
PLAN_RETENTION: Final = 7 * 24 * 3600
LEADS: Final = (1, 3, 6)
LONGEST_LEAD: Final = max(LEADS) * 3600
SAVE_DELAY: Final = 300
SPEND_HOURS: Final = 7 * 24
DAY_RETENTION: Final = 3 * 366
JOULES_PER_KWH: Final = 3_600_000
STORAGE_VERSION: Final = 1
_MEANS: Final = (
    "indoor",
    "outdoor",
    "told",
    "heat",
    "price",
    "reported",
    "emitter",
    "disturbance",
)
_HOT_WATER: Final = "hot_water"
_SUPPLY: Final = "supply"
_RETURN: Final = "return"
_SETPOINT: Final = "setpoint"
_POWER: Final = "power"
_PEAK: Final = "peak"
_TANK: Final = "tank"
_ADDON: Final = "addon"
_COMPRESSOR: Final = "compressor"
_HEATER: Final = "heater_"
_HEATERS: Final = "heaters"
_HELD: Final = (_SUPPLY, _RETURN, _SETPOINT, _POWER, _TANK, _ADDON, _COMPRESSOR)
_TIMED: Final = (_HOT_WATER, *_HELD)
_VALUES: Final = (*_MEANS, _HOT_WATER, *_HELD)
_STATUSES: Final = ("supply_status", "reported_status")
_DAY_FIELDS: Final = ("energy", "cost", "flat_cost", "hours", "mean", "low", "high")
_STUCK: Final = "stuck"
_METER_STUCK: Final = "meter_stuck"
_SAME_WATTS: Final = 1e-6


@dataclass(frozen=True, slots=True)
class Sample:
    indoor: float | None
    outdoor: float | None
    told: float | None
    heat: float | None
    price: float | None
    paused: bool
    reported: float | None = None
    emitter: float | None = None
    disturbance: float | None = None
    hot_water: float | None = None
    covered: float = 0.0
    supply_status: str | None = None
    reported_status: str | None = None


def history_store(hass: HomeAssistant, entry_id: str) -> Store:
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.history.{entry_id}")


def _bucket(time: float) -> int:
    return int(time // BUCKET) * BUCKET


def _iso(time: float) -> str:
    return datetime.fromtimestamp(time, tz=UTC).isoformat()


def _heater(index: int) -> str:
    return f"{_HEATER}{index}"


def _mean(pair: list[float] | None) -> float | None:
    if not pair or not pair[1]:
        return None
    return pair[0] / pair[1]


class SpendLedger:
    def __init__(self) -> None:
        self._days: dict[str, dict[str, float]] = {}

    def restore(self, days: Mapping[str, Mapping[str, float]]) -> None:
        self._days = {
            str(day): {
                **{name: float(values[name]) for name in _DAY_FIELDS},
                _STUCK: float(values.get(_STUCK, 0.0)),
            }
            for day, values in days.items()
            if all(name in values for name in _DAY_FIELDS)
        }

    def serialize(self) -> dict[str, dict[str, float]]:
        return self._days

    def settle(
        self,
        quarters: Sequence[tuple[int, float, float]],
        now: float,
        zone: tzinfo,
        stuck: Sequence[tuple[int, float]] = (),
    ) -> None:
        current = _bucket(now)
        oldest = current - RETENTION
        for day, (held, lost) in _days(quarters, stuck, zone).items():
            start = _midnight(day, zone)
            key = day.isoformat()
            if start < oldest or _midnight(day + timedelta(days=1), zone) > current:
                continue
            if key in self._days and start < now - SPEND_HOURS * 3600:
                continue
            self._days[key] = day_spend(held, lost)
        first = (
            datetime.fromtimestamp(now, zone).date() - timedelta(days=DAY_RETENTION)
        ).isoformat()
        self._days = {day: values for day, values in self._days.items() if day >= first}

    def spend(
        self,
        quarters: Sequence[tuple[int, float, float]],
        now: float,
        zone: tzinfo,
        detail: bool = True,
        stuck: Sequence[tuple[int, float]] = (),
    ) -> dict[str, Any]:
        oldest = _bucket(now) - RETENTION
        today = datetime.fromtimestamp(now, zone).date()
        days: dict[str, dict[str, Any]] = {
            day: dict(values) for day, values in self._days.items()
        }
        for day, (held, lost) in _days(quarters, stuck, zone).items():
            key = day.isoformat()
            if _midnight(day, zone) < oldest:
                continue
            if key not in days or day == today:
                days[key] = day_spend(held, lost)
            if detail:
                days[key]["quarters"] = [
                    [start, round(price, 4), round(used, 4)]
                    for start, price, used in held
                ]
        return {
            "today": today.isoformat(),
            "days": [
                {
                    "date": day,
                    "start": round(_midnight(date.fromisoformat(day), zone)),
                    "end": round(
                        _midnight(date.fromisoformat(day) + timedelta(days=1), zone)
                    ),
                    **{name: round(days[day][name], 4) for name in _DAY_FIELDS},
                    _STUCK: round(days[day].get(_STUCK, 0.0), 4),
                    "quarters": days[day].get("quarters"),
                }
                for day in sorted(days)
            ],
        }


class PlanHistory:
    def __init__(self, store: Store | None = None) -> None:
        self._store = store
        self._buckets: dict[int, dict[str, Any]] = {}
        self._plans: list[tuple[float, float, list[float]]] = []
        self._held: dict[str, tuple[float, float] | None] = dict.fromkeys(_HELD)
        self._heaters = 0
        self.ledger = SpendLedger()

    async def async_load(self) -> None:
        if self._store is None:
            return
        try:
            data = await self._store.async_load()
            if data is not None:
                self._restore(data)
        except (HomeAssistantError, KeyError, TypeError, ValueError) as err:
            _LOGGER.warning("Starting a new plan history: %s", err)
            self._buckets = {}
            self._plans = []
            self.ledger = SpendLedger()

    async def async_save(self) -> None:
        if self._store is not None:
            await self._store.async_save(self._serialize())

    def _restore(self, data: dict[str, Any]) -> None:
        buckets = {}
        for start, values in data["buckets"].items():
            bucket: dict[str, Any] = {"paused": bool(values.get("paused", False))}
            for name in _MEANS:
                if name in values:
                    total, count = values[name]
                    bucket[name] = [float(total), int(count)]
            for name in values:
                if name in _TIMED or name.startswith(_HEATER):
                    total, seconds = values[name]
                    bucket[name] = [float(total), float(seconds)]
            for name in _STATUSES:
                if name in values:
                    bucket[name] = [str(status) for status in values[name]]
            buckets[int(start)] = bucket
        plans = [
            (float(made_at), float(step), [float(value) for value in indoor])
            for made_at, step, indoor in data["plans"]
        ]
        self._buckets = buckets
        self._plans = sorted(plans, key=lambda plan: plan[0])
        self.ledger.restore(data.get("days", {}))
        self._heaters = max(
            (
                int(name.removeprefix(_HEATER)) + 1
                for bucket in buckets.values()
                for name in bucket
                if name.startswith(_HEATER)
            ),
            default=0,
        )

    def _serialize(self) -> dict[str, Any]:
        return {
            "buckets": {str(start): values for start, values in self._buckets.items()},
            "plans": [list(plan) for plan in self._plans],
            "days": self.ledger.serialize(),
        }

    def record(
        self,
        now: float,
        sample: Sample,
        plan: list[float] | None = None,
        time_step: float | None = None,
    ) -> None:
        start = _bucket(now)
        bucket = self._buckets.setdefault(start, {"paused": False})
        for name in _MEANS:
            value = getattr(sample, name)
            if value is None or not math.isfinite(value):
                continue
            pair = bucket.setdefault(name, [0.0, 0])
            pair[0] += float(value)
            pair[1] += 1
        self._record_hot_water(now, sample.hot_water, sample.covered)
        for name in _STATUSES:
            status = getattr(sample, name)
            if status is not None and status not in bucket.setdefault(name, []):
                bucket[name].append(status)
        bucket["paused"] = bucket["paused"] or sample.paused

        first_in_bucket = not self._plans or _bucket(self._plans[-1][0]) != start
        if plan and time_step and not sample.paused and first_in_bucket:
            needed = math.ceil((LONGEST_LEAD + BUCKET) / time_step) + 1
            self._plans.append(
                (now, float(time_step), [float(value) for value in plan[:needed]])
            )

        self._prune(now)
        if self._store is not None:
            self._store.async_delay_save(self._serialize, SAVE_DELAY)

    def _record_hot_water(
        self, now: float, share: float | None, covered: float
    ) -> None:
        if share is None or not math.isfinite(share) or not covered > 0:
            return
        self._credit(_HOT_WATER, now - min(covered, SPREAD), now, share)

    def record_supply(self, now: float, value: float | None) -> None:
        self._record_held(_SUPPLY, now, value)

    def record_return(self, now: float, value: float | None) -> None:
        self._record_held(_RETURN, now, value)

    def record_setpoint(self, now: float, value: float | None) -> None:
        self._record_held(_SETPOINT, now, value)

    def record_power(self, now: float, value: float | None) -> None:
        self._record_held(_POWER, now, value)

    def record_tank(self, now: float, value: float | None) -> None:
        self._record_held(_TANK, now, value)

    def record_addon(
        self, now: float, value: float | None, heaters: Sequence[float | None] = ()
    ) -> None:
        self._record_held(_ADDON, now, value)
        self._heaters = len(heaters)
        for index, state in enumerate(heaters):
            self._record_held(_heater(index), now, state)

    def record_compressor(self, now: float, value: float | None) -> None:
        self._record_held(_COMPRESSOR, now, value)

    def forget_supply(self) -> None:
        self._forget(_SUPPLY)

    def forget_return(self) -> None:
        self._forget(_RETURN)

    def forget_power(self) -> None:
        self._forget(_POWER)

    def forget_tank(self) -> None:
        self._forget(_TANK)

    def forget_addon(self) -> None:
        for index in range(self._heaters):
            self._forget(_heater(index))
        self._heaters = 0
        self._forget(_ADDON)

    def forget_compressor(self) -> None:
        self._forget(_COMPRESSOR)

    def _forget(self, name: str) -> None:
        self._held.pop(name, None)
        for bucket in self._buckets.values():
            bucket.pop(name, None)
        if self._store is not None:
            self._store.async_delay_save(self._serialize, SAVE_DELAY)

    def _record_held(self, name: str, now: float, value: float | None) -> None:
        self._hold(name, now)
        if value is None or not math.isfinite(value):
            self._held[name] = None
        else:
            self._held[name] = (now, float(value))

    def _hold(self, name: str, now: float) -> None:
        held = self._held.get(name)
        if held is None:
            return
        since, value = held
        self._credit(name, max(since, _bucket(now - RETENTION)), now, value)
        self._held[name] = (now, value)

    def _credit(self, name: str, since: float, now: float, value: float) -> None:
        while since < now:
            start = _bucket(since)
            until = min(start + BUCKET, now)
            bucket = self._buckets.setdefault(start, {"paused": False})
            pair = bucket.setdefault(name, [0.0, 0.0])
            pair[0] += value * (until - since)
            pair[1] += until - since
            since = until

    def _prune(self, now: float) -> None:
        oldest = _bucket(now - RETENTION)
        for start in [start for start in self._buckets if start < oldest]:
            del self._buckets[start]
        keep_from = _bucket(now - PLAN_RETENTION) - LONGEST_LEAD - BUCKET
        self._plans = [plan for plan in self._plans if plan[0] >= keep_from]

    def predicted(self, at: float, lead: float) -> float | None:
        made_by = at - lead
        index = bisect_right(self._plans, made_by, key=lambda plan: plan[0]) - 1
        if index < 0:
            return None
        made_at, time_step, indoor = self._plans[index]
        if made_by - made_at > BUCKET:
            return None
        position = (at - made_at) / time_step
        last = len(indoor) - 1
        if position > last:
            return None
        below = math.floor(position)
        if below == last:
            return indoor[last]
        share = position - below
        return indoor[below] * (1 - share) + indoor[below + 1] * share

    def rows(
        self,
        now: float,
        hours: float,
        recorded: Mapping[int, float] | None = None,
        peaks: Mapping[int, float] | None = None,
    ) -> list[dict[str, Any]]:
        heaters = [_heater(index) for index in range(self._heaters)]
        for name in (*_HELD, *heaters):
            self._hold(name, now)
        current = _bucket(now)
        start = _bucket(now - min(hours * 3600, RETENTION))
        stuck = self._stuck_meter(current, recorded)
        rows = []
        while start <= current:
            end = min(start + BUCKET, now)
            if end > start:
                bucket = self._buckets.get(start, {})
                middle = (start + end) / 2
                row: dict[str, Any] = {"start": _iso(start), "end": _iso(end)}
                for name in _VALUES:
                    row[name] = _mean(bucket.get(name))
                row[_HEATERS] = [_mean(bucket.get(name)) for name in heaters]
                if row[_POWER] is None and recorded and start in recorded:
                    row[_POWER] = recorded[start] * JOULES_PER_KWH / BUCKET
                row[_PEAK] = peaks.get(start) if peaks else None
                row[_METER_STUCK] = start in stuck
                if row[_METER_STUCK]:
                    row[_POWER] = row[_PEAK] = None
                for name in _STATUSES:
                    row[name] = list(bucket.get(name) or []) or None
                row["paused"] = bool(bucket.get("paused", False))
                row["predicted"] = {
                    str(lead): self.predicted(middle, lead * 3600) for lead in LEADS
                }
                rows.append(row)
            start += BUCKET
        return rows

    def metering(
        self,
        now: float,
        hours: float = SPEND_HOURS,
        recorded: Mapping[int, float] | None = None,
    ) -> tuple[list[tuple[int, float, float]], list[tuple[int, float]]]:
        for name in (_POWER, _COMPRESSOR, _ADDON, _SUPPLY):
            self._hold(name, now)
        current = _bucket(now)
        first = current - round(hours * 3600)
        stuck = self._stuck_meter(current, recorded)
        quarters = []
        lost = []
        for start in range(first, current, BUCKET):
            bucket = self._buckets.get(start, {})
            price = _mean(bucket.get("price"))
            if price is None:
                continue
            if start in stuck:
                lost.append((start, price))
                continue
            energy = recorded.get(start) if recorded else None
            if energy is None:
                power = bucket.get(_POWER)
                if power and power[1]:
                    energy = power[0] / JOULES_PER_KWH
            if energy is not None:
                quarters.append((start, price, energy))
        return quarters, lost

    def _watts(self, start: int, recorded: Mapping[int, float] | None) -> float | None:
        watts = _mean(self._buckets.get(start, {}).get(_POWER))
        if watts is None and recorded and start in recorded:
            return recorded[start] * JOULES_PER_KWH / BUCKET
        return watts

    def _ran(self, run: Sequence[int]) -> bool:
        coldest = math.inf
        for start in run:
            bucket = self._buckets.get(start, {})
            if (_mean(bucket.get(_COMPRESSOR)) or 0.0) > 0:
                return True
            if (_mean(bucket.get(_ADDON)) or 0.0) > 0:
                return True
            supply = _mean(bucket.get(_SUPPLY))
            if supply is not None:
                coldest = min(coldest, supply)
                if supply - coldest >= SUPPLY_RISE:
                    return True
        return False

    def _stuck_meter(self, last: int, recorded: Mapping[int, float] | None) -> set[int]:
        stuck: set[int] = set()
        run: list[int] = []
        level: float | None = None

        def close() -> None:
            if len(run) * BUCKET >= FROZEN_AFTER and self._ran(run):
                stuck.update(range(run[0] - BUCKET, run[-1] + 2 * BUCKET, BUCKET))

        for start in range(_bucket(last - RETENTION), last + BUCKET, BUCKET):
            watts = self._watts(start, recorded)
            if (
                watts is not None
                and level is not None
                and math.isclose(watts, level, rel_tol=0.0, abs_tol=_SAME_WATTS)
            ):
                run.append(start)
                continue
            close()
            run = [] if watts is None else [start]
            level = watts
        close()
        return stuck

    def columns(
        self,
        now: float,
        recorded: Mapping[int, float] | None = None,
        peaks: Mapping[int, float] | None = None,
    ) -> dict[str, Any]:
        rows = self.rows(now, RETENTION / 3600, recorded=recorded, peaks=peaks)
        names = (*_VALUES, _PEAK)
        return {
            "start": rows[0]["start"] if rows else None,
            "step": BUCKET,
            "paused": [row["paused"] for row in rows],
            _METER_STUCK: [row[_METER_STUCK] for row in rows],
            **{
                name: [
                    None if row[name] is None else round(row[name], 3) for row in rows
                ]
                for name in names
            },
            _HEATERS: [
                [
                    None
                    if row[_HEATERS][index] is None
                    else round(row[_HEATERS][index], 3)
                    for row in rows
                ]
                for index in range(self._heaters)
            ],
        }


def _midnight(day: date, zone: tzinfo) -> float:
    return datetime(day.year, day.month, day.day, tzinfo=zone).timestamp()


def _by_day(
    quarters: Sequence[tuple[int, float, float]], zone: tzinfo
) -> dict[date, list[tuple[int, float, float]]]:
    days: dict[date, list[tuple[int, float, float]]] = {}
    for quarter in quarters:
        days.setdefault(datetime.fromtimestamp(quarter[0], zone).date(), []).append(
            quarter
        )
    return days


def _days(
    quarters: Sequence[tuple[int, float, float]],
    stuck: Sequence[tuple[int, float]],
    zone: tzinfo,
) -> dict[date, tuple[list[tuple[int, float, float]], list[tuple[int, float]]]]:
    days: dict[
        date, tuple[list[tuple[int, float, float]], list[tuple[int, float]]]
    ] = {}
    for quarter in quarters:
        day = datetime.fromtimestamp(quarter[0], zone).date()
        days.setdefault(day, ([], []))[0].append(quarter)
    for quarter in stuck:
        day = datetime.fromtimestamp(quarter[0], zone).date()
        days.setdefault(day, ([], []))[1].append(quarter)
    return days


def day_spend(
    quarters: Sequence[tuple[int, float, float]],
    stuck: Sequence[tuple[int, float]] = (),
) -> dict[str, float]:
    prices = [price for _, price, _ in quarters] or [price for _, price in stuck]
    energy = float(sum(used for _, _, used in quarters))
    mean = sum(prices) / len(prices)
    return {
        "energy": energy,
        "cost": float(sum(price * used for _, price, used in quarters)),
        "flat_cost": mean * energy,
        "hours": len(quarters) * BUCKET / 3600,
        "mean": mean,
        "low": min(prices),
        "high": max(prices),
        _STUCK: len(stuck) * BUCKET / 3600,
    }


def first_whole_day(now: float, zone: tzinfo, after: float) -> float:
    day = datetime.fromtimestamp(after, zone).date()
    start = _midnight(day, zone)
    if start < after:
        start = _midnight(day + timedelta(days=1), zone)
    return min(start, _midnight(datetime.fromtimestamp(now, zone).date(), zone))


def hourly_savings(
    quarters: Sequence[tuple[int, float, float]], zone: tzinfo
) -> dict[int, float]:
    hours: dict[int, float] = {}
    for held in _by_day(quarters, zone).values():
        mean = sum(price for _, price, _ in held) / len(held)
        for start, price, used in held:
            hour = int(start // 3600 * 3600)
            hours[hour] = hours.get(hour, 0.0) + (mean - price) * used
    return hours


def measured_savings(
    quarters: Sequence[tuple[int, float, float]], zone: tzinfo
) -> dict[str, Any] | None:
    energy = sum(used for _, _, used in quarters)
    if not quarters or energy <= 0:
        return None
    cost = sum(price * used for _, price, used in quarters)
    flat = sum(day_spend(day)["flat_cost"] for day in _by_day(quarters, zone).values())
    return {
        "hours": len(quarters) * BUCKET / 3600,
        "energy": energy,
        "cost": cost,
        "average_price": flat / energy,
        "flat_cost": flat,
        "saved": flat - cost,
        "share": (flat - cost) / flat if flat > 0 else None,
    }


def accuracy(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    result = []
    for lead in LEADS:
        steps = round(lead * 3600 / BUCKET)
        errors = []
        paired = []
        for index, row in enumerate(rows):
            predicted = row["predicted"][str(lead)]
            if row["indoor"] is None or predicted is None:
                continue
            errors.append(row["indoor"] - predicted)
            earlier = rows[index - steps]["indoor"] if index >= steps else None
            if earlier is not None:
                paired.append((abs(errors[-1]), abs(row["indoor"] - earlier)))
        forecast = sum(a for a, _ in paired) / len(paired) if paired else None
        no_change = sum(b for _, b in paired) / len(paired) if paired else None
        result.append(
            {
                "lead": lead,
                "count": len(errors),
                "bias": sum(errors) / len(errors) if errors else None,
                "mean_abs": (
                    sum(abs(e) for e in errors) / len(errors) if errors else None
                ),
                "no_change_mean_abs": no_change,
                "skill": (
                    1.0 - forecast / no_change
                    if forecast is not None and no_change
                    else None
                ),
            }
        )
    return result
