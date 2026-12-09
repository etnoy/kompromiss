"""Model predictive control of the heat pump through its outdoor sensor.

Kompromiss tells the heat pump a fake outdoor temperature u. The heat pump
turns u into supply water with its heat curve, the water warms the emitter
(radiators or a floor slab), and the emitter warms the room (see house.py):

    supply = curve(u)                     learned from the supply sensor
    d emitter / dt = water (supply - emitter) + ...
    d room / dt    = room_emitter (emitter - room) + ... + disturbance

The plan chooses u for each step of the hours ahead. Everything it needs is
learned or follows from the comfort settings and one slider:

- The house: four rates, from a prior for radiators or floor heating, fitted
  to the history (identify.py). No thermal resistance or mass to enter.
- The state now: room, emitter and disturbance, from a Kalman filter that
  takes every indoor reading (kalman.py).
- The trade-off: `savings`, from 0 (comfort only) to 100 (save whatever the
  comfort band allows). Cost counts as a share of what the comfort plan's
  electricity would cost, comfort as the mean squared distance from the
  target, so the slider means the same in every house and currency. Prices
  count only as far as the plan has earned trust (see below): the weight is
  the slider's times trust, so a plan with no trust is the comfort plan and
  the slider takes full effect at full trust.

Prices are for electricity. A heat pump needs more electricity per kWh of
heat at warmer supply water, about in proportion to the supply temperature
(see efficiency.py), so the electricity is linearized around the comfort plan
and the priced plan stays a convex quadratic program; a second solve
linearizes again around the first priced plan. Electricity counts at its price
less half the mean price (MEAN_SHARE), so most of what the plan saves comes
from moving heat to cheap hours rather than from a colder house.

Between fits, the supply sensor keeps the curve honest: the plan adds the
slow mean of how far the measured supply sits from the curve while the heat
pump heats, so a curve that is off by some degrees does not overheat the house
for the hours until the next fit.

The heat pump cannot cool. A supply below the emitter only idles it, so the
plan's supply never falls below the emitter: an `idle` slack makes up the
difference when even the warmest u asks for colder water, at a cost that
keeps it from being used as free heat.

How far the plan may move u from the real outdoor temperature grows with how
well its forecasts have done (`trust`, see learning.py): 6 °C while the
house is being learned, enough to move heat between hours, and the full range
once the forecasts six hours ahead miss by no more than a quarter of the way
from the target to the lowest allowed indoor temperature. Trust scales the
weight on prices too: with little authority the plan cannot move heat between
hours, and a bill that still counted would leave it one thing to save on, a
colder house. While trust is low and the history holds too little variation to
learn from, the plan is pulled towards a slow square wave around the outdoor
temperature: small steps held for hours, which move the house little but show
the fit what it needs.

The highest simulated temperature keeps the heat pump out of its summer mode.
Once the real outdoor temperature is above it, there is no fake temperature
worth sending: the plan sends the real one for those steps. At the cold end
the plan sends nothing colder than where the supply curve reaches the warmest
supply water the compressor makes, unless it really is colder outside. While
any room has stayed below the lowest allowed (state.cold_rooms), the plan
holds back no heat.

The forecast is never exact, so the plan keeps its forecast of the room a
margin above the lowest allowed temperature: the mean absolute error of its
own forecasts six hours ahead (see learning.py), capped so the band between
that and the target stays open. Which rooms count as too cold is still judged
against the lowest allowed itself. The highest allowed gets no margin: a room
a little too warm costs only money.
"""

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
    DEFAULT_FLOOR_HEATING,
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
from ..state import ControllerState
from ..weather import outdoor_forecast
from . import Regulator
from .efficiency import electricity_per_heat
from .house import EMITTER, ROOM, STATES, HouseModel, HouseParameters, prior
from .identify import SupplyCurve, better_than_prior
from .kalman import HouseFilter
from .planner import Planners, PlannerSettings

_LOGGER: Final = logging.getLogger(__name__)


