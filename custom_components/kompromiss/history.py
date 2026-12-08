"""What Kompromiss measured, told the heat pump and expected, for looking back.

Every plan starts from the measured indoor temperature, so the plan in force
at a moment always predicted that moment well. A useful comparison needs a
lead time: what a plan made one, three or six hours earlier expected for this
moment. The history therefore keeps two things:

- Quarter-hour buckets, aligned to the clock, with the mean of what each
  regulation saw: indoor and outdoor temperature, the temperature the heat
  pump was told, the heat the model says that gives, the price, the outdoor
  temperature the heat pump says it reads and the estimated floor slab
  temperature. The supply water temperature and the heat pump's reported
  heating setpoint are averaged over time instead, since their sensors report
  far more often, or far less often, than Kompromiss plans. Each bucket also
  keeps the verdicts of the supply and reported checks, and how the hourly
  learning of the unexplained heat went, so a learned value that does not
  move can be explained.
- The first carried-out plan of each bucket, with its projected indoor
  temperatures as far as the longest lead needs.

Plans made while paused are not kept: the heat pump got the real outdoor
temperature, not the plan, so their forecasts say nothing about the model.
"""

from __future__ import annotations

import logging
import math
from bisect import bisect_right
from dataclasses import dataclass
from datetime import UTC, datetime
from typing import Any, Final

from homeassistant.core import HomeAssistant
from homeassistant.exceptions import HomeAssistantError
from homeassistant.helpers.storage import Store

from .const import DOMAIN

_LOGGER: Final = logging.getLogger(__name__)

# One bucket per quarter hour, the same resolution as the plan and the prices.
BUCKET: Final = 900
# How far back the history reaches.
RETENTION: Final = 48 * 3600
# Lead times, in hours, that forecasts are compared at.
LEADS: Final = (1, 3, 6)
LONGEST_LEAD: Final = max(LEADS) * 3600
# Writes are gathered for this long; Home Assistant flushes them on shutdown.
SAVE_DELAY: Final = 300
STORAGE_VERSION: Final = 1
# The averaged quantities, in the order rows list them.
_MEANS: Final = ("indoor", "outdoor", "told", "power", "price", "reported", "floor")
# Averaged over time: [sum of value times seconds, seconds].
_SUPPLY: Final = "supply"
_SETPOINT: Final = "setpoint"
_HELD: Final = (_SUPPLY, _SETPOINT)
# Check verdicts: every one seen in the bucket, in the order first seen.
_STATUSES: Final = ("supply_status", "reported_status")


@dataclass(frozen=True, slots=True)
class Sample:
    """What one regulation saw. None where it had no value."""

    indoor: float | None
    outdoor: float | None
    # The temperature the heat pump was told.
    told: float | None
    # The heat the model expects for that, in W.
    power: float | None
    price: float | None
    paused: bool
    # The outdoor temperature the heat pump says it reads.
    reported: float | None = None
    # The model's floor slab temperature, only with floor heating.
    floor: float | None = None
    # Verdicts of the supply and reported checks.
    supply_status: str | None = None
    reported_status: str | None = None


def history_store(hass: HomeAssistant, entry_id: str) -> Store:
    """Where one entry's history is kept between restarts."""
    return Store(hass, STORAGE_VERSION, f"{DOMAIN}.history.{entry_id}")


