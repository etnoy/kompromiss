from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Any, Final

import numpy as np
import piqp
from scipy import sparse

from .house import EMITTER, ROOM, STATES, HouseModel
from .model import cost_to_go, spectral_radius

_LOGGER = logging.getLogger(__name__)

BAND_WEIGHT: Final = 1000.0
MOVE_WEIGHT: Final = 1.0
IDLE_WEIGHT: Final = 100.0
MAX_ITERATIONS: Final = 250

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
        "efficiency_slope",
        "comfort_heat",
        "comfort_supply",
        "mean_price",
        "heat_price",
    }
)


@dataclass(frozen=True)
class PlannerSettings:
    time_step: float
    minimum: float
    maximum: float
    target: float
    ramp: float


@dataclass(frozen=True)
class _Layout:
    steps: int

    @property
    def too_cold_start(self) -> int:
        return self.steps + STATES * (self.steps + 1)

    @property
    def too_warm_start(self) -> int:
        return self.too_cold_start + self.steps

    @property
    def idle_start(self) -> int:
        return self.too_warm_start + self.steps

    @property
    def size(self) -> int:
        return self.idle_start + self.steps

    def pick(self, columns: np.ndarray) -> sparse.csr_matrix:
        return sparse.csr_matrix(
            (np.ones(len(columns)), (np.arange(len(columns)), columns)),
            shape=(len(columns), self.size),
        )

    def simulated(self) -> sparse.csr_matrix:
        return self.pick(np.arange(self.steps))

    def state(self, which: int, first: int) -> sparse.csr_matrix:
        return self.pick(self._state_column(which, np.arange(self.steps) + first))

    def at(self, time: int) -> sparse.csr_matrix:
        return self.pick(self._state_column(np.array([ROOM, EMITTER]), time))

    def too_cold(self) -> sparse.csr_matrix:
        return self.pick(np.arange(self.steps) + self.too_cold_start)

    def too_warm(self) -> sparse.csr_matrix:
        return self.pick(np.arange(self.steps) + self.too_warm_start)

    def idle(self) -> sparse.csr_matrix:
        return self.pick(np.arange(self.steps) + self.idle_start)

    def states_of(self, x: np.ndarray) -> np.ndarray:
        trajectory = x[self.steps : self.too_cold_start]
        return trajectory.reshape(self.steps + 1, STATES).T

    def _state_column(self, which: Any, time: Any) -> Any:
        return self.steps + STATES * time + which


class _Problem:
    def __init__(self, size: int) -> None:
        self.hessian = sparse.csr_matrix((size, size))
        self.linear = np.zeros(size)
        self._equal: list[tuple[sparse.csr_matrix, np.ndarray]] = []
        self._ranged: list[tuple[sparse.csr_matrix, np.ndarray, np.ndarray]] = []

    def squares(self, matrix: sparse.csr_matrix, offset: Any, weight: Any) -> None:
        rows = matrix.shape[0]
        self.quadratic(
            matrix,
            np.broadcast_to(offset, rows),
            sparse.diags(np.broadcast_to(weight, rows)),
        )

    def quadratic(
        self, matrix: sparse.csr_matrix, offset: np.ndarray, weight: Any
    ) -> None:
        weighted = sparse.csr_matrix(weight) @ matrix
        self.hessian = self.hessian + 2.0 * (matrix.T @ weighted)
        self.linear += 2.0 * (weighted.T @ offset)

    def add_linear(self, matrix: sparse.csr_matrix, weight: Any) -> None:
        self.linear += matrix.T @ np.broadcast_to(weight, matrix.shape[0])

    def equal(self, matrix: sparse.csr_matrix, value: Any) -> None:
        self._equal.append((matrix, np.broadcast_to(value, matrix.shape[0])))

    def within(self, matrix: sparse.csr_matrix, lower: Any, upper: Any) -> None:
        rows = matrix.shape[0]
        self._ranged.append(
            (matrix, np.broadcast_to(lower, rows), np.broadcast_to(upper, rows))
        )

    def solve(self, scale: float, lower: np.ndarray, upper: np.ndarray) -> np.ndarray:
        solver = piqp.SparseSolver()
        solver.settings.max_iter = MAX_ITERATIONS
        solver.setup(
            sparse.csc_matrix(sparse.triu(self.hessian) / scale),
            self.linear / scale,
            sparse.csc_matrix(sparse.vstack([m for m, _ in self._equal])),
            np.concatenate([v for _, v in self._equal]),
            sparse.csc_matrix(sparse.vstack([m for m, _, _ in self._ranged])),
            np.concatenate([lo for _, lo, _ in self._ranged]),
            np.concatenate([up for _, _, up in self._ranged]),
            lower,
            upper,
        )
        status = solver.solve()
        if status != piqp.PIQP_SOLVED:
            raise RuntimeError(f"The planner did not converge: {status}")
        _LOGGER.debug("Planned in %s iterations", solver.result.info.iter)
        return np.asarray(solver.result.x)


