"""The optimization problem behind each plan, built once and reused.

Given the house, the horizon and the comfort settings, the plan is a convex
quadratic program in the temperatures u sent to the heat pump. Everything that
changes from plan to plan is a parameter of the CasADi function this builds:
the readings, prices and supply curve, the margin kept above the lowest
allowed temperature, and also the house model and how many steps are
planned. So a new plan, a new fit or prices covering one step less
only solve; only the settings and the longest horizon build anew, which takes
a second or more on a small computer. See mpc.py for what the terms mean.

The function has room for `capacity` steps. A shorter plan holds u still
after its last step and leaves the steps after it out of the comfort and
price terms. Their band and idle limits are lifted, so their slacks cost
nothing either, and they do not change the planned steps. Pinning them keeps
the problem as well conditioned as a full one, which OSQP needs.
"""

from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Any, Final

import casadi as ca
import numpy as np

from .house import EMITTER, ROOM, STATES, HouseModel
from .model import cost_to_go, spectral_radius

_LOGGER = logging.getLogger(__name__)

# Weights, per step, against one K² of distance from the target.
# Leaving the comfort band, or coming within the margin of its lowest edge:
# the linear part makes even a small step outside cost more than any saving.
BAND_WEIGHT: Final = 1000.0
# Moving u between steps, per K².
MOVE_WEIGHT: Final = 1.0
# Each degree of supply the plan counts on that the heat pump would not give
# because it idles. High, so it never stands in for real heat.
IDLE_WEIGHT: Final = 100.0
# Lifts the band and idle limits of the steps after a short plan, in K.
LIFTED: Final = 1000.0

# The inputs with one value per step, padded to the capacity.
PER_STEP: Final = frozenset(
    {
        "outdoor",
        "sends_real",
        "real_supply",
        "lowest",
        "highest",
        "probe",
        "prices",
        "efficiency",
        "comfort_heat",
        "comfort_supply",
        "mean_price",
        "guess",
    }
)

# A quadratic program, so OSQP through one step of SQP is exact and several
# times faster than an interior point method. IPOPT stays as the fallback for
# a problem OSQP does not settle.
SOLVERS: Final = {
    "osqp": (
        "sqpmethod",
        {
            "expand": True,
            "print_time": False,
            "print_header": False,
            "print_iteration": False,
            "print_status": False,
            "max_iter": 20,
            "error_on_fail": False,
            "qpsol": "osqp",
            "qpsol_options": {
                "error_on_fail": False,
                "osqp": {
                    "verbose": False,
                    "eps_abs": 1e-7,
                    "eps_rel": 1e-7,
                    "max_iter": 20000,
                    "polish": True,
                },
            },
        },
    ),
    "ipopt": (
        "ipopt",
        {
            "expand": True,
            "print_time": False,
            "ipopt": {"print_level": 0, "sb": "yes", "max_iter": 300, "tol": 1e-8},
        },
    ),
}


@dataclass(frozen=True)
class PlannerSettings:
    """The comfort settings the problem is built with, in °C and seconds."""

    time_step: float
    minimum: float
    maximum: float
    target: float
    ramp: float