# The weights of the plan's terms are in planner.py.
# A first step whose supply is within this of the emitter gives no heat.
IDLE_TOLERANCE: Final = 0.2
# Pull towards the learning square wave, per K², its amplitude around the
# real outdoor temperature, in °C, and its period.
PROBE_WEIGHT: Final = 0.2
PROBE_AMPLITUDE: Final = 3.0
PROBE_PERIOD_HOURS: Final = 6.0
# How far u may move from the real outdoor temperature with no trust, and
# with almost full trust, in °C. Full trust lifts the limit. Trust can stay
# near 0 for weeks, so the start alone must be enough to move heat between
# hours; the comfort band, not the authority, keeps the rooms warm meanwhile.
LOWEST_AUTHORITY: Final = 6.0
HIGHEST_AUTHORITY: Final = 30.0
# How far above the lowest allowed temperature the plan keeps the room, in K:
# before its forecasts have been judged, and at most. The margin also takes
# no more than this share of the distance from the lowest allowed to the
# target, so a bad week cannot squeeze the band shut.
DEFAULT_MARGIN: Final = 0.2
HIGHEST_MARGIN: Final = 0.5
MARGIN_BAND_SHARE: Final = 0.5
# The heat that counts as 100 %: what holds the target with at least this
# difference to the outdoors, in K, so a mild day does not divide by zero.
REFERENCE_DIFFERENCE: Final = 5.0
# Priced solves: around the comfort plan, then around the first priced plan.
PRICED_PASSES: Final = 2
# The share of the mean price taken off every price. At 1 only price
# differences would count: the plan would heat as much as comfort allows in
# every cheap hour, needed or not. At 0 the whole bill counts, and saving
# comes as much from a colder house as from cheaper hours. Halfway, most of
# the saving comes from moving heat to cheap hours.
MEAN_SHARE: Final = 0.5
# How slowly the curve correction follows the supply sensor, in hours, and
# the most it may shift the curve, in °C. Water this much warmer than the
# emitter shows the heat pump heats.
CURVE_CORRECTION_HOURS: Final = 3.0
CURVE_CORRECTION_LIMIT: Final = 15.0
CURVE_CORRECTION_MARGIN: Final = 2.0


def cost_weight(savings: float) -> float:
    """K² of mean squared distance from the target per whole comfort bill.

    0 at 0 % (prices do not count), then from 0.3 just above it through 3 at
    50 % (saving a tenth of the bill is worth about 0.5 K off the target for
    the whole plan) to 30 at 100 %, where the plan uses the comfort band
    freely. On a typical day of Nordic prices the plans save about 1, 8 and
    30 % of the bill at the three.
    """
    if savings <= 0:
        return 0.0
    return 0.3 * 10 ** (2 * min(savings, 100.0) / 100)


def price_weight(savings: float, trust: float) -> float:
    """The weight prices get: cost_weight(savings) times trust.

    Linear in trust. cost_weight grows tenfold every 50 % of the slider, so
    half the trust weighs prices as the slider would 15 % nearer comfort: the
    weight grows gently while the authority, geometric in trust, widens fast.
    """
    return cost_weight(savings) * min(max(trust, 0.0), 1.0)


def authority(trust: float) -> float:
    """How far u may move from the real outdoor temperature, in °C."""
    if trust >= 1:
        return math.inf
    trust = max(trust, 0.0)
    return LOWEST_AUTHORITY * (HIGHEST_AUTHORITY / LOWEST_AUTHORITY) ** trust