def plan(  # pylint: disable=too-many-locals
    model: HouseModel,
    settings: PlannerSettings,
    priced: bool,
    arguments: dict[str, Any],
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    steps = len(arguments["outdoor"])
    given = {
        name: _stretched(value, steps) if name in PER_STEP else value
        for name, value in arguments.items()
    }
    ad, bd = model.discretize(settings.time_step / 3600)
    if spectral_radius(ad) >= 1:
        raise RuntimeError("The house model is unstable with these rates")
    layout = _Layout(steps)
    problem = _Problem(layout.size)

    sends_planned = 1.0 - given["sends_real"]
    simulated = layout.simulated()
    planned_supply = float(given["curve_slope"]) * simulated
    supply = sparse.diags(sends_planned) @ planned_supply + layout.idle()
    supply_offset = (
        sends_planned * float(given["curve_intercept"])
        + given["sends_real"] * given["real_supply"]
    )
    emitter = layout.state(EMITTER, 0)
    room = layout.state(ROOM, 1)

    problem.equal(layout.at(0), np.asarray(given["initial_state"], dtype=float))
    for which in range(STATES):
        previous = sum(
            ad[which, other] * layout.state(other, 0) for other in range(STATES)
        )
        problem.equal(
            layout.state(which, 1) - previous - bd[which, 0] * supply,
            bd[which, 0] * supply_offset
            + bd[which, 1] * given["outdoor"]
            + bd[which, 2] * float(given["disturbance"]),
        )

    problem.within(supply - emitter, -supply_offset, np.inf)
    problem.within(
        room + layout.too_cold(), settings.minimum + float(given["margin"]), np.inf
    )
    problem.within(
        room - layout.too_warm(),
        -np.inf,
        settings.maximum - float(given["upper_margin"]),
    )

    move = simulated - sparse.eye(steps, k=-1, format="csr") @ simulated
    move_offset = np.zeros(steps)
    move_offset[0] = -float(given["previous_simulated"])
    reach = np.full(steps, settings.ramp)
    reach[0] = float(given["first_reach"])
    problem.within(move, -reach - move_offset, reach - move_offset)

    problem.squares(layout.too_cold(), 0.0, BAND_WEIGHT)
    problem.squares(layout.too_warm(), 0.0, BAND_WEIGHT)
    problem.add_linear(layout.too_cold() + layout.too_warm(), BAND_WEIGHT)
    problem.add_linear(layout.idle(), IDLE_WEIGHT)
    problem.squares(move, move_offset, MOVE_WEIGHT)
    problem.squares(room, -settings.target, 1.0)
    problem.squares(
        simulated, -given["probe"], float(given["probe_weight"]) * sends_planned
    )

    if priced:
        heat = model.parameters.water * (
            supply - 0.5 * (emitter + layout.state(EMITTER, 1))
        )
        scale = (
            steps * float(given["weight"]) * sends_planned * settings.time_step / 3600
        )
        spread = given["prices"] - given["mean_price"]
        problem.add_linear(
            heat, scale * (spread * given["efficiency"] - given["heat_price"])
        )
        problem.add_linear(
            planned_supply,
            scale * spread * given["comfort_heat"] * given["efficiency_slope"],
        )
        problem.equal(
            sparse.csr_matrix(np.ones(steps)) @ room,
            steps * float(given["comfort_room"]),
        )

    problem.quadratic(
        layout.at(steps),
        -np.asarray(given["settles_at"], dtype=float),
        cost_to_go(ad, 1.0),
    )
    problem.squares(simulated[steps - 1], -float(given["hand_back"]), MOVE_WEIGHT)

    lower = np.full(layout.size, -np.inf)
    upper = np.full(layout.size, np.inf)
    lower[:steps] = given["lowest"]
    upper[:steps] = given["highest"]
    lower[layout.too_cold_start :] = 0.0

    x = problem.solve(float(steps), lower, upper)
    return x[:steps], layout.states_of(x), x[layout.idle_start :]


def _stretched(value: Any, steps: int) -> np.ndarray:
    values = np.asarray(value, dtype=float).reshape(-1)
    if len(values) >= steps:
        return values[:steps]
    return np.pad(values, (0, steps - len(values)), mode="edge")