def build_planner(  # pylint: disable=too-many-locals,too-many-statements
    capacity: int, priced: bool, settings: PlannerSettings, solver: str = "osqp"
) -> ca.Function:
    """The optimization problem as a function of today's readings."""
    hours = settings.time_step / 3600
    steps = capacity

    opti = ca.Opti()
    # The inputs of the built function, by name, in the order made.
    given: dict[str, ca.MX] = {}

    def parameter(name: str, rows: int = 1, columns: int = 1) -> ca.MX:
        given[name] = opti.parameter(rows, columns)
        return given[name]

    # The house, discretized for one step, and what a deviation from where it
    # settles costs after the plan (model.cost_to_go).
    ad = parameter("ad", 2, 2)
    bd = parameter("bd", 2, 3)
    water = parameter("water")
    terminal = parameter("terminal", 2, 2)
    # Which steps are planned: 1 for each, and the last one alone.
    planned = parameter("planned", steps)
    last = parameter("last", steps)
    count = parameter("count")

    initial_state = parameter("initial_state", 2)
    outdoor = parameter("outdoor", steps)
    disturbance = parameter("disturbance")
    sends_real = parameter("sends_real", steps)
    real_supply = parameter("real_supply", steps)
    previous_simulated = parameter("previous_simulated")
    first_reach = parameter("first_reach")
    lowest = parameter("lowest", steps)
    highest = parameter("highest", steps)
    hand_back = parameter("hand_back")
    settles_at = parameter("settles_at", 2)
    probe = parameter("probe", steps)
    # How far above the lowest allowed temperature the plan keeps its
    # forecast, in K, so a forecast that errs does not leave the room too cold.
    margin = parameter("margin")
    probe_weight = parameter("probe_weight")
    curve_slope = parameter("curve_slope")
    curve_intercept = parameter("curve_intercept")
    if priced:
        prices = parameter("prices", steps)
        efficiency = parameter("efficiency", steps)
        comfort_heat = parameter("comfort_heat", steps)
        comfort_supply = parameter("comfort_supply", steps)
        mean_price = parameter("mean_price", steps)
        weight = parameter("weight")
        # The comfort plan's mean room temperature over the planned steps.
        comfort_room = parameter("comfort_room")

    simulated = opti.variable(steps)
    states = opti.variable(2, steps + 1)
    too_cold = opti.variable(steps)
    too_warm = opti.variable(steps)
    idle = opti.variable(steps)

    unplanned = 1 - planned
    planned_supply = curve_intercept + curve_slope * simulated
    supply = planned_supply + sends_real * (real_supply - planned_supply) + idle
    emitter = states[EMITTER, :steps].T
    room = states[ROOM, 1:].T

    opti.subject_to(states[:, 0] == initial_state)
    opti.subject_to(opti.bounded(lowest, simulated, highest))
    opti.subject_to(too_cold >= 0)
    opti.subject_to(too_warm >= 0)
    opti.subject_to(idle >= 0)
    opti.subject_to(supply >= emitter - LIFTED * unplanned)
    inputs = ca.vertcat(supply.T, outdoor.T, ca.repmat(disturbance, 1, steps))
    opti.subject_to(states[:, 1:] == ad @ states[:, :steps] + bd @ inputs)
    opti.subject_to(room + too_cold >= settings.minimum + margin - LIFTED * unplanned)
    opti.subject_to(room - too_warm <= settings.maximum + LIFTED * unplanned)

    previous = ca.vertcat(previous_simulated, simulated[: steps - 1])
    move = simulated - previous
    reach = ca.vertcat(first_reach, ca.DM.ones(steps - 1) * settings.ramp)
    opti.subject_to(opti.bounded(-reach, move, reach))
    opti.subject_to(unplanned * move == 0)

    # What every step pays, planned or not. After the plan these are zero.
    outside = too_cold + too_warm
    limits = (
        BAND_WEIGHT * (outside + too_cold**2 + too_warm**2)
        + MOVE_WEIGHT * move**2
        + IDLE_WEIGHT * idle
    )
    # What only the planned steps pay.
    stage = (room - settings.target) ** 2 + probe_weight * (1 - sends_real) * (
        simulated - probe
    ) ** 2
    if priced:
        midway = 0.5 * (emitter + states[EMITTER, 1:].T)
        heat = water * (supply - midway)
        # Electricity, linearized around the comfort plan: the slope
        # of efficiency times heat in the supply.
        electricity = (
            efficiency * heat + comfort_heat * (planned_supply - comfort_supply) / 35.0
        )
        stage += (
            count
            * weight
            * (1 - sends_real)
            * (prices - mean_price)
            * electricity
            * hours
        )
        # Price may move heat between hours but not take it away: the house
        # keeps the comfort plan's mean, so a saving cannot come from a
        # colder house on average.
        opti.subject_to(ca.dot(planned, room) == count * comfort_room)
    objective = ca.dot(planned, stage) + ca.sum1(limits)

    deviation = states[:, 1:] @ last - settles_at
    objective += ca.bilin(terminal, deviation, deviation)
    objective += MOVE_WEIGHT * (hand_back - ca.dot(last, simulated)) ** 2

    opti.minimize(objective / count)
    plugin, options = SOLVERS[solver]
    opti.solver(plugin, options)
    return opti.to_function(
        "kompromiss_plan",
        [*given.values(), simulated],
        [simulated, states, idle],
        [*given, "guess"],
        ["simulated", "states", "idle"],
    )


