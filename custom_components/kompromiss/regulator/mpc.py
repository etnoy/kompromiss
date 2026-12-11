from __future__ import annotations

import asyncio
import logging
import math
import time
from collections.abc import Callable
from dataclasses import replace
from datetime import UTC, datetime
from typing import Any, Final

import numpy as np

from ..const import (
    DEFAULT_ELECTRICITY_PRICE_ENABLED,
    DEFAULT_HEAT_CURVE_INTERCEPT,
    DEFAULT_HEAT_CURVE_SLOPE,
    DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
    DEFAULT_LEARNING_GATE,
    DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
    DEFAULT_MAXIMUM_INDOOR_TEMPERATURE,
    DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE,
    DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
    DEFAULT_OUTDOOR_RAMP_LIMIT,
    DEFAULT_PREDICTION_HORIZON,
    DEFAULT_SAVINGS,
    DEFAULT_TARGET_TEMPERATURE,
    DEFAULT_TIME_STEP,
    ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE,
    ELECTRICITY_PRICE_TIME_STEP,
)
from ..models import ControllerState
from ..services.forecast import outdoor_forecast
from . import Regulator
from .compressor import Compressor
from .efficiency import Electricity
from .hot_water import HotWater
from .house import (
    EMITTER,
    HEATING,
    ROOM,
    STATES,
    HouseModel,
    HouseParameters,
    prior,
)
from .identify import ADDON_HIGHEST_GAIN, SupplyCurve, better_than_prior
from .kalman import HouseFilter
from .planner import PlannerSettings, plan
from .weights import (
    DEFAULT_MARGIN,
    HIGHEST_MARGIN,
    MARGIN_BAND_SHARE,
    MEAN_SHARE,
    authority,
    price_weight,
)

_LOGGER: Final = logging.getLogger(__name__)


IDLE_TOLERANCE: Final = 0.2
PROBE_WEIGHT: Final = 0.2
PROBE_AMPLITUDE: Final = 3.0
PROBE_PERIOD_HOURS: Final = 6.0
REFERENCE_DIFFERENCE: Final = 5.0
PRICED_PASSES: Final = 2
CURVE_CORRECTION_HOURS: Final = 3.0
CURVE_CORRECTION_LIMIT: Final = 15.0
CURVE_CORRECTION_MARGIN: Final = 2.0


class MPCParameters:
    heat_curve_slope: float = DEFAULT_HEAT_CURVE_SLOPE
    heat_curve_intercept: float = DEFAULT_HEAT_CURVE_INTERCEPT
    maximum_supply_temperature: float = DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE

    target_temperature: float = DEFAULT_TARGET_TEMPERATURE
    minimum_indoor_temperature: float = DEFAULT_MINIMUM_INDOOR_TEMPERATURE
    maximum_indoor_temperature: float = DEFAULT_MAXIMUM_INDOOR_TEMPERATURE

    prediction_horizon: int = DEFAULT_PREDICTION_HORIZON
    time_step: float = DEFAULT_TIME_STEP
    outdoor_ramp_limit: float = DEFAULT_OUTDOOR_RAMP_LIMIT
    lowest_simulated_temperature: float = DEFAULT_LOWEST_SIMULATED_TEMPERATURE
    highest_simulated_temperature: float = DEFAULT_HIGHEST_SIMULATED_TEMPERATURE

    savings: float = DEFAULT_SAVINGS
    electricity_price_enabled: bool = DEFAULT_ELECTRICITY_PRICE_ENABLED
    learning_gate: bool = DEFAULT_LEARNING_GATE

    def __repr__(self) -> str:
        all_attrs = {
            k: v
            for k, v in type(self).__dict__.items()
            if not k.startswith("_") and not callable(v)
        }
        all_attrs.update(self.__dict__)
        attrs = "\n".join(f"{key}={value!r}" for key, value in all_attrs.items())
        return f"MPCParameters({attrs})"


_SETTINGS: Final = tuple(
    name
    for name in vars(MPCParameters)
    if not name.startswith("_") and not callable(getattr(MPCParameters, name))
)


