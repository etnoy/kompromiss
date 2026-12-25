from __future__ import annotations

import asyncio
import time
from collections.abc import Callable, Mapping
from dataclasses import replace
from typing import Any

import numpy as np

from ..models import Plan, PlanInputs
from ..services.forecast import outdoor_forecast
from .identify import SupplyCurve
from .learned import LearnedHouse
from .problem import (
    Bounds,
    Problem,
    price_horizon,
    reference_heat,
    solve,
    step_prices,
)
from .settings import MPCSettings
from .weights import DEFAULT_MARGIN, Trust, capped_margin


class MPCRegulator:
    def __init__(self, clock: Callable[[], float] = time.time) -> None:
        self.settings = MPCSettings()
        self.house = LearnedHouse()
        self._clock = clock
        self._confidence = 0.0
        self._probe = False
        self._margin = DEFAULT_MARGIN

    def apply_options(self, options: Mapping[str, Any]) -> None:
        self.settings = self.settings.with_options(options)

    @property
    def base_curve(self) -> SupplyCurve:
        return self.house.base_curve(self.settings)

    @property
    def curve(self) -> SupplyCurve:
        return self.house.curve(self.settings)

    def set_confidence(self, confidence: float, probe: bool) -> None:
        self._confidence = min(max(float(confidence), 0.0), 1.0)
        self._probe = bool(probe)

    def set_margin(self, margin: float) -> None:
        self._margin = max(float(margin), 0.0)

    @property
    def trust(self) -> Trust:
        settings = self.settings
        gate = settings.learning_gate
        confidence = self._confidence if gate else 1.0
        return Trust(
            confidence=confidence,
            probing=gate and self._probe and confidence < 1,
            margin=capped_margin(
                self._margin,
                settings.target_temperature - settings.minimum_indoor_temperature,
            ),
            upper_margin=capped_margin(
                self._margin,
                settings.maximum_indoor_temperature - settings.target_temperature,
            ),
            gate=gate,
        )

    def learning(self) -> dict[str, Any]:
        return self.house.describe(self.settings) | self.trust.describe()

    def heat_for(self, told: float, outdoor: float | None) -> float | None:
        emitter = self.house.filter.emitter
        if emitter is None or outdoor is None:
            return None
        flow = self.house.model().flow(float(self.curve(told)), emitter)
        target = self.settings.target_temperature
        return 100.0 * flow / reference_heat(self.house.parameters, target, outdoor)

    def problem(self, inputs: PlanInputs, now: float) -> Problem:
        settings = self.settings
        steps, priced = price_horizon(settings, inputs.prices)
        forecast = outdoor_forecast(
            list(inputs.forecast), now, settings.time_step, steps, inputs.outdoor
        )
        outdoor = (
            np.full(steps, inputs.outdoor)
            if forecast is None
            else np.asarray(forecast, dtype=float)
        )
        real = outdoor.copy()
        real[0] = inputs.outdoor
        curve = self.curve
        trust = self.trust
        bounds = Bounds.of(settings, curve, trust, inputs.cold_room)
        return Problem(
            settings=settings,
            house=self.house.parameters,
            model=self.house.forecast_model(),
            curve=curve,
            electricity=self.house.electricity,
            trust=trust,
            bounds=bounds,
            initial_state=np.array(
                [self.house.filter.room, self.house.filter.emitter], dtype=float
            ),
            disturbance=self.house.filter.disturbance,
            outdoor=outdoor,
            real=real,
            ramp_start=self._ramp_start(inputs, now, bounds),
            now=now,
            daily=self.house.daily_ahead(now, settings.time_step, steps),
            prices=step_prices(settings, inputs.prices, steps) if priced else None,
            forecast_used=forecast is not None,
        )

    def _ramp_start(
        self, inputs: PlanInputs, now: float, bounds: Bounds
    ) -> tuple[float, float]:
        if inputs.told is None:
            return bounds.clamp(inputs.outdoor), self.settings.outdoor_ramp_limit
        told_at, start = inputs.told
        return bounds.clamp(start), self.settings.reach(now - told_at)

    async def async_plan(self, inputs: PlanInputs) -> Plan:
        self.settings.bounds()
        now = self._clock()
        self.house.observe(now, inputs, self.settings)
        problem = self.problem(inputs, now)
        started = time.perf_counter()
        plan = await asyncio.get_running_loop().run_in_executor(None, solve, problem)
        return replace(plan, computation_ms=(time.perf_counter() - started) * 1000)
