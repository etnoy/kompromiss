"""The optimization problem behind each plan, built once and reused.

Given the house, the horizon and the comfort settings, the plan is a convex
quadratic program in the temperatures u sent to the heat pump. Everything that
changes from plan to plan (readings, prices, the supply curve, the bounds) is
a parameter of the CasADi function this builds, so a new plan only solves.
See mpc.py for what the terms mean.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Final

import casadi as ca

from .house import EMITTER, ROOM, HouseModel
from .model import cost_to_go, spectral_radius

# Weights, per step, against one K² of distance from the target.
# Leaving the comfort band: the linear part makes even a small step outside
# cost more than any saving.
BAND_WEIGHT: Final = 1000.0
# Moving u between steps, per K².
MOVE_WEIGHT: Final = 1.0
# Each degree of supply the plan counts on that the heat pump would not give
# because it idles. High, so it never stands in for real heat.
IDLE_WEIGHT: Final = 100.0


@dataclass(frozen=True)
class PlannerSettings:
    """The comfort settings the problem is built with, in °C and seconds."""

    time_step: float
    minimum: float
    maximum: float
    target: float
    ramp: float


def build_planner(  # pylint: disable=too-many-locals,too-many-statements
    model: HouseModel, horizon: int, priced: bool, settings: PlannerSettings
) -> ca.Function:
    """The optimization problem as a function of today's readings."""
    hours = settings.time_step / 3600
    ad, bd = model.discretize(hours)
    if spectral_radius(ad) >= 1:
        raise RuntimeError("The house model is unstable with these rates")
    ad_dm, bd_dm = ca.DM(ad), ca.DM(bd)
    water = model.parameters.water

    opti = ca.Opti()
    # The inputs of the built function, by name, in the order made.
    given: dict[str, ca.MX] = {}

    def parameter(name: str, size: int = 1) -> ca.MX:
        given[name] = opti.parameter(size)
        return given[name]

    initial_state = parameter("initial_state", 2)
    outdoor = parameter("outdoor", horizon)
    disturbance = parameter("disturbance")
    sends_real = parameter("sends_real", horizon)
    real_supply = parameter("real_supply", horizon)
    previous_simulated = parameter("previous_simulated")
    first_reach = parameter("first_reach")
    lowest = parameter("lowest", horizon)
    highest = parameter("highest", horizon)
    hand_back = parameter("hand_back")
    settles_at = parameter("settles_at", 2)
    probe = parameter("probe", horizon)
    probe_weight = parameter("probe_weight")
    curve_slope = parameter("curve_slope")
    curve_intercept = parameter("curve_intercept")
    if priced:
        prices = parameter("prices", horizon)
        efficiency = parameter("efficiency", horizon)
        comfort_heat = parameter("comfort_heat", horizon)
        comfort_supply = parameter("comfort_supply", horizon)
        mean_price = parameter("mean_price", horizon)
        weight = parameter("weight")

    simulated = opti.variable(horizon)
    states = opti.variable(2, horizon + 1)
    too_cold = opti.variable(horizon)
    too_warm = opti.variable(horizon)
    idle = opti.variable(horizon)

    opti.subject_to(states[:, 0] == initial_state)
    opti.subject_to(opti.bounded(lowest, simulated, highest))
    opti.subject_to(too_cold >= 0)
    opti.subject_to(too_warm >= 0)
    opti.subject_to(idle >= 0)

    objective = 0
    previous = previous_simulated
    for step in range(horizon):
        planned_supply = curve_intercept + curve_slope * simulated[step]
        supply = (
            planned_supply
            + sends_real[step] * (real_supply[step] - planned_supply)
            + idle[step]
        )
        emitter = states[EMITTER, step]
        opti.subject_to(supply >= emitter)
        inputs = ca.vertcat(supply, outdoor[step], disturbance)
        opti.subject_to(states[:, step + 1] == ad_dm @ states[:, step] + bd_dm @ inputs)
        room = states[ROOM, step + 1]
        opti.subject_to(room + too_cold[step] >= settings.minimum)
        opti.subject_to(room - too_warm[step] <= settings.maximum)

        move = simulated[step] - previous
        reach = first_reach if step == 0 else settings.ramp
        opti.subject_to(opti.bounded(-reach, move, reach))
        previous = simulated[step]

        outside = too_cold[step] + too_warm[step]
        objective += (room - settings.target) ** 2
        objective += BAND_WEIGHT * (outside + too_cold[step] ** 2 + too_warm[step] ** 2)
        objective += MOVE_WEIGHT * move**2
        objective += IDLE_WEIGHT * idle[step]
        objective += (
            probe_weight * (1 - sends_real[step]) * (simulated[step] - probe[step]) ** 2
        )
        if priced:
            midway = 0.5 * (emitter + states[EMITTER, step + 1])
            heat = water * (supply - midway)
            # Electricity, linearized around the comfort plan: the slope
            # of efficiency times heat in the supply.
            electricity = (
                efficiency[step] * heat
                + comfort_heat[step] * (planned_supply - comfort_supply[step]) / 35.0
            )
            objective += (
                horizon
                * weight
                * (1 - sends_real[step])
                * (prices[step] - mean_price[step])
                * electricity
                * hours
            )

    deviation = states[:, horizon] - settles_at
    terminal = ca.DM(cost_to_go(ad, 1.0))
    objective += ca.bilin(terminal, deviation, deviation)
    objective += MOVE_WEIGHT * (hand_back - previous) ** 2

    opti.minimize(objective / horizon)
    opti.solver(
        "ipopt",
        {"print_time": False},
        {"print_level": 0, "sb": "yes", "max_iter": 300, "tol": 1e-8},
    )
    return opti.to_function(
        "kompromiss_plan",
        [*given.values(), simulated],
        [simulated, states, idle],
        [*given, "guess"],
        ["simulated", "states", "idle"],
    )
