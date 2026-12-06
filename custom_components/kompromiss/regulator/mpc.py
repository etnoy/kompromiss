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
"""

from __future__ import annotations

import logging
import math
import time
from datetime import UTC, datetime
from typing import Final

import casadi as ca
import numpy as np

from ..const import (
    DEFAULT_COMFORT_BAND_VIOLATION_PENALTY,
    DEFAULT_ELECTRICITY_PRICE_AREA,
    DEFAULT_ELECTRICITY_PRICE_CURRENCY,
    DEFAULT_ELECTRICITY_PRICE_ENABLED,
    DEFAULT_ENERGY_COST_PENALTY,
    DEFAULT_HEATER_THERMAL_POWER,
    DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
    DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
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
from . import Regulator

_LOGGER: Final = logging.getLogger(__name__)


class MPCParameters:
    """Holds parameters for the MPC regulator."""

    # Building envelope
    thermal_resistance: float = DEFAULT_THERMAL_RESISTANCE
    thermal_capacitance: float = DEFAULT_THERMAL_CAPACITANCE

    # Heat source
    heater_thermal_power: float = DEFAULT_HEATER_THERMAL_POWER

    # Comfort targets
    target_temperature: float = DEFAULT_TARGET_TEMPERATURE
    minimum_indoor_temperature: float = DEFAULT_MINIMUM_INDOOR_TEMPERATURE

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
    electricity_price_area: str = DEFAULT_ELECTRICITY_PRICE_AREA
    electricity_price_currency: str = DEFAULT_ELECTRICITY_PRICE_CURRENCY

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


class MPCRegulator(Regulator):
    """MPC regulator for a house with one thermal mass and one heat source."""

    def __init__(self) -> None:
        self._state: ControllerState = ControllerState()
        self._parameters: MPCParameters = MPCParameters()
        super().__init__()

    def set_state(self, state: ControllerState) -> None:
        """Set the current state including outdoor and indoor temperatures."""
        self._state = state

    def get_state(self) -> ControllerState:
        """Return the current controller state."""
        return self._state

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

    def _simulated_outdoor_bounds(self) -> tuple[float, float]:
        """Range of simulated outdoor temperatures the plan may send.

        The configured range, narrowed so the heat stays between zero and the
        heat pump's maximum output.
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

    def _prices(self, horizon: int) -> np.ndarray | None:
        """Electricity price for each step, or None when price control is off."""
        if not self._parameters.electricity_price_enabled:
            return None
        prices = self._state.electricity_price
        indices = [
            min(
                len(prices) - 1,
                int(step * self._parameters.time_step // ELECTRICITY_PRICE_TIME_STEP),
            )
            for step in range(horizon)
        ]
        return np.array([prices[index].price for index in indices], dtype=float)

    def _solve(
        self,
        initial_indoor_temperature: float,
        outdoor_temperature: float,
        previous_simulated_outdoor: float,
        horizon: int,
    ) -> tuple[np.ndarray, np.ndarray]:
        """Plan the simulated outdoor temperature for each step.

        Returns the simulated outdoor temperatures (horizon values) and the
        indoor temperatures they lead to (horizon + 1 values, starting now).
        """
        p = self._parameters
        lowest, highest = self._simulated_outdoor_bounds()
        prices = self._prices(horizon)

        # Exact discretization of the 1R1C model, stable for any time step.
        decay = math.exp(-p.time_step / (p.thermal_resistance * p.thermal_capacitance))

        opti = ca.Opti()
        simulated = opti.variable(horizon)
        indoor = opti.variable(horizon + 1)
        slack = opti.variable(horizon)

        opti.subject_to(indoor[0] == initial_indoor_temperature)
        opti.subject_to(opti.bounded(lowest, simulated, highest))
        opti.subject_to(slack >= 0)

        objective = 0
        previous = previous_simulated_outdoor
        for step in range(horizon):
            heat = self._heat(simulated[step])
            steady_state = outdoor_temperature + p.thermal_resistance * heat
            opti.subject_to(
                indoor[step + 1] == decay * indoor[step] + (1 - decay) * steady_state
            )
            opti.subject_to(
                indoor[step + 1] + slack[step] >= p.minimum_indoor_temperature
            )

            move = simulated[step] - previous
            opti.subject_to(
                opti.bounded(-p.outdoor_ramp_limit, move, p.outdoor_ramp_limit)
            )
            previous = simulated[step]

            objective += (
                p.temperature_deviation_penalty
                * (indoor[step + 1] - p.target_temperature) ** 2
            )
            objective += p.comfort_band_violation_penalty * slack[step] ** 2
            objective += p.simulated_outdoor_move_penalty * move**2
            if prices is not None:
                energy_kwh = heat / 1000 * p.time_step / 3600
                objective += p.energy_cost_penalty * prices[step] * energy_kwh

        # Terminal cost: what the rest of the deviation costs after the horizon
        # if the plan then hands back to the heat pump's own curve (sending the
        # real outdoor temperature). The deviation then decays by `decay` per
        # step, a geometric series. This bounds the true cost-to-go, which is
        # the textbook condition for the closed loop to be stable, and stops
        # the plan from letting the house cool just past the horizon.
        # When the real outdoor temperature is outside the range the plan may
        # send, handing back settles a little off target; only the transient
        # part of the deviation depends on the plan.
        hand_back = min(highest, max(lowest, outdoor_temperature))
        hand_back_settles_at = outdoor_temperature + p.thermal_resistance * self._heat(
            hand_back
        )
        objective += (
            p.temperature_deviation_penalty
            * decay**2
            / (1 - decay**2)
            * (indoor[horizon] - hand_back_settles_at) ** 2
        )
        objective += p.simulated_outdoor_move_penalty * (hand_back - previous) ** 2

        opti.minimize(objective)

        start = hand_back
        opti.set_initial(simulated, start)
        opti.set_initial(indoor, initial_indoor_temperature)
        opti.set_initial(slack, 0)
        opti.solver(
            "ipopt",
            {"print_time": False},
            {"print_level": 0, "sb": "yes", "max_iter": 200, "tol": 1e-8},
        )
        solution = opti.solve()

        simulated_outdoor = np.clip(
            np.array(solution.value(simulated), dtype=float).reshape(-1),
            lowest,
            highest,
        )
        indoor_temperatures = np.array(solution.value(indoor), dtype=float).reshape(-1)
        return simulated_outdoor, indoor_temperatures

    def _horizon(self) -> int:
        """Steps to plan, shortened when prices do not cover the full horizon."""
        horizon = int(self._parameters.prediction_horizon)
        if not self._parameters.electricity_price_enabled:
            return horizon

        prices = self._state.electricity_price
        if not prices:
            raise RuntimeError("No electricity price data available for MPC regulation")

        covered = len(prices) * ELECTRICITY_PRICE_TIME_STEP
        if covered >= horizon * self._parameters.time_step:
            return horizon

        # Nord Pool publishes the next day's prices around 13:00. Until then,
        # plan over the prices we have if they cover enough hours.
        if covered < 3600 * ELECTRICITY_PRICE_MINIMUM_HOURS_AVAILABLE:
            raise RuntimeError(
                "Insufficient electricity price data for MPC regulation. "
                f"Only {len(prices)} points available."
            )
        truncated = int(covered // self._parameters.time_step)
        _LOGGER.warning(
            "Electricity prices cover only %.1f hours. "
            "Shortening the prediction horizon from %d to %d steps.",
            covered / 3600,
            horizon,
            truncated,
        )
        return truncated

    async def async_regulate(self) -> None:
        """Run MPC to compute the simulated outdoor temperature plan."""

        _LOGGER.debug(
            "Running Model Predictive Control with parameters\n%s",
            self._parameters,
        )

        if self._state is None or not self._state.is_valid():
            raise RuntimeError("Invalid controller state for MPC regulation")

        horizon = self._horizon()
        outdoor_temperature = self._state.actual_outdoor_temperature
        lowest, highest = self._simulated_outdoor_bounds()

        # Continue from what the heat pump was last told so the plan does not
        # jump between runs. Without an earlier plan, start from the real
        # outdoor temperature, which is what the heat pump would see anyway.
        previous_plan = self._state.simulated_outdoor_temperatures
        previous_simulated_outdoor = (
            previous_plan[0]["temperature"] if previous_plan else outdoor_temperature
        )
        previous_simulated_outdoor = min(
            highest, max(lowest, previous_simulated_outdoor)
        )

        start_time = time.perf_counter()
        simulated_outdoor, indoor_temperatures = self._solve(
            self._state.indoor_temperature,
            outdoor_temperature,
            previous_simulated_outdoor,
            horizon,
        )
        heat = self._heat(simulated_outdoor)

        now = time.time()
        self._state.projected_indoor_temperature = []
        self._state.projected_thermal_power = []
        self._state.simulated_outdoor_temperatures = []
        self._state.outdoor_temperature_offsets = []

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
            self._state.projected_thermal_power.append(
                {**period, "temperature": round(float(heat[step]))}
            )
            self._state.simulated_outdoor_temperatures.append(
                {**period, "temperature": float(simulated_outdoor[step])}
            )
            self._state.outdoor_temperature_offsets.append(
                {
                    **period,
                    "temperature": float(simulated_outdoor[step] - outdoor_temperature),
                }
            )

        self._state.computation_time = (time.perf_counter() - start_time) * 1000