class MPCRegulator(Regulator):  # pylint: disable=too-many-instance-attributes,too-many-public-methods
    def __init__(self, clock: Callable[[], float] = time.time) -> None:
        self._state: ControllerState = ControllerState()
        self._parameters = MPCParameters()
        self._clock = clock
        self._told: tuple[float, float] | None = None
        self._filter = HouseFilter()
        self._filtered_at: float | None = None
        self._held_outdoor: float | None = None
        self._fitted: HouseParameters | None = None
        self._fit: dict[str, Any] | None = None
        self._fitted_curve: SupplyCurve | None = None
        self._heating: str | None = None
        self._curve_correction = 0.0
        self._water_sensor: str | None = None
        self._electricity = Electricity()
        self._power_sensors: tuple[str, ...] | None = None
        self._addon_heaters: tuple[str, ...] | None = None
        self._addon_gain = 0.0
        self.compressor = Compressor()
        self.hot_water = HotWater()
        self._confidence = 0.0
        self._probe = False
        self._margin = DEFAULT_MARGIN
        self._planning = asyncio.Lock()
        self._pending_confidence: tuple[float, bool] | None = None
        super().__init__()

    @property
    def heating(self) -> str | None:
        return self._heating

    @property
    def parameters(self) -> HouseParameters:
        if self._fitted is not None:
            return self._fitted
        return prior(self._heating)

    def model(self) -> HouseModel:
        return HouseModel(self.parameters)

    @property
    def settings_curve(self) -> SupplyCurve:
        p = self._parameters
        return SupplyCurve(
            float(p.heat_curve_slope), float(p.heat_curve_intercept), "settings"
        )

    @property
    def base_curve(self) -> SupplyCurve:
        return self._fitted_curve or self.settings_curve

    @property
    def curve(self) -> SupplyCurve:
        base = self.base_curve
        return replace(base, intercept=base.intercept + self._curve_correction)

    def use_water_sensor(self, entity_id: str | None) -> None:
        if self._water_sensor is not None and entity_id != self._water_sensor:
            self._fitted_curve = None
            self._curve_correction = 0.0
        self._water_sensor = entity_id

    @property
    def electricity(self) -> Electricity:
        return self._electricity

    def use_power_sensors(self, entity_ids: tuple[str, ...]) -> None:
        if self._power_sensors is not None and entity_ids != self._power_sensors:
            self._electricity = Electricity()
        if not entity_ids:
            self._electricity = Electricity()
        self._power_sensors = tuple(entity_ids)

    @property
    def addon_gain(self) -> float:
        return self._addon_gain

    def use_addon_heaters(self, entity_ids: tuple[str, ...]) -> None:
        if self._addon_heaters is not None and entity_ids != self._addon_heaters:
            self._addon_gain = 0.0
        if not entity_ids:
            self._addon_gain = 0.0
        self._addon_heaters = tuple(entity_ids)

    def _fitted_addon_gain(self, result: dict[str, Any]) -> float:
        addon = result.get("addon") or {}
        if not self._addon_heaters or not addon.get("used"):
            return 0.0
        return min(max(float(addon.get("gain") or 0.0), 0.0), ADDON_HIGHEST_GAIN)

    @property
    def compressor_weight(self) -> float:
        return self.compressor.weight

    def use_compressor_sensor(self, entity_id: str | None) -> None:
        self.compressor.use(entity_id)

    def compressor_share(self, reading: float | None) -> float | None:
        return self.compressor.share_of(reading)

    async def async_apply_electricity(self, electricity: Electricity) -> None:
        async with self._planning:
            self._electricity = electricity

    async def async_apply_fit(self, result: dict[str, Any]) -> bool:
        async with self._planning:
            return self.apply_fit(result)

    def apply_fit(self, result: dict[str, Any]) -> bool:
        curve = result.get("supply_curve")
        if curve and curve.get("source") != "settings":
            fitted_curve = SupplyCurve.from_dict(curve)
            if fitted_curve != self._fitted_curve:
                self._fitted_curve = fitted_curve
                self._curve_correction = 0.0
        self._fit = {key: value for key, value in result.items() if key != "prior"}
        before = self.parameters
        if result.get("heating") in HEATING:
            self._heating = result["heating"]
        accepted = False
        if result.get("chosen") == "prior" or not better_than_prior(result):
            self._fitted = None
            self._addon_gain = (
                self._fitted_addon_gain(result)
                if result.get("chosen") == "prior"
                else 0.0
            )
            self.compressor.apply(
                result.get("compressor"), result.get("chosen") == "prior"
            )
        elif result.get("confidence") != "low":
            accepted = True
            self._fitted = HouseParameters.from_dict(result["parameters"])
            self._addon_gain = self._fitted_addon_gain(result)
            self.compressor.apply(result.get("compressor"), True)
        changed = self.parameters != before
        if changed:
            self._filter.loosen()
        if accepted:
            self._filter.adopt(result.get("emitter"), result.get("disturbance"))
        return changed

    @property
    def fit(self) -> dict[str, Any] | None:
        return self._fit

    @property
    def fitted(self) -> bool:
        return self._fitted is not None

    def set_confidence(self, confidence: float, probe: bool) -> None:
        value = (min(max(float(confidence), 0.0), 1.0), bool(probe))
        if self._planning.locked():
            self._pending_confidence = value
            return
        self._confidence, self._probe = value

    @property
    def comfort_margin(self) -> float:
        p = self._parameters
        return max(
            float(p.target_temperature) - float(p.minimum_indoor_temperature), 0.0
        )

    @property
    def confidence(self) -> float:
        return 1.0 if not self._parameters.learning_gate else self._confidence

    @property
    def authority(self) -> float:
        return authority(self.confidence)

    def set_margin(self, margin: float) -> None:
        self._margin = max(float(margin), 0.0)

    def _capped_margin(self, band: float) -> float:
        return min(self._margin, HIGHEST_MARGIN, max(band, 0.0) * MARGIN_BAND_SHARE)

    @property
    def margin(self) -> float:
        p = self._parameters
        return self._capped_margin(
            float(p.target_temperature) - float(p.minimum_indoor_temperature)
        )

    @property
    def upper_margin(self) -> float:
        p = self._parameters
        return self._capped_margin(
            float(p.maximum_indoor_temperature) - float(p.target_temperature)
        )

    @property
    def price_share(self) -> float:
        return self.confidence

    @property
    def probing(self) -> bool:
        return (
            bool(self._parameters.learning_gate) and self._probe and self.confidence < 1
        )

    def learned(self) -> dict[str, Any]:
        return {
            "version": 3,
            "heating": self._heating,
            "parameters": None if self._fitted is None else self._fitted.as_dict(),
            "supply_curve": (
                None if self._fitted_curve is None else self._fitted_curve.as_dict()
            ),
            "curve_correction": self._curve_correction,
            "water_sensor": self._water_sensor,
            "electricity": self._electricity.as_dict(),
            "power_sensors": (
                None if self._power_sensors is None else list(self._power_sensors)
            ),
            "addon_heaters": (
                None if self._addon_heaters is None else list(self._addon_heaters)
            ),
            "addon_gain": self._addon_gain,
            "compressor_sensor": self.compressor.sensor,
            "compressor": self.compressor.saved(),
            "hot_water": self.hot_water.saved(),
            "filter": self._filter.saved(),
            "filtered_at": self._filtered_at,
            "fit": self._fit,
        }

    def restore_learned(self, saved: dict[str, Any]) -> None:
        version = saved.get("version")
        if version not in (2, 3):
            return
        try:
            if version == 2:
                floor = bool(saved.get("floor_heating"))
                saved = saved | {"heating": "floor" if floor else "radiators"}
                if bool(saved.get("fitted_for")) != floor:
                    saved = saved | {"parameters": None}
            if saved.get("heating") in HEATING:
                self._heating = saved["heating"]
            if saved.get("parameters"):
                self._fitted = HouseParameters.from_dict(saved["parameters"])
            if saved.get("supply_curve"):
                self._fitted_curve = SupplyCurve.from_dict(saved["supply_curve"])
            self._curve_correction = float(saved.get("curve_correction") or 0.0)
            water_sensor = saved.get("water_sensor")
            self._water_sensor = str(water_sensor) if water_sensor else None
            self._electricity = Electricity.from_dict(saved.get("electricity"))
            power_sensors = saved.get("power_sensors")
            self._power_sensors = (
                None if power_sensors is None else tuple(map(str, power_sensors))
            )
            addon_heaters = saved.get("addon_heaters")
            self._addon_heaters = (
                None if addon_heaters is None else tuple(map(str, addon_heaters))
            )
            self._addon_gain = min(
                max(float(saved.get("addon_gain") or 0.0), 0.0), ADDON_HIGHEST_GAIN
            )
            self.compressor.restore(
                saved.get("compressor_sensor"), saved.get("compressor")
            )
            self.hot_water.restore(saved.get("hot_water"))
            if saved.get("filter"):
                self._filter.restore(saved["filter"])
                self._filtered_at = saved.get("filtered_at")
            self._fit = saved.get("fit")
        except (KeyError, TypeError, ValueError) as err:
            _LOGGER.warning("Starting to learn the house again: %s", err)
            self.clear_learned()

    def clear_learned(self) -> None:
        self._fitted = None
        self._heating = None
        self._fitted_curve = None
        self._curve_correction = 0.0
        self._electricity = Electricity()
        self._addon_gain = 0.0
        self.compressor.forget()
        self.hot_water = HotWater()
        self._fit = None
        self._filter = HouseFilter()
        self._filtered_at = None
        self._held_outdoor = None
        self._state.learning = None

    def set_state(self, state: ControllerState) -> None:
        self._state = state

    def set_told(self, told: tuple[float, float] | None) -> None:
        self._told = told

    def get_state(self) -> ControllerState:
        return self._state

    def update_parameters_from_options(self, options: dict) -> None:
        for key, value in options.items():
            if key in _SETTINGS:
                setattr(self._parameters, key, value)

    @property
    def time_step(self) -> float:
        return float(self._parameters.time_step)

    @property
    def ramp_limit(self) -> float:
        return float(self._parameters.outdoor_ramp_limit)

    def reach(self, elapsed: float) -> float:
        return self.ramp_limit * min(max(elapsed, 0.0) / self.time_step, 1.0)

    def _reference_heat(self, outdoor: float) -> float:
        p = self.parameters
        difference = max(
            float(self._parameters.target_temperature) - outdoor, REFERENCE_DIFFERENCE
        )
        return p.emitter_room * p.room_outdoor * difference / p.room_emitter

    def heat_for(self, told: float) -> float | None:
        emitter = self._filter.emitter
        outdoor = self._state.actual_outdoor_temperature
        if emitter is None or outdoor is None:
            return None
        flow = self.model().flow(float(self.curve(told)), emitter)
        return 100.0 * flow / self._reference_heat(outdoor)

    def _bounds(self) -> tuple[float, float]:
        p = self._parameters
        lowest = float(p.lowest_simulated_temperature)
        highest = min(float(p.highest_simulated_temperature), p.target_temperature)
        if lowest > highest:
            raise RuntimeError(
                "No simulated outdoor temperature fits the configured range "
                f"({p.lowest_simulated_temperature} to "
                f"{p.highest_simulated_temperature} °C) below the target"
            )
        return lowest, highest

    def _configured_bounds(self, real: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
        lowest, highest = self._bounds()
        low = np.full(len(real), lowest)
        high = np.full(len(real), highest)
        supply_limit = self.curve.told_for(
            float(self._parameters.maximum_supply_temperature)
        )
        if supply_limit is not None:
            low = np.maximum(lowest, np.minimum(real, supply_limit))
        return low, high

    def _per_step_bounds(
        self, real: np.ndarray, ramp_start: tuple[float, float]
    ) -> tuple[np.ndarray, np.ndarray]:
        _, highest = self._bounds()
        low, high = self._configured_bounds(real)
        count = len(real)
        reach = self.authority
        if math.isfinite(reach):
            low = np.maximum(low, real - reach)
            high = np.minimum(high, real + reach)
        if self._state.cold_rooms:
            high = np.minimum(high, real)
        low = np.minimum(low, highest)
        high = np.maximum(high, low)

        start, first = ramp_start
        up, down = start + first, start - first
        for step in range(count):
            low[step] = min(low[step], up)
            high[step] = max(high[step], down)
            up, down = low[step] + self.ramp_limit, high[step] - self.ramp_limit
        return low, high

    def _real_steps(
        self, outdoor_temperatures: np.ndarray, measured: float
    ) -> tuple[np.ndarray, np.ndarray]:
        _, highest = self._bounds()
        real = np.array(outdoor_temperatures, dtype=float)
        real[0] = measured
        return real > highest, real

    def _prices(self, horizon: int) -> np.ndarray:
        prices = self._state.electricity_price
        indices = [
            min(
                len(prices) - 1,
                int(step * self._parameters.time_step // ELECTRICITY_PRICE_TIME_STEP),
            )
            for step in range(horizon)
        ]
        step_prices = np.array([prices[index].price for index in indices], dtype=float)
        return np.maximum(step_prices, 0.0)

    def _horizon(self) -> tuple[int, bool]:
        horizon = int(self._parameters.prediction_horizon)
        if not self._parameters.electricity_price_enabled:
            return horizon, False
        prices = self._state.electricity_price
        covered = len(prices) * ELECTRICITY_PRICE_TIME_STEP
        if covered >= horizon * self._parameters.time_step:
            return horizon, True
        if covered < 3600 * ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE:
            _LOGGER.warning(
                "Electricity prices cover only %.1f hours. "
                "Planning for comfort alone until more prices are available.",
                covered / 3600,
            )
            return horizon, False
        truncated = int(covered // self._parameters.time_step)
        _LOGGER.warning(
            "Electricity prices cover only %.1f hours. "
            "Shortening the prediction horizon from %d to %d steps.",
            covered / 3600,
            horizon,
            truncated,
        )
        return truncated, True

    def _ramp_start(self, now: float, outdoor: float) -> tuple[float, float]:
        lowest, highest = self._bounds()
        if self._told is None:
            start, reach = outdoor, self.ramp_limit
        else:
            told_at, start = self._told
            reach = self.reach(now - told_at)
        return min(highest, max(lowest, start)), reach

    def _outdoor_temperatures(
        self, now: float, horizon: int, measured: float
    ) -> tuple[np.ndarray, bool]:
        forecast = outdoor_forecast(
            self._state.outdoor_forecast,
            now,
            float(self._parameters.time_step),
            horizon,
            measured,
        )
        if forecast is None:
            return np.full(horizon, measured), False
        return forecast, True

    def _told_since(self) -> float:
        state = self._state
        if state.handed_back or self._told is None:
            return float(state.actual_outdoor_temperature)
        return float(self._told[1])

    def _correct_curve(self, hours: float, delivered: float) -> None:
        told = self._told_since()
        aimed = float(self.curve(told))
        emitter = self._filter.emitter
        warmest = float(self._parameters.maximum_supply_temperature)
        if emitter is None or max(aimed, delivered) >= warmest - 1:
            return
        if aimed <= delivered < emitter + CURVE_CORRECTION_MARGIN:
            return
        offset = delivered - float(self.base_curve(told))
        share = 1 - math.exp(-hours / CURVE_CORRECTION_HOURS)
        corrected = self._curve_correction + share * (offset - self._curve_correction)
        self._curve_correction = min(
            max(corrected, -CURVE_CORRECTION_LIMIT), CURVE_CORRECTION_LIMIT
        )

    def _filter_reading(self, now: float, model: HouseModel) -> None:
        state = self._state
        indoor = float(state.indoor_temperature)
        outdoor = float(state.actual_outdoor_temperature)
        supply = (
            state.delivered_setpoint
            if state.delivered_setpoint is not None
            else float(self.curve(self._told_since()))
        )
        delivered = (
            state.delivered_setpoint
            if state.delivered_setpoint is not None
            else state.delivered_supply
        )
        gap = None if self._filtered_at is None else now - self._filtered_at
        if not self._filter.started or gap is None or gap > 3 * 3600 or gap < 0:
            self._filter.start(model, indoor, supply, outdoor)
        else:
            stopped = state.compressor is not None and state.compressor <= 0
            if (
                delivered is not None
                and state.supply_trusted
                and not state.addon
                and not stopped
            ):
                self._correct_curve(gap / 3600, float(delivered))
            hot_water = 0.0 if state.hot_water is None else float(state.hot_water)
            if state.hot_water is not None:
                self.hot_water.learn(gap / 3600, hot_water)
            self._filter.predict(
                model,
                gap / 3600,
                supply,
                self._held_outdoor if self._held_outdoor is not None else outdoor,
                trusted=state.supply_trusted,
                hot_water=hot_water,
                addon=self._addon_gain * (state.addon or 0.0),
                running=self.compressor.factor(
                    self.compressor.share_of(state.compressor)
                ),
            )
            self._filter.update(indoor)
        self._filtered_at = now
        self._held_outdoor = outdoor

    def learning(self) -> dict[str, Any]:
        model = self.model()
        return {
            "fitted": self.fitted,
            "heating": self._heating,
            "parameters": self.parameters.as_dict(),
            "model": model.describe(),
            "supply_curve": self.curve.as_dict(),
            "curve_correction": self._curve_correction,
            "electricity": self._electricity.as_dict(),
            "hot_water": self.hot_water.describe(),
            "addon": {"gain": self._addon_gain},
            "compressor": self.compressor.describe(),
            "confidence": self.confidence,
            "authority": None if math.isinf(self.authority) else self.authority,
            "margin": self.margin,
            "price_share": self.price_share,
            "probing": self.probing,
            "gate": bool(self._parameters.learning_gate),
            "filter": {
                "room": self._filter.room,
                "emitter": self._filter.emitter,
                "disturbance": self._filter.disturbance,
                "spread": self._filter.spread(),
                "innovation": self._filter.innovation,
            },
            "fit": self._fit,
        }

    def _probe_targets(self, now: float, real: np.ndarray) -> np.ndarray:
        reach = min(self.authority, PROBE_AMPLITUDE)
        hours = (now + np.arange(len(real)) * self.time_step) / 3600
        sign = np.where(np.sin(2 * np.pi * hours / PROBE_PERIOD_HOURS) >= 0, 1, -1)
        return real + reach * sign

    def _hand_back(
        self, model: HouseModel, outdoor: float, disturbance: float
    ) -> float:
        target = float(self._parameters.target_temperature)
        gain = model.supply_gain()
        settled = outdoor + disturbance * model.disturbance_gain()
        supply = outdoor + (target - settled) / gain if gain > 0 else target
        told = self.curve.told_for(supply)
        return outdoor if told is None else float(told)

    def _settles_at(
        self, model: HouseModel, supply: float, outdoor: float, disturbance: float
    ) -> np.ndarray:
        settled = model.steady_state(supply, outdoor, disturbance)
        if settled[EMITTER] > supply:
            room = outdoor + disturbance / self.parameters.room_outdoor
            settled = np.array([room, room])
        return settled

    def _solve(  # pylint: disable=too-many-arguments,too-many-positional-arguments,too-many-locals
        self,
        model: HouseModel,
        initial_state: np.ndarray,
        outdoor_temperatures: np.ndarray,
        real_steps: tuple[np.ndarray, np.ndarray],
        ramp_start: tuple[float, float],
        prices: np.ndarray | None,
        now: float,
    ) -> dict[str, np.ndarray | float | None]:
        horizon = len(outdoor_temperatures)
        outdoor_steps = np.asarray(outdoor_temperatures, dtype=float)
        electricity = self._electricity
        sends_real, real = real_steps
        lowest, highest = self._per_step_bounds(real, ramp_start)
        disturbance = self._filter.disturbance
        curve = self.curve

        final_outdoor = float(outdoor_temperatures[-1])
        holds_target = self._hand_back(model, final_outdoor, disturbance)
        hand_back = min(highest[-1], max(lowest[-1], holds_target))
        configured_low, configured_high = self._configured_bounds(real[-1:])
        settling = min(
            float(configured_high[0]), max(float(configured_low[0]), holds_target)
        )
        final_supply = float(curve(real[-1] if sends_real[-1] else settling))
        settles_at = self._settles_at(model, final_supply, final_outdoor, disturbance)
        real_supply = np.array([float(curve(value)) for value in real])
        probing = self.probing
        probe = (
            self._probe_targets(now, real)
            if probing
            else np.array(outdoor_temperatures, dtype=float)
        )

        previous_simulated, first_reach = ramp_start
        arguments = {
            "initial_state": initial_state,
            "outdoor": outdoor_temperatures,
            "disturbance": disturbance,
            "sends_real": sends_real.astype(float),
            "real_supply": real_supply,
            "previous_simulated": previous_simulated,
            "first_reach": first_reach,
            "lowest": lowest,
            "highest": highest,
            "hand_back": hand_back,
            "settles_at": settles_at,
            "probe": probe,
            "probe_weight": PROBE_WEIGHT if probing else 0.0,
            "margin": self.margin,
            "upper_margin": self.upper_margin,
            "curve_slope": curve.slope,
            "curve_intercept": curve.intercept,
        }
        simulated, states, idle = self._run(model, False, arguments)
        comfort = np.clip(np.array(simulated).reshape(-1), lowest, highest)
        comfort_states = np.array(states).reshape(STATES, horizon + 1)
        comfort_idle = np.array(idle).reshape(-1)
        result: dict[str, Any] = {"savings": None}
        supply = self._supply(sends_real, real_supply, comfort, comfort_idle)
        heat = self._flow(model, supply, comfort_states)
        weight = price_weight(float(self._parameters.savings), self.price_share)
        hours = self.time_step / 3600
        if prices is not None and float(prices.mean()) > 0 and weight > 0:
            efficiency = electricity.per_heat(supply, outdoor_steps)
            slope = np.full(horizon, electricity.supply)
            mean_price = float(prices.mean())
            usage = float(np.sum((1 - sends_real) * efficiency * heat)) * hours
            reference = self._reference_heat(float(real[0]))
            floor = 0.05 * reference * horizon * hours
            normalizer = mean_price * max(usage, floor)
            mean_prices, heat_prices = self._price_credit(
                mean_price, efficiency, heat * (1 - sends_real)
            )
            around_supply, around_heat = supply, heat
            for _ in range(PRICED_PASSES):
                simulated, states, idle = self._run(
                    model,
                    True,
                    arguments
                    | {
                        "prices": prices,
                        "efficiency": electricity.per_heat(
                            around_supply, outdoor_steps
                        ),
                        "efficiency_slope": slope,
                        "comfort_heat": around_heat,
                        "comfort_supply": around_supply,
                        "mean_price": mean_prices,
                        "heat_price": heat_prices,
                        "comfort_room": float(comfort_states[ROOM, 1:].mean()),
                        "weight": weight / normalizer,
                    },
                )
                planned = np.clip(np.array(simulated).reshape(-1), lowest, highest)
                planned_states = np.array(states).reshape(STATES, horizon + 1)
                planned_idle = np.array(idle).reshape(-1)
                planned_supply = self._supply(
                    sends_real, real_supply, planned, planned_idle
                )
                planned_heat = self._flow(model, planned_supply, planned_states)
                around_supply, around_heat = planned_supply, planned_heat
            cost = float(
                np.sum(
                    (1 - sends_real)
                    * prices
                    * electricity.per_heat(planned_supply, outdoor_steps)
                    * planned_heat
                )
            )
            comfort_cost = float(np.sum((1 - sends_real) * prices * efficiency * heat))
            cost -= float(
                np.sum((1 - sends_real) * heat_prices * (planned_heat - heat))
            )
            if comfort_cost > 0:
                result["savings"] = 1.0 - cost / comfort_cost
            comfort, comfort_states, supply, heat = (
                planned,
                planned_states,
                planned_supply,
                planned_heat,
            )

        sent = np.where(sends_real, real, comfort)
        emitter = float(comfort_states[EMITTER, 0])
        idles_at = curve.told_for(emitter - IDLE_TOLERANCE)
        if (
            not sends_real[0]
            and idles_at is not None
            and curve(float(sent[0])) <= emitter + IDLE_TOLERANCE
        ):
            sent[0] = max(float(sent[0]), min(float(highest[0]), idles_at))
        result |= {
            "sends_real": sends_real,
            "sent": sent,
            "states": comfort_states,
            "supply": supply,
            "heat": 100.0 * heat / self._reference_heat(float(real[0])),
            "power": electricity.power(heat, supply, outdoor_steps),
        }
        return result

    def _price_credit(
        self, mean_price: float, efficiency: np.ndarray, heat: np.ndarray
    ) -> tuple[np.ndarray, np.ndarray]:
        credit = MEAN_SHARE * mean_price
        if self._electricity.source == "assumed":
            return np.full(len(efficiency), credit), np.zeros(len(efficiency))
        total = float(np.sum(heat))
        typical = (
            float(np.sum(heat * efficiency)) / total
            if total > 0
            else float(np.mean(efficiency))
        )
        return np.zeros(len(efficiency)), np.full(len(efficiency), credit * typical)

    def _supply(
        self,
        sends_real: np.ndarray,
        real_supply: np.ndarray,
        simulated: np.ndarray,
        idle: np.ndarray,
    ) -> np.ndarray:
        planned = np.array([float(self.curve(value)) for value in simulated])
        return np.where(sends_real, real_supply, planned) + np.maximum(idle, 0.0)

    @staticmethod
    def _flow(model: HouseModel, supply: np.ndarray, states: np.ndarray) -> np.ndarray:
        emitter = 0.5 * (states[EMITTER, :-1] + states[EMITTER, 1:])
        return model.parameters.water * np.maximum(supply - emitter, 0.0)

    def _run(
        self, model: HouseModel, priced: bool, arguments: dict[str, Any]
    ) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        p = self._parameters
        settings = PlannerSettings(
            time_step=float(p.time_step),
            minimum=float(p.minimum_indoor_temperature),
            maximum=float(p.maximum_indoor_temperature),
            target=float(p.target_temperature),
            ramp=float(p.outdoor_ramp_limit),
        )
        return plan(model, settings, priced, arguments)

    async def async_regulate(self) -> None:
        if self._state is None or not self._state.is_valid():
            raise RuntimeError("Invalid controller state for MPC regulation")

        async with self._planning:
            try:
                await self._async_plan()
            finally:
                if self._pending_confidence is not None:
                    self._confidence, self._probe = self._pending_confidence
                    self._pending_confidence = None

    async def _async_plan(self) -> None:
        horizon, priced = self._horizon()
        outdoor_temperature = float(self._state.actual_outdoor_temperature)
        self._bounds()
        model = self.model()
        now = self._clock()

        self._filter_reading(now, model)
        initial_state = np.array([self._filter.room, self._filter.emitter])

        outdoor_temperatures, forecast_used = self._outdoor_temperatures(
            now, horizon, outdoor_temperature
        )
        real_steps = self._real_steps(outdoor_temperatures, outdoor_temperature)
        ramp_start = self._ramp_start(now, outdoor_temperature)
        prices = self._prices(horizon) if priced else None
        expected = self.hot_water.expected(self.parameters)
        forecast_model = HouseModel(
            replace(expected, water=expected.water * self.compressor.planned)
        )

        start_time = time.perf_counter()
        result = await asyncio.get_running_loop().run_in_executor(
            None,
            lambda: self._solve(
                forecast_model,
                initial_state,
                outdoor_temperatures,
                real_steps,
                ramp_start,
                prices,
                now,
            ),
        )
        self._state.priced = priced
        self._state.plan_savings = result["savings"]
        power = result["power"]
        self._state.plan_energy = (
            None
            if power is None
            else float(np.sum(power)) * self.time_step / 3600 / 1000
        )
        self._state.learning = self.learning()
        self._write_plan(now, horizon, result, outdoor_temperatures, forecast_used)
        self._state.computation_time = (time.perf_counter() - start_time) * 1000

    def _write_plan(  # pylint: disable=too-many-arguments,too-many-positional-arguments
        self,
        now: float,
        horizon: int,
        result: dict[str, Any],
        outdoor_temperatures: np.ndarray,
        forecast_used: bool,
    ) -> None:
        state = self._state
        sent = result["sent"]
        states = result["states"]
        state.projected_indoor_temperature = []
        state.projected_emitter_temperature = []
        state.projected_supply_temperature = []
        state.projected_heat = []
        state.simulated_outdoor_temperatures = []
        state.outdoor_temperature_offsets = []
        state.projected_outdoor_temperature = [] if forecast_used else None
        power = result["power"]
        state.projected_power = None if power is None else []
        sends_real = result["sends_real"]
        for step in range(horizon):
            period = {
                "start_time": datetime.fromtimestamp(
                    now + step * self.time_step, tz=UTC
                ).isoformat(),
                "end_time": datetime.fromtimestamp(
                    now + (step + 1) * self.time_step, tz=UTC
                ).isoformat(),
            }
            state.projected_indoor_temperature.append(
                {**period, "temperature": float(states[ROOM, step])}
            )
            state.projected_emitter_temperature.append(
                {**period, "temperature": float(states[EMITTER, step])}
            )
            state.projected_supply_temperature.append(
                {**period, "temperature": float(result["supply"][step])}
            )
            state.projected_heat.append(
                {**period, "temperature": round(float(result["heat"][step]), 1)}
            )
            state.simulated_outdoor_temperatures.append(
                {**period, "temperature": float(sent[step])}
            )
            offset = (
                0.0
                if sends_real[step]
                else float(sent[step] - outdoor_temperatures[step])
            )
            state.outdoor_temperature_offsets.append({**period, "temperature": offset})
            if state.projected_power is not None:
                state.projected_power.append(
                    {**period, "temperature": float(power[step])}
                )
            if state.projected_outdoor_temperature is not None:
                state.projected_outdoor_temperature.append(
                    {**period, "temperature": float(outdoor_temperatures[step])}
                )