def _bucket(time: float) -> int:
    return int(time // BUCKET) * BUCKET


def _iso(time: float) -> str:
    return datetime.fromtimestamp(time, tz=UTC).isoformat()


def _mean(pair: list[float] | None) -> float | None:
    if not pair or not pair[1]:
        return None
    return pair[0] / pair[1]


class PlanHistory:
    """The last two days of measurements, inputs and forecasts."""

    def __init__(self, store: Store | None = None) -> None:
        self._store = store
        # Bucket start -> quantity -> [sum, count], plus "paused".
        self._buckets: dict[int, dict[str, Any]] = {}
        # Carried-out plans, oldest first: (made_at, time_step, indoor).
        self._plans: list[tuple[float, float, list[float]]] = []
        # The last reading of each quantity averaged over time, and since
        # when it has held.
        self._held: dict[str, tuple[float, float] | None] = dict.fromkeys(_HELD)

    async def async_load(self) -> None:
        """Read the history saved before the last restart.

        History that does not load is dropped: losing it must never stop
        Kompromiss from starting.
        """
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

    async def async_save(self) -> None:
        """Write the history now, for when Kompromiss stops."""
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
            for name in _HELD:
                if name in values:
                    total, seconds = values[name]
                    bucket[name] = [float(total), float(seconds)]
            for name in _STATUSES:
                if name in values:
                    bucket[name] = [str(status) for status in values[name]]
            if "learned" in values:
                bucket["learned"] = bool(values["learned"])
            if "update" in values:
                update = values["update"]
                bucket["update"] = _update(
                    update["from"],
                    update["at"],
                    update["learned"],
                    update.get("residual"),
                    update.get("unexplained_heat"),
                )
            buckets[int(start)] = bucket
        plans = [
            (float(made_at), float(step), [float(value) for value in indoor])
            for made_at, step, indoor in data["plans"]
        ]
        self._buckets = buckets
        self._plans = sorted(plans, key=lambda plan: plan[0])

    def _serialize(self) -> dict[str, Any]:
        return {
            "buckets": {str(start): values for start, values in self._buckets.items()},
            "plans": [list(plan) for plan in self._plans],
        }

    def record(
        self,
        now: float,
        sample: Sample,
        plan: list[float] | None = None,
        time_step: float | None = None,
    ) -> None:
        """Add what one regulation saw and, if it was carried out, its plan.

        `plan` is the projected indoor temperature at the start of each plan
        step, so plan[0] is the measurement and plan[k] is k time steps later.
        """
        start = _bucket(now)
        bucket = self._buckets.setdefault(start, {"paused": False})
        for name in _MEANS:
            value = getattr(sample, name)
            if value is None or not math.isfinite(value):
                continue
            pair = bucket.setdefault(name, [0.0, 0])
            pair[0] += float(value)
            pair[1] += 1
        for name in _STATUSES:
            status = getattr(sample, name)
            if status is not None and status not in bucket.setdefault(name, []):
                bucket[name].append(status)
        bucket["paused"] = bucket["paused"] or sample.paused

        first_in_bucket = not self._plans or _bucket(self._plans[-1][0]) != start
        if plan and time_step and not sample.paused and first_in_bucket:
            # A lead can fall up to one bucket after the plan was made.
            needed = math.ceil((LONGEST_LEAD + BUCKET) / time_step) + 1
            self._plans.append(
                (now, float(time_step), [float(value) for value in plan[:needed]])
            )

        self._prune(now)
        if self._store is not None:
            self._store.async_delay_save(self._serialize, SAVE_DELAY)

    def record_learning(  # pylint: disable=too-many-arguments
        self,
        start: float,
        end: float,
        *,
        learned: bool,
        residual: float | None,
        unexplained_heat: float | None,
    ) -> None:
        """Note that the estimator closed the window from `start` to `end`.

        Every bucket the window touched is marked learned from or not; a
        bucket two windows touched counts as learned only if both were. The
        bucket the window ended in keeps the residual and the unexplained heat
        after the update. Noting the same window again changes nothing.
        """
        last = self._buckets.get(_bucket(end), {}).get("update")
        if last is not None and last["at"] == end:
            return
        since = max(_bucket(start), _bucket(end - RETENTION))
        while since < end:
            bucket = self._buckets.setdefault(since, {"paused": False})
            bucket["learned"] = bucket.get("learned", True) and learned
            since += BUCKET
        self._buckets.setdefault(_bucket(end), {"paused": False})["update"] = _update(
            start, end, learned, residual, unexplained_heat
        )
        if self._store is not None:
            self._store.async_delay_save(self._serialize, SAVE_DELAY)

    def record_supply(self, now: float, value: float | None) -> None:
        """Note a supply water reading. It holds until the next one.

        None, for an unavailable sensor, holds nothing, so the chart breaks
        its line there.
        """
        self._record_held(_SUPPLY, now, value)

    def record_setpoint(self, now: float, value: float | None) -> None:
        """Note the heat pump's reported heating setpoint, like the supply."""
        self._record_held(_SETPOINT, now, value)

    def _record_held(self, name: str, now: float, value: float | None) -> None:
        self._hold(name, now)
        if value is None or not math.isfinite(value):
            self._held[name] = None
        else:
            self._held[name] = (now, float(value))

    def _hold(self, name: str, now: float) -> None:
        """Add the held reading to each bucket it held in, up to now."""
        held = self._held[name]
        if held is None:
            return
        since, value = held
        # Never further back than the history reaches.
        since = max(since, _bucket(now - RETENTION))
        while since < now:
            start = _bucket(since)
            until = min(start + BUCKET, now)
            bucket = self._buckets.setdefault(start, {"paused": False})
            pair = bucket.setdefault(name, [0.0, 0.0])
            pair[0] += value * (until - since)
            pair[1] += until - since
            since = until
        self._held[name] = (now, value)

    def _prune(self, now: float) -> None:
        oldest = _bucket(now - RETENTION)
        for start in [start for start in self._buckets if start < oldest]:
            del self._buckets[start]
        # Plans are kept a lead longer than the buckets they forecast.
        keep_from = oldest - LONGEST_LEAD - BUCKET
        self._plans = [plan for plan in self._plans if plan[0] >= keep_from]

    def predicted(self, at: float, lead: float) -> float | None:
        """What the plan made `lead` seconds before `at` expected indoors at `at`.

        Only a plan made within one bucket of that moment counts, so a gap
        such as a restart leaves no forecast rather than a stale one.
        """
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
            # Past the end of the plan.
            return None
        below = math.floor(position)
        if below == last:
            return indoor[last]
        share = position - below
        return indoor[below] * (1 - share) + indoor[below + 1] * share

    def rows(self, now: float, hours: float) -> list[dict[str, Any]]:
        """One row per bucket over the last `hours`, oldest first.

        The current bucket ends at `now`. Buckets without readings, such as
        during a restart, have nulls so a chart breaks its lines there.
        """
        # The readings held now count up to now.
        for name in _HELD:
            self._hold(name, now)
        current = _bucket(now)
        start = _bucket(now - min(hours * 3600, RETENTION))
        rows = []
        while start <= current:
            end = min(start + BUCKET, now)
            if end > start:
                bucket = self._buckets.get(start, {})
                middle = (start + end) / 2
                row: dict[str, Any] = {"start": _iso(start), "end": _iso(end)}
                for name in _MEANS:
                    row[name] = _mean(bucket.get(name))
                for name in _HELD:
                    row[name] = _mean(bucket.get(name))
                for name in _STATUSES:
                    row[name] = list(bucket.get(name) or []) or None
                row["paused"] = bool(bucket.get("paused", False))
                update = bucket.get("update") or {}
                row["learned"] = bucket.get("learned")
                row["residual"] = update.get("residual")
                row["unexplained_heat"] = update.get("unexplained_heat")
                row["predicted"] = {
                    str(lead): self.predicted(middle, lead * 3600) for lead in LEADS
                }
                rows.append(row)
            start += BUCKET
        return rows

    def learning(self, now: float, hours: float) -> list[dict[str, Any]]:
        """Each window the estimator closed over the last `hours`, oldest first.

        With the check verdicts seen while it was open, so a window that was
        not learned from shows why.
        """
        oldest = _bucket(now - min(hours * 3600, RETENTION))
        result = []
        for start in sorted(self._buckets):
            update = self._buckets[start].get("update")
            if start < oldest or update is None:
                continue
            touched = [
                self._buckets[since]
                for since in sorted(self._buckets)
                if since < update["at"] and since + BUCKET > update["from"]
            ]
            entry: dict[str, Any] = {
                "from": _iso(update["from"]),
                "to": _iso(update["at"]),
                "learned": update["learned"],
                "residual": update["residual"],
                "unexplained_heat": update["unexplained_heat"],
            }
            for name in _STATUSES:
                seen: list[str] = []
                for bucket in touched:
                    seen += [s for s in bucket.get(name, []) if s not in seen]
                entry[name] = seen or None
            entry["paused"] = any(bucket.get("paused") for bucket in touched)
            result.append(entry)
        return result


def _update(
    start: float,
    end: float,
    learned: bool,
    residual: float | None,
    unexplained_heat: float | None,
) -> dict[str, Any]:
    """One closed estimator window, as kept in the bucket it ended in."""
    return {
        "from": float(start),
        "at": float(end),
        "learned": bool(learned),
        "residual": None if residual is None else float(residual),
        "unexplained_heat": (
            None if unexplained_heat is None else float(unexplained_heat)
        ),
    }


def accuracy(rows: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """How far the forecasts at each lead were from what was measured.

    The error is measured minus predicted, so a positive bias means the house
    ended up warmer than the plan expected.
    """
    result = []
    for lead in LEADS:
        errors = [
            row["indoor"] - row["predicted"][str(lead)]
            for row in rows
            if row["indoor"] is not None and row["predicted"][str(lead)] is not None
        ]
        result.append(
            {
                "lead": lead,
                "count": len(errors),
                "bias": sum(errors) / len(errors) if errors else None,
                "mean_abs": (
                    sum(abs(error) for error in errors) / len(errors)
                    if errors
                    else None
                ),
            }
        )
    return result
