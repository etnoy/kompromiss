"""Model Predictive Control regulator for temperature control.

The house is one thermal mass (1R1C) heated by one heat source:

    C dT/dt = (T_out - T) / R + Q

T is the indoor temperature, T_out the real outdoor temperature, R the thermal
resistance between house and outdoors, C the thermal mass of the house and Q
the heat the heat pump delivers.

Kompromiss controls the heat pump by telling it a different outdoor
temperature u. The heat pump's own heat curve is assumed to be tuned so that,
left alone, it holds the house at the target temperature. Told that it is u
outside, it therefore delivers what the house would lose at u:

    Q = (T_target - u) / R

Sending the real outdoor temperature (an offset of zero) keeps the house where
it is. A colder u gives more heat, a warmer u gives less. Because Q is linear in
u the problem is a convex quadratic program.

Comfort is a band between the lowest and highest allowed indoor temperature.
Leaving the band costs a lot; inside it only a weak pull draws the house toward
the target. Small deviations are therefore left to settle on their own, and
with price planning on, the band is the room the plan has for moving heat to
cheaper hours. When prices are missing, the plan aims for comfort alone, as with
price planning off, until they come back.

Prices are paid for electricity, not heat. A colder u makes the heat curve
give warmer supply water, at which the heat pump delivers less heat per kWh of
electricity (see efficiency.py). Heat stored at the coldest u therefore costs
more than the heat alone suggests, and heat held back in dear hours saves less.

With floor heating the heat goes into a concrete slab first, which warms the
room over hours, so the model gains a second state for the slab (see
model.py). Either way the model is discretized exactly and is stable for any
time step.

With a weather entity set up, the real outdoor temperature follows its hourly
forecast through the plan (see weather.py), so the plan heats ahead of a cold
night instead of reacting once the house has cooled. Without one it holds the
current reading.

No model is exact, so the plan also includes unexplained heat (sun, people,
model error) that the estimator learns by comparing predictions with the
indoor sensor (see estimator.py). This removes the steady offset a wrong model
would otherwise leave.

The highest simulated temperature keeps the heat pump out of its summer mode.
Once the real outdoor temperature is above it, there is no fake temperature
worth sending: the plan sends the real one for those steps, and expects the
heat that temperature gives (none once it is warmer than the target) instead
of the heat for the capped value, which the heat pump would not deliver.

At the cold end, the plan sends nothing colder than where the heat pump's heat
curve reaches the warmest supply water it makes. Colder than that the heat
would come from the add-on heater, or not at all, while the model counts on it.
The limit never holds back heat the heat pump would give on its own, though:
in a step whose real outdoor temperature is colder than the limit, the plan may
still send the real temperature (see _lowest_per_step).

The plan keeps the median of the indoor sensors in the band, so a room well
below the others can fall below the lowest allowed while the median looks
fine. While any room has stayed there (state.cold_rooms), the plan holds back
no heat: it sends nothing warmer than the real outdoor temperature, so the
heat pump gives at least what its own curve does, and may still boost (see
_highest_per_step).
"""

from __future__ import annotations

import logging
import time
from collections.abc import Callable
from datetime import UTC, datetime
from typing import Any, Final

import casadi as ca
import numpy as np

from ..const import (
    DEFAULT_COMFORT_BAND_VIOLATION_PENALTY,
    DEFAULT_ELECTRICITY_PRICE_ENABLED,
    DEFAULT_ENERGY_COST_PENALTY,
    DEFAULT_FLOOR_HEATING,
    DEFAULT_FLOOR_THERMAL_CAPACITANCE,
    DEFAULT_FLOOR_THERMAL_RESISTANCE,
    DEFAULT_HEAT_CURVE_INTERCEPT,
    DEFAULT_HEAT_CURVE_SLOPE,
    DEFAULT_HEATER_THERMAL_POWER,
    DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
    DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
    DEFAULT_MAXIMUM_INDOOR_TEMPERATURE,
    DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE,
    DEFAULT_MINIMUM_INDOOR_TEMPERATURE,
    DEFAULT_OUTDOOR_RAMP_LIMIT,
    DEFAULT_PREDICTION_HORIZON,
    DEFAULT_SIMULATED_OUTDOOR_MOVE_PENALTY,
    DEFAULT_TARGET_TEMPERATURE,
    DEFAULT_TEMPERATURE_DEVIATION_PENALTY,
    DEFAULT_THERMAL_CAPACITANCE,
    DEFAULT_THERMAL_RESISTANCE,
    DEFAULT_TIME_STEP,
    ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE,
    ELECTRICITY_PRICE_TIME_STEP,
)
from ..state import ControllerState
from ..supply import SupplyStatus, coldest_for_supply
from ..weather import outdoor_forecast
from . import Regulator
from .efficiency import Efficiency, efficiency
from .estimator import DisturbanceEstimator, HeatSource
from .model import (
    DISTURBANCE,
    HEAT,
    OUTDOOR,
    ROOM,
    ThermalModel,
    cost_to_go,
    floor_heating_model,
    house_model,
    spectral_radius,
)

