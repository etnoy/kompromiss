from __future__ import annotations

import logging
import math
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Final

import numpy as np

from ..const import (
    ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE,
    ELECTRICITY_PRICE_TIME_STEP,
)
from ..models import ElectricityPriceData, Plan
from .efficiency import Electricity
from .house import EMITTER, ROOM, HouseModel, HouseParameters
from .identify import SupplyCurve
from .planner import Comfort, Pricing, plan
from .settings import MPCSettings
from .weights import MEAN_SHARE, Trust, price_weight

_LOGGER: Final = logging.getLogger(__name__)

IDLE_TOLERANCE: Final = 0.2
PROBE_WEIGHT: Final = 0.2
PROBE_AMPLITUDE: Final = 3.0
PROBE_PERIOD_HOURS: Final = 6.0
REFERENCE_DIFFERENCE: Final = 5.0
PRICED_PASSES: Final = 2


def price_horizon(
    settings: MPCSettings, prices: Sequence[ElectricityPriceData]
) -> tuple[int, bool]:
    steps = settings.prediction_horizon
    if not settings.electricity_price_enabled:
        return steps, False
    covered = len(prices) * ELECTRICITY_PRICE_TIME_STEP
    if covered >= steps * settings.time_step:
        return steps, True
    if covered < 3600 * ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE:
        _LOGGER.warning(
            "Electricity prices cover only %.1f hours. "
            "Planning for comfort alone until more prices are available.",
            covered / 3600,
        )
        return steps, False
    truncated = int(covered // settings.time_step)
    _LOGGER.warning(
        "Electricity prices cover only %.1f hours. "
        "Shortening the prediction horizon from %d to %d steps.",
        covered / 3600,
        steps,
        truncated,
    )
    return truncated, True


def step_prices(
    settings: MPCSettings, prices: Sequence[ElectricityPriceData], steps: int
) -> np.ndarray:
    indices = [
        min(
            len(prices) - 1,
            int(step * settings.time_step // ELECTRICITY_PRICE_TIME_STEP),
        )
        for step in range(steps)
    ]
    return np.maximum(
        np.array([prices[index].price for index in indices], dtype=float), 0.0
    )


def reference_heat(house: HouseParameters, target: float, outdoor: float) -> float:
    difference = max(target - outdoor, REFERENCE_DIFFERENCE)
    return house.emitter_room * house.room_outdoor * difference / house.room_emitter


@dataclass(frozen=True)
class Bounds:
    lowest: float
    highest: float
    ramp: float
    supply_limit: float | None = None
    reach: float = math.inf
    cold_room: bool = False

    @classmethod
    def of(
        cls, settings: MPCSettings, curve: SupplyCurve, trust: Trust, cold_room: bool
    ) -> Bounds:
        lowest, highest = settings.bounds()
        return cls(
            lowest=lowest,
            highest=highest,
            ramp=settings.outdoor_ramp_limit,
            supply_limit=curve.told_for(settings.maximum_supply_temperature),
            reach=trust.authority,
            cold_room=cold_room,
        )

    def clamp(self, value: float) -> float:
        return min(self.highest, max(self.lowest, value))

    def configured(self, real: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        low = np.full(len(real), self.lowest)
        high = np.full(len(real), self.highest)
        if self.supply_limit is not None:
            low = np.maximum(self.lowest, np.minimum(real, self.supply_limit))
        return low, high

    def per_step(
        self, real: np.ndarray, ramp_start: tuple[float, float]
    ) -> tuple[np.ndarray, np.ndarray]:
        low, high = self.configured(real)
        if math.isfinite(self.reach):
            low = np.maximum(low, real - self.reach)
            high = np.minimum(high, real + self.reach)
        if self.cold_room:
            high = np.minimum(high, real)
        low = np.minimum(low, self.highest)
        high = np.maximum(high, low)

        start, first = ramp_start
        up, down = start + first, start - first
        for step in range(len(real)):
            low[step] = min(low[step], up)
            high[step] = max(high[step], down)
            up, down = low[step] + self.ramp, high[step] - self.ramp
        return low, high


@dataclass(frozen=True, eq=False)
class Problem:
    settings: MPCSettings
    house: HouseParameters
    model: HouseModel
    curve: SupplyCurve
    electricity: Electricity
    trust: Trust
    bounds: Bounds
    initial_state: np.ndarray
    disturbance: float
    outdoor: np.ndarray
    real: np.ndarray
    ramp_start: tuple[float, float]
    now: float
    prices: np.ndarray | None = None
    daily: np.ndarray | None = None
    forecast_used: bool = False

    @property
    def steps(self) -> int:
        return len(self.outdoor)

    @property
    def sends_real(self) -> np.ndarray:
        return self.real > self.bounds.highest

    @property
    def disturbances(self) -> float | np.ndarray:
        if self.daily is None:
            return self.disturbance
        return self.disturbance + self.daily

    def reference_heat(self, outdoor: float) -> float:
        return reference_heat(self.house, self.settings.target_temperature, outdoor)

    def probe_targets(self) -> np.ndarray:
        reach = min(self.trust.authority, PROBE_AMPLITUDE)
        hours = (self.now + np.arange(self.steps) * self.settings.time_step) / 3600
        sign = np.where(np.sin(2 * np.pi * hours / PROBE_PERIOD_HOURS) >= 0, 1, -1)
        return self.real + reach * sign

    def holds_target(self, outdoor: float) -> float:
        model = self.model
        gain = model.supply_gain()
        settled = outdoor + self.disturbance * model.disturbance_gain()
        target = self.settings.target_temperature
        supply = outdoor + (target - settled) / gain if gain > 0 else target
        told = self.curve.told_for(supply)
        return outdoor if told is None else float(told)

    def settles_at(self, supply: float, outdoor: float) -> np.ndarray:
        settled = self.model.steady_state(supply, outdoor, self.disturbance)
        if settled[EMITTER] > supply:
            room = outdoor + self.disturbance / self.house.room_outdoor
            settled = np.array([room, room])
        return settled

    def supply(self, simulated: np.ndarray, idle: np.ndarray) -> np.ndarray:
        planned = np.array([float(self.curve(value)) for value in simulated])
        real = np.array([float(self.curve(value)) for value in self.real])
        return np.where(self.sends_real, real, planned) + np.maximum(idle, 0.0)

    def flow(self, supply: np.ndarray, states: np.ndarray) -> np.ndarray:
        emitter = 0.5 * (states[EMITTER, :-1] + states[EMITTER, 1:])
        return self.model.parameters.water * np.maximum(supply - emitter, 0.0)

    def price_credit(
        self, mean_price: float, efficiency: np.ndarray, heat: np.ndarray
    ) -> tuple[np.ndarray, np.ndarray]:
        credit = MEAN_SHARE * mean_price
        if self.electricity.source == "assumed":
            return np.full(len(efficiency), credit), np.zeros(len(efficiency))
        total = float(np.sum(heat))
        typical = (
            float(np.sum(heat * efficiency)) / total
            if total > 0
            else float(np.mean(efficiency))
        )
        return np.zeros(len(efficiency)), np.full(len(efficiency), credit * typical)

    def comfort(self) -> Comfort:
        real, sends_real = self.real, self.sends_real
        lowest, highest = self.bounds.per_step(real, self.ramp_start)
        final_outdoor = float(self.outdoor[-1])
        holds_target = self.holds_target(final_outdoor)
        configured_low, configured_high = self.bounds.configured(real[-1:])
        settling = min(
            float(configured_high[0]), max(float(configured_low[0]), holds_target)
        )
        final_supply = float(self.curve(real[-1] if sends_real[-1] else settling))
        probing = self.trust.probing
        previous_simulated, first_reach = self.ramp_start
        return Comfort(
            initial_state=self.initial_state,
            outdoor=self.outdoor,
            disturbance=self.disturbances,
            sends_real=sends_real.astype(float),
            real_supply=np.array([float(self.curve(value)) for value in real]),
            previous_simulated=previous_simulated,
            first_reach=first_reach,
            lowest=lowest,
            highest=highest,
            hand_back=min(highest[-1], max(lowest[-1], holds_target)),
            settles_at=self.settles_at(final_supply, final_outdoor),
            probe=self.probe_targets() if probing else self.outdoor,
            probe_weight=PROBE_WEIGHT if probing else 0.0,
            margin=self.trust.margin,
            upper_margin=self.trust.upper_margin,
            curve_slope=self.curve.slope,
            curve_intercept=self.curve.intercept,
        )


@dataclass(frozen=True, eq=False)
class _Outcome:
    simulated: np.ndarray
    states: np.ndarray
    supply: np.ndarray
    heat: np.ndarray
    asked: np.ndarray
    comfort_cost: float

    @property
    def mean_emitter(self) -> np.ndarray:
        return 0.5 * (self.states[EMITTER, :-1] + self.states[EMITTER, 1:])


def _run(
    problem: Problem, comfort: Comfort, pricing: Pricing | None = None
) -> _Outcome:
    planned = plan(problem.model, problem.settings.planner(), comfort, pricing)
    simulated = np.clip(planned.simulated, comfort.lowest, comfort.highest)
    supply = problem.supply(simulated, planned.idle)
    return _Outcome(
        simulated,
        planned.states,
        supply,
        problem.flow(supply, planned.states),
        problem.supply(simulated, np.zeros(len(simulated))),
        planned.comfort_cost,
    )


def _priced(
    problem: Problem, comfort: Comfort, plain: _Outcome, prices: np.ndarray
) -> tuple[_Outcome, float | None]:
    electricity = problem.electricity
    outdoor = problem.outdoor
    unsent = 1 - problem.sends_real
    hours = problem.settings.hours
    weight = price_weight(problem.settings.savings, problem.trust.price_share)
    efficiency = electricity.per_heat(plain.supply, outdoor)
    mean_price = float(prices.mean())
    usage = float(np.sum(unsent * efficiency * plain.heat)) * hours
    floor = (
        0.05 * problem.reference_heat(float(problem.real[0])) * problem.steps * hours
    )
    mean_prices, heat_prices = problem.price_credit(
        mean_price, efficiency, plain.heat * unsent
    )
    weight /= mean_price * max(usage, floor)
    addon_rate = (
        electricity.addon_rate / electricity.watts
        if electricity.addon_knee is not None
        and electricity.watts
        and electricity.source != "assumed"
        else 0.0
    )

    def addon(outcome: _Outcome) -> float:
        return addon_rate * float(
            np.sum(
                unsent
                * prices
                * np.maximum(outcome.asked - (electricity.addon_knee or 0.0), 0.0)
            )
        )

    def total(outcome: _Outcome) -> float:
        paid = (prices - mean_prices) * electricity.per_heat(outcome.supply, outdoor)
        bill = float(np.sum(unsent * (paid - heat_prices) * outcome.heat))
        bill += addon(outcome)
        return outcome.comfort_cost + problem.steps * weight * hours * bill

    around, lowest = plain, total(plain)
    for _ in range(PRICED_PASSES):
        found = _run(
            problem,
            comfort,
            Pricing(
                prices=prices,
                efficiency_base=electricity.base_per_heat(outdoor),
                efficiency_slope=electricity.supply,
                around_supply=around.supply,
                around_emitter=around.mean_emitter,
                mean_price=mean_prices,
                heat_price=heat_prices,
                weight=weight,
                comfort_supply=float(np.sum(plain.supply)),
                addon_knee=electricity.addon_knee if addon_rate > 0 else None,
                addon_rate=addon_rate,
            ),
        )
        score = total(found)
        if score >= lowest:
            break
        around, lowest = found, score
    cost = float(
        np.sum(
            unsent * prices * electricity.per_heat(around.supply, outdoor) * around.heat
        )
    )
    comfort_cost = float(np.sum(unsent * prices * efficiency * plain.heat))
    cost += addon(around)
    comfort_cost += addon(plain)
    cost -= float(np.sum(unsent * heat_prices * (around.heat - plain.heat)))
    savings = 1.0 - cost / comfort_cost if comfort_cost > 0 else None
    return around, savings


def solve(problem: Problem) -> Plan:
    comfort = problem.comfort()
    outcome = _run(problem, comfort)
    savings = None
    prices = problem.prices
    weight = price_weight(problem.settings.savings, problem.trust.price_share)
    if prices is not None and float(prices.mean()) > 0 and weight > 0:
        outcome, savings = _priced(problem, comfort, outcome, prices)

    sends_real = problem.sends_real
    sent = np.where(sends_real, problem.real, outcome.simulated)
    emitter = float(outcome.states[EMITTER, 0])
    idles_at = problem.curve.told_for(emitter - IDLE_TOLERANCE)
    if (
        not sends_real[0]
        and idles_at is not None
        and problem.curve(float(sent[0])) <= emitter + IDLE_TOLERANCE
    ):
        sent[0] = max(float(sent[0]), min(float(comfort.highest[0]), idles_at))
    power = problem.electricity.power(outcome.heat, outcome.supply, problem.outdoor)
    if power is not None:
        power = power + problem.electricity.addon_power(outcome.asked)
    heat = 100.0 * outcome.heat / problem.reference_heat(float(problem.real[0]))
    offset = np.where(sends_real, 0.0, sent - problem.outdoor)
    return Plan(
        start=problem.now,
        step=problem.settings.time_step,
        sent=_values(sent),
        offset=_values(offset),
        indoor=_values(outcome.states[ROOM, :-1]),
        emitter=_values(outcome.states[EMITTER, :-1]),
        supply=_values(outcome.supply),
        heat=tuple(round(float(value), 1) for value in heat),
        power=None if power is None else _values(power),
        outdoor=_values(problem.outdoor) if problem.forecast_used else None,
        savings=savings,
        priced=problem.prices is not None,
    )


def _values(values: np.ndarray) -> tuple[float, ...]:
    return tuple(float(value) for value in values)