class Planners:
    """The built problems, kept until the settings change."""

    def __init__(self) -> None:
        self._built: dict[tuple[bool, str], tuple[tuple, ca.Function]] = {}
        # Solvers this CasADi lacks: a build without its plugins.
        self._missing: set[str] = set()

    def solve(  # pylint: disable=too-many-arguments,too-many-positional-arguments
        self,
        model: HouseModel,
        settings: PlannerSettings,
        longest: int,
        priced: bool,
        arguments: dict[str, Any],
    ) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
        """Solve one plan; returns u, the states and the idle supply.

        The problem has room for the `longest` horizon and plans as many
        steps as `arguments` has. OSQP solves it; IPOPT, built only when
        needed, takes over if OSQP does not settle it.
        """
        horizon = len(arguments["outdoor"])
        capacity = max(longest, horizon)
        ad, bd = model.discretize(settings.time_step / 3600)
        if spectral_radius(ad) >= 1:
            raise RuntimeError("The house model is unstable with these rates")
        planned = np.zeros(capacity)
        planned[:horizon] = 1.0
        last = np.zeros(capacity)
        last[horizon - 1] = 1.0
        given = {
            name: _padded(value, capacity) if name in PER_STEP else value
            for name, value in arguments.items()
        } | {
            "ad": ad,
            "bd": bd,
            "water": model.parameters.water,
            "terminal": cost_to_go(ad, 1.0),
            "planned": planned,
            "last": last,
            "count": float(horizon),
        }
        status = None
        for solver in SOLVERS:
            if solver in self._missing:
                continue
            try:
                planner = self._planner(capacity, priced, settings, solver)
            except RuntimeError as err:
                _LOGGER.warning(
                    "Planning without %s, which failed to load: %s", solver, err
                )
                self._missing.add(solver)
                continue
            solved = planner(**given)
            stats = planner.stats()
            if stats.get("success", False):
                break
            status = stats.get("return_status")
            _LOGGER.debug("%s did not settle the plan: %s", solver, status)
        else:
            raise RuntimeError(f"The planner did not converge: {status}")
        return (
            np.array(solved["simulated"]).reshape(-1)[:horizon],
            np.array(solved["states"]).reshape(STATES, capacity + 1)[:, : horizon + 1],
            np.array(solved["idle"]).reshape(-1)[:horizon],
        )

    def _planner(
        self, capacity: int, priced: bool, settings: PlannerSettings, solver: str
    ) -> ca.Function:
        key = (capacity, settings)
        cached = self._built.get((priced, solver))
        if cached is not None and cached[0] == key:
            return cached[1]
        planner = build_planner(capacity, priced, settings, solver)
        self._built[(priced, solver)] = (key, planner)
        return planner


def _padded(value: Any, capacity: int) -> np.ndarray:
    """Per-step values, the last repeated up to the capacity."""
    values = np.asarray(value, dtype=float).reshape(-1)
    if len(values) >= capacity:
        return values
    return np.pad(values, (0, capacity - len(values)), mode="edge")