_LOGGER: Final = logging.getLogger(__name__)


class MPCParameters:
    """Holds parameters for the MPC regulator."""

    # Building envelope
    thermal_resistance: float = DEFAULT_THERMAL_RESISTANCE
    thermal_capacitance: float = DEFAULT_THERMAL_CAPACITANCE
    floor_heating: bool = DEFAULT_FLOOR_HEATING
    floor_thermal_resistance: float = DEFAULT_FLOOR_THERMAL_RESISTANCE
    floor_thermal_capacitance: float = DEFAULT_FLOOR_THERMAL_CAPACITANCE

    # Heat source
    heater_thermal_power: float = DEFAULT_HEATER_THERMAL_POWER
    # The heat pump's heat curve and the warmest supply water it makes. The
    # curve also sets how efficiently the heat pump heats for each u.
    heat_curve_slope: float = DEFAULT_HEAT_CURVE_SLOPE
    heat_curve_intercept: float = DEFAULT_HEAT_CURVE_INTERCEPT
    maximum_supply_temperature: float = DEFAULT_MAXIMUM_SUPPLY_TEMPERATURE

    # Comfort targets
    target_temperature: float = DEFAULT_TARGET_TEMPERATURE
    minimum_indoor_temperature: float = DEFAULT_MINIMUM_INDOOR_TEMPERATURE
    maximum_indoor_temperature: float = DEFAULT_MAXIMUM_INDOOR_TEMPERATURE

    # MPC settings
    prediction_horizon: int = DEFAULT_PREDICTION_HORIZON
    time_step: float = DEFAULT_TIME_STEP
    outdoor_ramp_limit: float = DEFAULT_OUTDOOR_RAMP_LIMIT

    # Range of the simulated outdoor temperature sent to the heat pump
    lowest_simulated_temperature: float = DEFAULT_LOWEST_SIMULATED_TEMPERATURE
    highest_simulated_temperature: float = DEFAULT_HIGHEST_SIMULATED_TEMPERATURE

    # MPC cost weights
    temperature_deviation_penalty: float = DEFAULT_TEMPERATURE_DEVIATION_PENALTY
    comfort_band_violation_penalty: float = DEFAULT_COMFORT_BAND_VIOLATION_PENALTY
    energy_cost_penalty: float = DEFAULT_ENERGY_COST_PENALTY
    simulated_outdoor_move_penalty: float = DEFAULT_SIMULATED_OUTDOOR_MOVE_PENALTY

    # Electricity price settings
    electricity_price_enabled: bool = DEFAULT_ELECTRICITY_PRICE_ENABLED

    def __repr__(self) -> str:
        """Return string representation of MPCParameters."""
        all_attrs = {
            k: v
            for k, v in type(self).__dict__.items()
            if not k.startswith("_") and not callable(v)
        }
        all_attrs.update(self.__dict__)

        attrs = "\n".join(f"{key}={value!r}" for key, value in all_attrs.items())
        return f"MPCParameters({attrs})"