class MPCParameters:
    """The settings the regulator uses."""

    floor_heating: bool = DEFAULT_FLOOR_HEATING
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
    """Plans the temperatures to tell the heat pump."""

    def __init__(self, clock: Callable[[], float] = time.time) -> None:
        self._state: ControllerState = ControllerState()
        self._parameters = MPCParameters()
        self._clock = clock
        self._told: tuple[float, float] | None = None
        self._filter = HouseFilter()
        # When the filter last took a reading, and the outdoor temperature
        # and told temperature then, held until the next.
        self._filtered_at: float | None = None
        self._held_outdoor: float | None = None
        # The house rates the fit found, and the summary of that fit. None
        # until a fit has been applied: the prior is used meanwhile.
        self._fitted: HouseParameters | None = None
        self._fit: dict[str, Any] | None = None
        self._fitted_curve: SupplyCurve | None = None
        # The prior the fit belongs to, so changing emitters starts over.
        self._fitted_for: bool | None = None
        # °C the supply sensor shows above the curve, learned between fits.
        self._curve_correction = 0.0
        self._trust = 0.0
        self._probe = False
        # The forecast error to plan above the lowest allowed, in K, uncapped.
        self._margin = DEFAULT_MARGIN
        # The built problems by whether priced and by solver, each with what
        # it was built for.
        self._planners = Planners()
        # Held while a plan is made in a worker thread, so a fit does not
        # change the house halfway through it.
        self._planning = asyncio.Lock()
        self._pending_trust: tuple[float, bool] | None = None
        super().__init__()

    # The house ----------------------------------------------------------

    @property
    def floor_heating(self) -> bool:
        return bool(self._parameters.floor_heating)

    @property
    def parameters(self) -> HouseParameters:
        """The rates the plan uses: fitted, or the prior until then."""
        if self._fitted is not None and self._fitted_for == bool(
            self._parameters.floor_heating
        ):
            return self._fitted
        return prior(bool(self._parameters.floor_heating))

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
        """The supply curve fitted to the history, or the settings."""
        return self._fitted_curve or self.settings_curve

    @property
    def curve(self) -> SupplyCurve:
        """Supply water for each told temperature: the base curve, shifted by
        what the supply sensor has shown since."""
        base = self.base_curve
        return replace(base, intercept=base.intercept + self._curve_correction)

    async def async_apply_fit(self, result: dict[str, Any]) -> bool:
        """apply_fit, once no plan is being made."""
        async with self._planning:
            return self.apply_fit(result)

    def apply_fit(self, result: dict[str, Any]) -> bool:
        """Use a fit from identify.identify if it forecasts better.

        The supply curve is used whenever the fit found one in the data.
        Returns whether the house rates changed.
        """
        curve = result.get("supply_curve")
        if curve and curve.get("source") != "settings":
            fitted_curve = SupplyCurve.from_dict(curve)
            if fitted_curve != self._fitted_curve:
                self._fitted_curve = fitted_curve
                # The new curve already holds what the correction learned.
                self._curve_correction = 0.0
        self._fit = {key: value for key, value in result.items() if key != "prior"}
        if not better_than_prior(result) or result.get("confidence") == "low":
            return False
        fitted = HouseParameters.from_dict(result["parameters"])
        changed = fitted != self._fitted
        if changed:
            self._fitted = fitted
            self._fitted_for = bool(self._parameters.floor_heating)
            self._filter.loosen()
        if self.fitted:
            # The fit's filter ran over the same history with this model, so
            # its emitter and disturbance replace what the live filter may
            # still hold from an older model.
            self._filter.adopt(result.get("emitter"), result.get("disturbance"))
        return changed

    @property
    def fit(self) -> dict[str, Any] | None:
        return self._fit

    @property
    def fitted(self) -> bool:
        return self.parameters is self._fitted

    def set_trust(self, trust: float, probe: bool) -> None:
        """How far the forecasts have earned the plan its authority (0 to 1),
        and whether the history lacks the variation the fit needs."""
        value = (min(max(float(trust), 0.0), 1.0), bool(probe))
        if self._planning.locked():
            # A plan is being made with the old trust; take it after.
            self._pending_trust = value
            return
        self._trust, self._probe = value

    @property
    def comfort_margin(self) -> float:
        """How far the room may fall below the target before it is too cold,
        in K. Trust judges the forecasts' error against it."""
        p = self._parameters
        return max(
            float(p.target_temperature) - float(p.minimum_indoor_temperature), 0.0
        )

    @property
    def trust(self) -> float:
        return 1.0 if not self._parameters.learning_gate else self._trust

    @property
    def authority(self) -> float:
        return authority(self.trust)

    def set_margin(self, margin: float) -> None:
        """How far the forecasts have erred, in K: the plan keeps its forecast
        this far above the lowest allowed temperature, up to the cap."""
        self._margin = max(float(margin), 0.0)

    @property
    def margin(self) -> float:
        """The margin above the lowest allowed the plan keeps, in K."""
        p = self._parameters
        band = float(p.target_temperature) - float(p.minimum_indoor_temperature)
        return min(self._margin, HIGHEST_MARGIN, max(band, 0.0) * MARGIN_BAND_SHARE)

    @property
    def price_share(self) -> float:
        """The share of the slider's weight on prices the plan uses, 0 to 1:
        the trust, which is full with the learning gate off."""
        return self.trust

    @property
    def probing(self) -> bool:
        return bool(self._parameters.learning_gate) and self._probe and self.trust < 1

    def learned(self) -> dict[str, Any]:
        """What to keep over a restart."""
        return {
            "version": 2,
            "floor_heating": bool(self._parameters.floor_heating),
            "parameters": None if self._fitted is None else self._fitted.as_dict(),
            "fitted_for": self._fitted_for,
            "supply_curve": (
                None if self._fitted_curve is None else self._fitted_curve.as_dict()
            ),
            "curve_correction": self._curve_correction,
            "filter": self._filter.saved(),
            "filtered_at": self._filtered_at,
            "fit": self._fit,
        }

    def restore_learned(self, saved: dict[str, Any]) -> None:
        """Continue from what was kept. Anything from older versions is dropped."""
        if saved.get("version") != 2:
            return
        try:
            if saved.get("parameters"):
                self._fitted = HouseParameters.from_dict(saved["parameters"])
                self._fitted_for = bool(saved.get("fitted_for"))
            if saved.get("supply_curve"):
                self._fitted_curve = SupplyCurve.from_dict(saved["supply_curve"])
            self._curve_correction = float(saved.get("curve_correction") or 0.0)
            if saved.get("filter"):
                self._filter.restore(saved["filter"])
                self._filtered_at = saved.get("filtered_at")
            self._fit = saved.get("fit")
        except (KeyError, TypeError, ValueError) as err:
            _LOGGER.warning("Starting to learn the house again: %s", err)
            self.clear_learned()

    def clear_learned(self) -> None:
        """Forget the fit, the learned supply curve and the filter."""
        self._fitted = None
        self._fitted_for = None
        self._fitted_curve = None
        self._curve_correction = 0.0
        self._fit = None
        self._filter = HouseFilter()
        self._filtered_at = None
        self._held_outdoor = None
        self._state.learning = None

    # Settings and plumbing ----------------------------------------------

    def set_state(self, state: ControllerState) -> None:
        self._state = state

    def set_told(self, told: tuple[float, float] | None) -> None:
        """When the heat pump was last told a temperature, and which."""
        self._told = told

    def get_state(self) -> ControllerState:
        return self._state

    def update_parameters_from_options(self, options: dict) -> None:
        """Take the settings the regulator uses; ignore the rest."""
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
        """How far the sent temperature may move in `elapsed` seconds, in °C."""
        return self.ramp_limit * min(max(elapsed, 0.0) / self.time_step, 1.0)

    def _reference_heat(self, outdoor: float) -> float:
        """The heat that counts as 100 %, in K/h of the emitter: what holds the
        target at this outdoor temperature."""
        p = self.parameters
        difference = max(
            float(self._parameters.target_temperature) - outdoor, REFERENCE_DIFFERENCE
        )
        return p.emitter_room * p.room_outdoor * difference / p.room_emitter

    def heat_for(self, told: float) -> float | None:
        """The heat the heat pump gives when told this now, in percent."""
        emitter = self._filter.emitter
        outdoor = self._state.actual_outdoor_temperature
        if emitter is None or outdoor is None:
            return None
        flow = self.model().flow(float(self.curve(told)), emitter)
        return 100.0 * flow / self._reference_heat(outdoor)

    def _bounds(self) -> tuple[float, float]:
        """The configured range of u, below the target at the warm end."""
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
        """The coldest and warmest u the settings allow in each step: the
        configured range, narrowed by the supply limit at the cold end."""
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
        """The coldest and warmest u each step may send.

        The configured range, narrowed by the supply limit at the cold end,
        by the authority around the real outdoor temperature, and while a room
        is too cold to nothing warmer than the real outdoor temperature. Both
        are then relaxed to what the ramp can reach from `ramp_start`, so a
        plan always exists.
        """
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
        """Which steps send the real outdoor temperature, and what that is."""
        _, highest = self._bounds()
        real = np.array(outdoor_temperatures, dtype=float)
        real[0] = measured
        return real > highest, real

    def _prices(self, horizon: int) -> np.ndarray:
        """The electricity price in each step, negative prices as free."""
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
        """Steps to plan, and whether the plan follows electricity prices."""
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
        """Where the first step moves from, and how far it may move."""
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

    # Filtering ------------------------------------------------------------

    def _told_since(self) -> float:
        """What the heat pump has been told since the last reading."""
        state = self._state
        if state.handed_back or self._told is None:
            return float(state.actual_outdoor_temperature)
        return float(self._told[1])

    def _correct_curve(self, hours: float, delivered: float) -> None:
        """Move the curve correction towards what the supply sensor showed.

        Only while the heat pump visibly heats, with water warmer than the
        emitter, or gives less than it aimed for. An idle heat pump's supply
        pipe shows the emitter, not the curve. Near the warmest supply water
        the compressor makes, the heat pump falls short for its own reasons.
        """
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
        """Bring the filter up to now and give it the indoor reading."""
        state = self._state
        indoor = float(state.indoor_temperature)
        outdoor = float(state.actual_outdoor_temperature)
        supply = (
            state.delivered_supply
            if state.delivered_supply is not None
            else float(self.curve(self._told_since()))
        )
        gap = None if self._filtered_at is None else now - self._filtered_at
        if not self._filter.started or gap is None or gap > 3 * 3600 or gap < 0:
            self._filter.start(model, indoor, supply, outdoor)
        else:
            if state.delivered_supply is not None and state.supply_trusted:
                self._correct_curve(gap / 3600, float(state.delivered_supply))
            self._filter.predict(
                model,
                gap / 3600,
                supply,
                self._held_outdoor if self._held_outdoor is not None else outdoor,
                trusted=state.supply_trusted,
            )
            self._filter.update(indoor)
        self._filtered_at = now
        self._held_outdoor = outdoor

    def learning(self) -> dict[str, Any]:
        """What the panel and diagnostics show about learning."""
        model = self.model()
        return {
            "fitted": self.fitted,
            "parameters": self.parameters.as_dict(),
            "model": model.describe(),
            "supply_curve": self.curve.as_dict(),
            "curve_correction": self._curve_correction,
            "trust": self.trust,
            "authority": None if math.isinf(self.authority) else self.authority,
            "margin": self.margin,
            # How much of the savings slider's weight on prices trust lets
            # count; at 0 the plan is the comfort plan.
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

    # Planning -------------------------------------------------------------

    def _probe_targets(self, now: float, real: np.ndarray) -> np.ndarray:
        """The learning square wave around the real outdoor temperature."""
        reach = min(self.authority, PROBE_AMPLITUDE)
        hours = (now + np.arange(len(real)) * self.time_step) / 3600
        sign = np.where(np.sin(2 * np.pi * hours / PROBE_PERIOD_HOURS) >= 0, 1, -1)
        return real + reach * sign

    def _hand_back(
        self, model: HouseModel, outdoor: float, disturbance: float
    ) -> float:
        """The u that holds the target indefinitely at this outdoor temperature."""
        target = float(self._parameters.target_temperature)
        gain = model.supply_gain()
        settled = outdoor + disturbance * model.disturbance_gain()
        supply = outdoor + (target - settled) / gain if gain > 0 else target
        told = self.curve.told_for(supply)
        return outdoor if told is None else float(told)

    def _settles_at(
        self, model: HouseModel, supply: float, outdoor: float, disturbance: float
    ) -> np.ndarray:
        """Where room and emitter settle with this supply held, idling or not."""
        settled = model.steady_state(supply, outdoor, disturbance)
        if settled[EMITTER] > supply:
            # Too cold to heat: the emitter follows the room.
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
        sends_real, real = real_steps
        lowest, highest = self._per_step_bounds(real, ramp_start)
        disturbance = self._filter.disturbance
        curve = self.curve

        final_outdoor = float(outdoor_temperatures[-1])
        holds_target = self._hand_back(model, final_outdoor, disturbance)
        hand_back = min(highest[-1], max(lowest[-1], holds_target))
        # The plan ends aimed at where the house settles with the u that holds
        # the target. Low trust may keep u from that for now, but it limits
        # the plan, not the heat pump: aimed at where u settles within the
        # authority, the plan would steer the house down to it.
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
            "curve_slope": curve.slope,
            "curve_intercept": curve.intercept,
        }
        guess = np.clip(np.full(horizon, hand_back), lowest, highest)
        simulated, states, idle = self._run(model, False, arguments | {"guess": guess})
        comfort = np.clip(np.array(simulated).reshape(-1), lowest, highest)
        comfort_states = np.array(states).reshape(STATES, horizon + 1)
        comfort_idle = np.array(idle).reshape(-1)
        result: dict[str, Any] = {"savings": None}
        supply = self._supply(sends_real, real_supply, comfort, comfort_idle)
        heat = self._flow(model, supply, comfort_states)
        weight = price_weight(float(self._parameters.savings), self.price_share)
        # Without a weight on prices the plan is the comfort plan: it follows
        # no prices and claims no savings.
        if prices is not None and float(prices.mean()) > 0 and weight > 0:
            efficiency = electricity_per_heat(supply)
            mean_price = float(prices.mean())
            hours = self.time_step / 3600
            # Electricity of the comfort plan, the yardstick for savings.
            usage = float(np.sum((1 - sends_real) * efficiency * heat)) * hours
            reference = self._reference_heat(float(real[0]))
            floor = 0.05 * reference * horizon * hours
            normalizer = mean_price * max(usage, floor)
            # Electricity counts at its price less a share of the mean, so
            # moving heat to cheap hours pays more than going without it.
            mean_prices = np.full(horizon, MEAN_SHARE * mean_price)
            # Electricity is linearized around the comfort plan, then once more
            # around the first priced plan: large moves of heat change the
            # supply temperatures they need, and with them the electricity.
            around_supply, around_heat, guess = supply, heat, comfort
            for _ in range(PRICED_PASSES):
                simulated, states, idle = self._run(
                    model,
                    True,
                    arguments
                    | {
                        "prices": prices,
                        "efficiency": electricity_per_heat(around_supply),
                        "comfort_heat": around_heat,
                        "comfort_supply": around_supply,
                        "mean_price": mean_prices,
                        "weight": weight / normalizer,
                        "guess": guess,
                    },
                )
                planned = np.clip(np.array(simulated).reshape(-1), lowest, highest)
                planned_states = np.array(states).reshape(STATES, horizon + 1)
                planned_idle = np.array(idle).reshape(-1)
                planned_supply = self._supply(
                    sends_real, real_supply, planned, planned_idle
                )
                planned_heat = self._flow(model, planned_supply, planned_states)
                around_supply, around_heat, guess = (
                    planned_supply,
                    planned_heat,
                    planned,
                )
            cost = float(
                np.sum(
                    (1 - sends_real)
                    * prices
                    * electricity_per_heat(planned_supply)
                    * planned_heat
                )
            )
            comfort_cost = float(np.sum((1 - sends_real) * prices * efficiency * heat))
            result["savings"] = None if comfort_cost <= 0 else 1.0 - cost / comfort_cost
            comfort, comfort_states, supply, heat = (
                planned,
                planned_states,
                planned_supply,
                planned_heat,
            )

        sent = np.where(sends_real, real, comfort)
        if (
            not sends_real[0]
            and len(sent) > 1
            and curve(float(sent[0])) <= comfort_states[EMITTER, 0] + IDLE_TOLERANCE
        ):
            # The first step gives no heat. Any u that asks for water no warmer
            # than the emitter does that in the model, but a heat pump near
            # that edge may still start, so hold back with the warmest the
            # ramp allows on both sides.
            sent[0] = max(
                float(sent[0]),
                min(float(highest[0]), float(sent[1]) + self.ramp_limit),
            )
        result |= {
            "sends_real": sends_real,
            "sent": sent,
            "states": comfort_states,
            "supply": supply,
            "heat": 100.0 * heat / self._reference_heat(float(real[0])),
        }
        return result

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
        """Heat into the emitter in each step, in K/h: the water against the
        emitter midway through the step, so a jump in supply does not show as
        a spike before the emitter has caught up."""
        emitter = 0.5 * (states[EMITTER, :-1] + states[EMITTER, 1:])
        return model.parameters.water * np.maximum(supply - emitter, 0.0)

    def _run(
        self, model: HouseModel, priced: bool, arguments: dict[str, Any]
    ) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        """Solve one plan; returns u, the states and the idle supply."""
        p = self._parameters
        settings = PlannerSettings(
            time_step=float(p.time_step),
            minimum=float(p.minimum_indoor_temperature),
            maximum=float(p.maximum_indoor_temperature),
            target=float(p.target_temperature),
            ramp=float(p.outdoor_ramp_limit),
        )
        return self._planners.solve(
            model, settings, int(p.prediction_horizon), priced, arguments
        )

    async def async_regulate(self) -> None:
        """Take the latest readings and plan.

        The plan is solved in a worker thread: it takes a tenth of a second
        or more, a few seconds on a small computer when the problem is built
        anew, and Home Assistant's event loop must not wait for it.
        """
        if self._state is None or not self._state.is_valid():
            raise RuntimeError("Invalid controller state for MPC regulation")

        async with self._planning:
            try:
                await self._async_plan()
            finally:
                if self._pending_trust is not None:
                    self._trust, self._probe = self._pending_trust
                    self._pending_trust = None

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

        start_time = time.perf_counter()
        result = await asyncio.get_running_loop().run_in_executor(
            None,
            lambda: self._solve(
                model,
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
            if state.projected_outdoor_temperature is not None:
                state.projected_outdoor_temperature.append(
                    {**period, "temperature": float(outdoor_temperatures[step])}
                )