# Which heat the heat pump delivered, judged from its supply water. Off the
# heat curve (on its way to the temperature sent, or short of it at its limit)
# it delivers the heat the measured supply stands for, when the supply stayed
# close enough to count as space heating (see supply.py); otherwise unknown.
_HEAT_SOURCE: Final = {
    SupplyStatus.FOLLOWING: HeatSource.SENT,
    SupplyStatus.CATCHING_UP: HeatSource.MEASURED,
    SupplyStatus.REAL_OUTDOOR: HeatSource.REAL,
    SupplyStatus.WARMER: HeatSource.MEASURED,
    SupplyStatus.COLDER: HeatSource.MEASURED,
}


class MPCRegulator(Regulator):
    """MPC regulator for a house heated by one heat pump."""

    def __init__(self, clock: Callable[[], float] = time.time) -> None:
        self._state: ControllerState = ControllerState()
        self._parameters: MPCParameters = MPCParameters()
        self._estimator = DisturbanceEstimator()
        self._clock = clock
        # When the heat pump was last told a temperature, and which.
        self._told: tuple[float, float] | None = None
        # Building the optimization problem takes longer than solving it, so
        # keep the last ones, with and without prices, and only rebuild when
        # the settings change.
        self._planners: dict[bool, tuple[tuple, ca.Function]] = {}
        super().__init__()

    def model(self) -> ThermalModel:
        """The thermal model the current settings describe."""
        p = self._parameters
        if p.floor_heating:
            return floor_heating_model(
                p.thermal_resistance,
                p.thermal_capacitance,
                p.floor_thermal_resistance,
                p.floor_thermal_capacitance,
            )
        return house_model(p.thermal_resistance, p.thermal_capacitance)

    def set_state(self, state: ControllerState) -> None:
        """Set the current state including outdoor and indoor temperatures."""
        self._state = state

    def set_told(self, told: tuple[float, float] | None) -> None:
        """When the heat pump was last told a temperature, and which.

        The next plan's first step moves from there (see _ramp_start).
        """
        self._told = told

    def get_state(self) -> ControllerState:
        """Return the current controller state."""
        return self._state

    def learned_heat(self) -> dict[str, Any] | None:
        """The unexplained heat to keep over a restart."""
        return self._estimator.saved()

    def restore_learned_heat(self, saved: dict[str, Any]) -> None:
        self._estimator.restore(saved)

    def clear_learned_heat(self) -> None:
        """Start learning again from zero."""
        self._estimator.reset()
        self._state.unexplained_heat = self._estimator.disturbance
        self._state.prediction_residual = self._estimator.residual
        self._state.model_learning = self._estimator.learned
        self._state.learning_window = self._estimator.window

    def update_parameters_from_options(self, options: dict) -> None:
        """Update MPC parameters from config entry options.

        Options the model does not use, such as ones left over from earlier
        versions, are ignored.
        """
        _LOGGER.debug("Updating parameters from options: %s", options)

        for key, value in options.items():
            if not hasattr(MPCParameters, key):
                _LOGGER.debug("Ignoring option %s, the model does not use it", key)
                continue
            setattr(self._parameters, key, value)

    def _heat(self, simulated_outdoor: ca.MX | np.ndarray) -> ca.MX | np.ndarray:
        """Heat the heat pump delivers when told it is this cold outside, in W."""
        p = self._parameters
        return (p.target_temperature - simulated_outdoor) / p.thermal_resistance

    def _steady_input(self, outdoor: float, disturbance: float) -> float:
        """Simulated outdoor temperature that holds the target indefinitely.

        The room settles at the outdoor temperature plus R times all heat, so
        holding the target needs the heat pump to make up whatever the
        unexplained heat does not: u = T_out + R * d.
        """
        return outdoor + self._parameters.thermal_resistance * disturbance

    @property
    def time_step(self) -> float:
        """Length of one plan step, in seconds."""
        return float(self._parameters.time_step)

    @property
    def ramp_limit(self) -> float:
        """How far the sent temperature may move in one plan step, in °C."""
        return float(self._parameters.outdoor_ramp_limit)

    def reach(self, elapsed: float) -> float:
        """How far the sent temperature may move in `elapsed` seconds, in °C.

        The ramp limit is a rate: one limit per plan step of time, and never
        more than one limit at once.
        """
        return self.ramp_limit * min(max(elapsed, 0.0) / self.time_step, 1.0)

    def heat_for(self, told: float) -> float:
        """Heat the model expects when the heat pump is told this temperature."""
        return self._clamped_heat(told)

    def _clamped_heat(self, outdoor: float) -> float:
        """Heat for an outdoor temperature, within what the heat pump can give."""
        return float(
            np.clip(self._heat(outdoor), 0.0, self._parameters.heater_thermal_power)
        )

    def _simulated_outdoor_bounds(self) -> tuple[float, float]:
        """Range of simulated outdoor temperatures the plan may send.

        The configured range, narrowed so the heat stays between zero and the
        heat pump's maximum output. Steps where the real outdoor temperature is
        warmer than this send the real temperature instead (see _real_steps).
        The supply water limit narrows it further per step (see
        _lowest_per_step).
        """
        p = self._parameters
        lowest = max(
            p.lowest_simulated_temperature,
            p.target_temperature - p.heater_thermal_power * p.thermal_resistance,
        )
        highest = min(p.highest_simulated_temperature, p.target_temperature)
        if lowest > highest:
            raise RuntimeError(
                "No simulated outdoor temperature fits both the configured range "
                f"({p.lowest_simulated_temperature} to "
                f"{p.highest_simulated_temperature} °C) and the heat pump "
                f"(at most {p.target_temperature} °C for zero heat)"
            )
        return lowest, highest

    def _lowest_per_step(
        self, real: np.ndarray, ramp_start: tuple[float, float]
    ) -> np.ndarray:
        """The coldest temperature each step may send.

        Colder than where the heat curve reaches the maximum supply
        temperature, the add-on heater would make up the heat or it would not
        come at all, while the model counts on it. So the plan sends nothing
        colder than that, unless the step's real outdoor temperature (`real`,
        see _real_steps) is colder still: the heat pump would then ask for
        that water on its own, and the plan may send the real temperature so
        it never gives less heat than the heat pump would without it.

        Because this follows the forecast, it may rise faster than the ramp
        limit allows, for example as a cold night ends. Each step's limit is
        then relaxed to what the step before can reach from its own limit,
        starting from `ramp_start` (see _ramp_start), so the plan can always
        keep to both.
        """
        p = self._parameters
        lowest, highest = self._simulated_outdoor_bounds()
        bounds = np.full(len(real), lowest)
        supply_limit = coldest_for_supply(
            float(p.heat_curve_slope),
            float(p.heat_curve_intercept),
            float(p.maximum_supply_temperature),
        )
        if supply_limit is not None:
            bounds = np.maximum(lowest, np.minimum(real, supply_limit))
        bounds = np.minimum(bounds, highest)

        start, reach = ramp_start
        reachable = start + reach
        for step, bound in enumerate(bounds):
            bounds[step] = min(bound, reachable)
            reachable = bounds[step] + self.ramp_limit
        return bounds

    def _highest_per_step(
        self, real: np.ndarray, ramp_start: tuple[float, float], lowest: np.ndarray
    ) -> np.ndarray:
        """The warmest temperature each step may send.

        Normally the top of the range. While a room is too cold
        (state.cold_rooms), each step sends nothing warmer than its real
        outdoor temperature (`real`, see _real_steps), so the heat pump gives
        at least the heat of its own curve. Never below `lowest`, the coldest
        each step may send (see _lowest_per_step).

        A plan that was holding back may have told the heat pump something
        much warmer, so the limit falls no faster than the ramp allows from
        `ramp_start`, as _lowest_per_step does at the other end.
        """
        _, highest = self._simulated_outdoor_bounds()
        if not self._state.cold_rooms:
            return np.full(len(real), highest)
        bounds = np.maximum(lowest, np.minimum(real, highest))

        start, reach = ramp_start
        reachable = start - reach
        for step, bound in enumerate(bounds):
            bounds[step] = max(bound, reachable)
            reachable = bounds[step] - self.ramp_limit
        return bounds

    def _efficiency(self) -> Efficiency:
        """Electricity per heat for each simulated outdoor temperature."""
        p = self._parameters
        lowest, highest = self._simulated_outdoor_bounds()
        return efficiency(
            float(p.heat_curve_slope), float(p.heat_curve_intercept), lowest, highest
        )

    def _real_steps(
        self, outdoor_temperatures: np.ndarray, measured: float
    ) -> tuple[np.ndarray, np.ndarray]:
        """Which steps send the real outdoor temperature, and what that is.

        A step whose real outdoor temperature is above the highest simulated
        temperature gets the real temperature. The first step uses the
        measured reading, which is what the heat pump's own sensor shows.
        """
        _, highest = self._simulated_outdoor_bounds()
        real = np.array(outdoor_temperatures, dtype=float)
        real[0] = measured
        return real > highest, real

    def _prices(self, horizon: int) -> np.ndarray:
        """The electricity price in each step.

        A negative price counts as free: the plan stores what heat it can
        then, but is not paid for heating inefficiently, which also keeps the
        problem convex.
        """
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

    def _solve(  # pylint: disable=too-many-arguments,too-many-positional-arguments
        self,
        model: ThermalModel,
        initial_state: np.ndarray,
        outdoor_temperatures: np.ndarray,
        real_steps: tuple[np.ndarray, np.ndarray],
        ramp_start: tuple[float, float],
        prices: np.ndarray | None,
    ) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        """Plan the simulated outdoor temperature for each step.

        The plan includes the unexplained heat the estimator has learned, the
        real outdoor temperature expected in each step and, unless they are
        None, the prices from _prices. Steps marked in `real_steps` (see
        _real_steps) send the real temperature. The first step moves from
        `ramp_start` (see _ramp_start).
        Returns the temperatures to send (horizon values), the heat each
        gives, and the model states they lead to (states x horizon + 1,
        starting now; row 0 is the indoor temperature).
        """
        horizon = len(outdoor_temperatures)
        sends_real, real = real_steps
        lowest = self._lowest_per_step(real, ramp_start)
        highest = self._highest_per_step(real, ramp_start, lowest)
        disturbance = self._estimator.disturbance

        # Where the plan hands back after the horizon: the steady input that
        # holds the target, given the unexplained heat and the outdoor
        # temperature at the end of the plan. Without unexplained heat this
        # is the real outdoor temperature, the heat pump's own curve. When it
        # is outside the range the plan may send, the house settles where the
        # nearest allowed input takes it.
        final_outdoor = float(outdoor_temperatures[-1])
        hand_back = min(
            highest[-1], max(lowest[-1], self._steady_input(final_outdoor, disturbance))
        )
        real_heat = np.array([self._clamped_heat(value) for value in real])
        settle_inputs = np.zeros(3)
        # A plan that ends sending the real temperature keeps sending it.
        settle_inputs[HEAT] = (
            real_heat[-1] if sends_real[-1] else float(self._heat(hand_back))
        )
        settle_inputs[OUTDOOR] = final_outdoor
        settle_inputs[DISTURBANCE] = disturbance

        arguments = [
            initial_state,
            outdoor_temperatures,
            disturbance,
            sends_real.astype(float),
            real_heat,
            *ramp_start,
            lowest,
            highest,
            hand_back,
            model.steady_state(settle_inputs),
        ]
        # Initial guess: hand back at once.
        simulated, states = self._run(
            self._build_planner(model, horizon, False),
            [*arguments, np.full(horizon, hand_back)],
        )
        if prices is not None:
            # The plan without prices is what comfort alone asks for. Each kWh
            # of heat moved away from it, to a cheaper hour or by holding back
            # in a dear one, pays what it costs in electricity, at the supply
            # temperature it is made at. Each kWh it leaves where comfort put
            # it earns back what it costs at the mean price, so with flat
            # prices nothing changes: cooling the house to save energy at any
            # price is a comfort question that the target already answers.
            comfort = np.clip(
                np.array(simulated, dtype=float).reshape(-1), lowest, highest
            )
            credit = prices.mean() * self._efficiency().marginal(
                comfort, self._heat(comfort), self._parameters.thermal_resistance
            )
            simulated, states = self._run(
                self._build_planner(model, horizon, True),
                [*arguments, prices, credit, comfort],
            )

        simulated_outdoor = np.clip(
            np.array(simulated, dtype=float).reshape(-1), lowest, highest
        )
        heat = np.where(sends_real, real_heat, self._heat(simulated_outdoor))
        planned_states = np.array(states, dtype=float).reshape(
            model.states, horizon + 1
        )
        return np.where(sends_real, real, simulated_outdoor), heat, planned_states

    @staticmethod
    def _run(planner: ca.Function, arguments: list) -> tuple[ca.DM, ca.DM]:
        """Solve one plan, raising if the solver did not converge."""
        simulated, states = planner(*arguments)
        stats = planner.stats()
        if not stats.get("success", False):
            raise RuntimeError(
                f"The planner did not converge: {stats.get('return_status')}"
            )
        return simulated, states

    def _build_planner(
        self, model: ThermalModel, horizon: int, priced: bool
    ) -> ca.Function:
        """The optimization problem as a function of today's readings.

        Everything that comes from the settings is built in. The readings,
        the outdoor temperature in each step, the unexplained heat, prices and
        where the plan hands back are parameters, so one build serves every
        plan until the settings change.
        """
        p = self._parameters
        key = (
            horizon,
            priced,
            model.a.tobytes(),
            model.b.tobytes(),
            tuple(getattr(p, name) for name in MPCParameters.__annotations__),
        )
        cached = self._planners.get(priced)
        if cached is not None and cached[0] == key:
            return cached[1]

        electricity_per_heat = self._efficiency()
        ad, bd = model.discretize(float(p.time_step))
        # Exact discretization keeps a stable model stable, so this only trips
        # on nonsensical settings such as a negative thermal mass.
        if spectral_radius(ad) >= 1:
            raise RuntimeError("The house model is unstable with these settings")
        ad_dm, bd_dm = ca.DM(ad), ca.DM(bd)

        opti = ca.Opti()
        initial_state = opti.parameter(model.states)
        outdoor_temperatures = opti.parameter(horizon)
        disturbance = opti.parameter()
        # 1 for steps that send the real outdoor temperature, with its heat.
        # The plan's value for such a step is not sent; it only carries the
        # ramp across to the next planned step.
        sends_real = opti.parameter(horizon)
        real_heat = opti.parameter(horizon)
        previous_simulated_outdoor = opti.parameter()
        # How far the first step may move from it; later steps move up to
        # the ramp limit from the step before.
        first_reach = opti.parameter()
        # The coldest and warmest each step may send (see _lowest_per_step
        # and _highest_per_step).
        lowest = opti.parameter(horizon)
        highest = opti.parameter(horizon)
        hand_back = opti.parameter()
        hand_back_settles_at = opti.parameter(model.states)
        prices = opti.parameter(horizon) if priced else None
        # What each W of heat earns back, in price per kWh (see _solve).
        credit = opti.parameter(horizon) if priced else None

        simulated = opti.variable(horizon)
        states = opti.variable(model.states, horizon + 1)
        indoor = states[ROOM, :].T
        # How far each step falls below or rises above the comfort band.
        too_cold = opti.variable(horizon)
        too_warm = opti.variable(horizon)

        opti.subject_to(states[:, 0] == initial_state)
        opti.subject_to(opti.bounded(lowest, simulated, highest))
        opti.subject_to(too_cold >= 0)
        opti.subject_to(too_warm >= 0)

        objective = 0
        previous = previous_simulated_outdoor
        for step in range(horizon):
            planned_heat = self._heat(simulated[step])
            heat = planned_heat + sends_real[step] * (real_heat[step] - planned_heat)
            inputs = ca.vertcat(heat, outdoor_temperatures[step], disturbance)
            opti.subject_to(
                states[:, step + 1] == ad_dm @ states[:, step] + bd_dm @ inputs
            )
            opti.subject_to(
                indoor[step + 1] + too_cold[step] >= p.minimum_indoor_temperature
            )
            opti.subject_to(
                indoor[step + 1] - too_warm[step] <= p.maximum_indoor_temperature
            )

            move = simulated[step] - previous
            reach = first_reach if step == 0 else p.outdoor_ramp_limit
            opti.subject_to(opti.bounded(-reach, move, reach))
            previous = simulated[step]

            objective += (
                p.temperature_deviation_penalty
                * (indoor[step + 1] - p.target_temperature) ** 2
            )
            # The linear part makes even a small step outside the band cost
            # more than any saving; the square part grows with larger ones.
            outside = too_cold[step] + too_warm[step]
            objective += p.comfort_band_violation_penalty * (
                outside + too_cold[step] ** 2 + too_warm[step] ** 2
            )
            objective += p.simulated_outdoor_move_penalty * move**2
            if prices is not None:
                # Steps that send the real temperature cost what they cost
                # whatever the plan does, so they are left out. Electricity is
                # convex in u and the credit linear, so the problem stays a
                # convex quadratic program.
                electricity = planned_heat * electricity_per_heat(simulated[step])
                energy_cost = prices[step] * electricity - credit[step] * planned_heat
                objective += (
                    p.energy_cost_penalty
                    * (1 - sends_real[step])
                    * energy_cost
                    / 1000
                    * p.time_step
                    / 3600
                )

        # Terminal cost: what the rest of the deviation costs after the horizon
        # if the plan then holds the hand-back input. The states then decay
        # toward where that settles, and cost_to_go sums the indoor part of
        # the decay (a discrete Lyapunov equation; for the one-state model a
        # geometric series). This bounds the true cost-to-go, the textbook
        # condition for the closed loop to be stable, and stops the plan from
        # letting the house cool just past the horizon.
        deviation = states[:, horizon] - hand_back_settles_at
        terminal = ca.DM(cost_to_go(ad, p.temperature_deviation_penalty))
        objective += ca.bilin(terminal, deviation, deviation)
        objective += p.simulated_outdoor_move_penalty * (hand_back - previous) ** 2

        opti.minimize(objective)
        opti.solver(
            "ipopt",
            {"print_time": False},
            {"print_level": 0, "sb": "yes", "max_iter": 200, "tol": 1e-8},
        )
        parameters = [
            initial_state,
            outdoor_temperatures,
            disturbance,
            sends_real,
            real_heat,
            previous_simulated_outdoor,
            first_reach,
            lowest,
            highest,
            hand_back,
            hand_back_settles_at,
        ]
        if prices is not None:
            parameters += [prices, credit]
        # The last input is the initial guess for the plan.
        planner = opti.to_function(
            "kompromiss_plan", [*parameters, simulated], [simulated, states]
        )
        self._planners[priced] = (key, planner)
        return planner

    def _horizon(self) -> tuple[int, bool]:
        """Steps to plan, and whether the plan follows electricity prices.

        Without enough prices the plan aims for comfort alone, as with price
        control off, until prices come back. When they cover enough hours but
        not the whole horizon, the horizon is shortened to the hours they
        cover.
        """
        horizon = int(self._parameters.prediction_horizon)
        if not self._parameters.electricity_price_enabled:
            return horizon, False

        prices = self._state.electricity_price
        covered = len(prices) * ELECTRICITY_PRICE_TIME_STEP
        if covered >= horizon * self._parameters.time_step:
            return horizon, True

        # Nord Pool publishes the next day's prices around 13:00. Until then,
        # plan over the prices we have if they cover enough hours.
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
        """Where the plan's first step moves from, and how far it may move.

        The heat pump keeps what it was last told, so the first step moves
        from that by at most the ramp limit per plan step of time since.
        Sensor changes make a new plan at any moment, so moving a whole step
        from each plan would let the sent temperature jump on every reading.

        Without anything told (the first plan, or after a long outage left the
        device alone) the plan starts from the real outdoor temperature,
        which is what the heat pump goes back to, and may move one step. A
        told temperature outside the range the plan may send starts from the
        nearest one it may, so the plan can always keep to the limit.
        """
        lowest, highest = self._simulated_outdoor_bounds()
        if self._told is None:
            start, reach = outdoor, self.ramp_limit
        else:
            told_at, start = self._told
            reach = self.reach(now - told_at)
        return min(highest, max(lowest, start)), reach

    def _outdoor_temperatures(
        self, now: float, horizon: int, measured: float
    ) -> tuple[np.ndarray, bool]:
        """The real outdoor temperature expected in each step.

        Follows the weather forecast when there is one, otherwise holds the
        current reading. The flag says whether a forecast was used.
        """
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

    async def async_regulate(self) -> None:
        """Run MPC to compute the simulated outdoor temperature plan."""

        _LOGGER.debug(
            "Running Model Predictive Control with parameters\n%s",
            self._parameters,
        )

        if self._state is None or not self._state.is_valid():
            raise RuntimeError("Invalid controller state for MPC regulation")

        horizon, priced = self._horizon()
        outdoor_temperature = self._state.actual_outdoor_temperature
        # Settings that leave nothing to send fail before the estimator learns.
        self._simulated_outdoor_bounds()
        model = self.model()

        # Learn from how the house moved since the last run, then plan from
        # the measured indoor temperature and the estimated slab temperature.
        self._estimator.limit = self._parameters.heater_thermal_power
        delivered = self._state.delivered_outdoor_temperature
        initial_state = self._estimator.update(
            self._clock(),
            model,
            self._state.indoor_temperature,
            outdoor_temperature,
            # While paused the heat pump gets the real outdoor temperature.
            HeatSource.REAL
            if self._state.handed_back
            else _HEAT_SOURCE.get(self._state.supply_status, HeatSource.SENT),
            measured=None if delivered is None else self._clamped_heat(delivered),
        )
        disturbance = self._estimator.disturbance

        now = self._clock()
        outdoor_temperatures, forecast_used = self._outdoor_temperatures(
            now, horizon, outdoor_temperature
        )

        real_steps = self._real_steps(outdoor_temperatures, outdoor_temperature)

        start_time = time.perf_counter()
        simulated_outdoor, heat, planned_states = self._solve(
            model,
            initial_state,
            outdoor_temperatures,
            real_steps,
            self._ramp_start(now, outdoor_temperature),
            self._prices(horizon) if priced else None,
        )
        self._state.priced = priced
        indoor_temperatures = planned_states[ROOM]
        # Until the next run the heat pump gets the first step. Which of these
        # it really delivers is only known from the supply water afterwards.
        self._estimator.hold(float(heat[0]), self._clamped_heat(outdoor_temperature))

        self._state.unexplained_heat = disturbance
        self._state.prediction_residual = self._estimator.residual
        self._state.model_learning = self._estimator.learned
        self._state.learning_window = self._estimator.window
        floor_temperatures = planned_states[1] if model.states > 1 else None

        self._state.projected_indoor_temperature = []
        self._state.projected_floor_temperature = (
            [] if floor_temperatures is not None else None
        )
        self._state.projected_thermal_power = []
        self._state.simulated_outdoor_temperatures = []
        self._state.outdoor_temperature_offsets = []
        self._state.projected_outdoor_temperature = [] if forecast_used else None

        for step in range(horizon):
            period = {
                "start_time": datetime.fromtimestamp(
                    now + step * self._parameters.time_step, tz=UTC
                ).isoformat(),
                "end_time": datetime.fromtimestamp(
                    now + (step + 1) * self._parameters.time_step, tz=UTC
                ).isoformat(),
            }
            self._state.projected_indoor_temperature.append(
                {**period, "temperature": float(indoor_temperatures[step])}
            )
            if floor_temperatures is not None:
                self._state.projected_floor_temperature.append(
                    {**period, "temperature": float(floor_temperatures[step])}
                )
            self._state.projected_thermal_power.append(
                {**period, "temperature": round(float(heat[step]))}
            )
            self._state.simulated_outdoor_temperatures.append(
                {**period, "temperature": float(simulated_outdoor[step])}
            )
            # The offset is against the outdoor temperature expected then, so
            # it still says how much more or less the heat pump heats. Sending
            # the real temperature is no offset.
            offset = (
                0.0
                if real_steps[0][step]
                else float(simulated_outdoor[step] - outdoor_temperatures[step])
            )
            self._state.outdoor_temperature_offsets.append(
                {**period, "temperature": offset}
            )
            if self._state.projected_outdoor_temperature is not None:
                self._state.projected_outdoor_temperature.append(
                    {**period, "temperature": float(outdoor_temperatures[step])}
                )

        self._state.computation_time = (time.perf_counter() - start_time) * 1000
