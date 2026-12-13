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
ADDON_ROOM: Final = 100.0


@dataclass(frozen=True)
class PlannerSettings:
    time_step: float
    minimum: float
    maximum: float
    target: float
    ramp: float


@dataclass(frozen=True, eq=False)
class Comfort:
    initial_state: np.ndarray
    outdoor: np.ndarray
    disturbance: float
    sends_real: np.ndarray
    real_supply: np.ndarray
    previous_simulated: float
    first_reach: float
    lowest: np.ndarray
    highest: np.ndarray
    hand_back: float
    settles_at: np.ndarray
    probe: np.ndarray
    probe_weight: float
    margin: float
    upper_margin: float
    curve_slope: float
    curve_intercept: float

    @property
    def steps(self) -> int:
        return len(self.outdoor)


@dataclass(frozen=True, eq=False)
class Pricing:
    prices: np.ndarray
    efficiency: np.ndarray
    efficiency_slope: np.ndarray
    comfort_heat: np.ndarray
    comfort_supply: np.ndarray
    mean_price: np.ndarray
    heat_price: np.ndarray
    curvature_price: np.ndarray
    weight: float
    comfort_room: float
    addon_knee: float | None = None
    addon_rate: float = 0.0

    @property
    def addon(self) -> bool:
        return self.addon_knee is not None and self.addon_rate > 0


@dataclass(frozen=True)
class _Layout:
    steps: int
    addon: bool = False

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
    def addon_start(self) -> int:
        return self.idle_start + self.steps

    @property
    def size(self) -> int:
        return self.addon_start + (self.steps if self.addon else 0)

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

    def addon_heat(self) -> sparse.csr_matrix:
        return self.pick(np.arange(self.steps) + self.addon_start)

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


def plan(
    model: HouseModel,
    settings: PlannerSettings,
    given: Comfort,
    priced: Pricing | None = None,
) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    steps = given.steps
    ad, bd = model.discretize(settings.time_step / 3600)
    if spectral_radius(ad) >= 1:
        raise RuntimeError("The house model is unstable with these rates")
    layout = _Layout(steps, addon=priced is not None and priced.addon)
    problem = _Problem(layout.size)

    sends_planned = 1.0 - given.sends_real
    simulated = layout.simulated()
    planned_supply = given.curve_slope * simulated
    supply = sparse.diags(sends_planned) @ planned_supply + layout.idle()
    supply_offset = (
        sends_planned * given.curve_intercept + given.sends_real * given.real_supply
    )
    emitter = layout.state(EMITTER, 0)
    room = layout.state(ROOM, 1)

    problem.equal(layout.at(0), given.initial_state)
    for which in range(STATES):
        previous = sum(
            ad[which, other] * layout.state(other, 0) for other in range(STATES)
        )
        problem.equal(
            layout.state(which, 1) - previous - bd[which, 0] * supply,
            bd[which, 0] * supply_offset
            + bd[which, 1] * given.outdoor
            + bd[which, 2] * given.disturbance,
        )

    problem.within(supply - emitter, -supply_offset, np.inf)
    problem.within(room + layout.too_cold(), settings.minimum + given.margin, np.inf)
    problem.within(
        room - layout.too_warm(),
        -np.inf,
        settings.maximum - given.upper_margin,
    )

    move = simulated - sparse.eye(steps, k=-1, format="csr") @ simulated
    move_offset = np.zeros(steps)
    move_offset[0] = -given.previous_simulated
    reach = np.full(steps, settings.ramp)
    reach[0] = given.first_reach
    problem.within(move, -reach - move_offset, reach - move_offset)

    problem.squares(layout.too_cold(), 0.0, BAND_WEIGHT)
    problem.squares(layout.too_warm(), 0.0, BAND_WEIGHT)
    problem.add_linear(layout.too_cold() + layout.too_warm(), BAND_WEIGHT)
    problem.add_linear(layout.idle(), IDLE_WEIGHT)
    problem.squares(move, move_offset, MOVE_WEIGHT)
    problem.squares(room, -settings.target, 1.0)
    problem.squares(simulated, -given.probe, given.probe_weight * sends_planned)

    if priced is not None:
        heat = model.parameters.water * (
            supply - 0.5 * (emitter + layout.state(EMITTER, 1))
        )
        scale = steps * priced.weight * sends_planned * settings.time_step / 3600
        spread = priced.prices - priced.mean_price
        problem.add_linear(
            heat, scale * (spread * priced.efficiency - priced.heat_price)
        )
        problem.add_linear(
            planned_supply,
            scale * spread * priced.comfort_heat * priced.efficiency_slope,
        )
        problem.squares(
            planned_supply,
            given.curve_intercept - priced.comfort_supply,
            scale
            * priced.curvature_price
            * priced.efficiency_slope
            * model.parameters.water,
        )
        problem.equal(
            sparse.csr_matrix(np.ones(steps)) @ room,
            steps * priced.comfort_room,
        )
        if layout.addon:
            asked_above = (
                layout.addon_heat() - sparse.diags(sends_planned) @ planned_supply
            )
            problem.within(
                asked_above,
                sends_planned * (given.curve_intercept - priced.addon_knee),
                np.inf,
            )
            problem.add_linear(
                layout.addon_heat(), scale * priced.prices * priced.addon_rate
            )

    problem.quadratic(
        layout.at(steps),
        -given.settles_at,
        cost_to_go(ad, 1.0),
    )
    problem.squares(simulated[steps - 1], -given.hand_back, MOVE_WEIGHT)

    lower = np.full(layout.size, -np.inf)
    upper = np.full(layout.size, np.inf)
    lower[:steps] = given.lowest
    upper[:steps] = given.highest
    lower[layout.too_cold_start :] = 0.0
    if layout.addon:
        upper[layout.addon_start :] = ADDON_ROOM

    x = problem.solve(float(steps), lower, upper)
    return (
        x[:steps],
        layout.states_of(x),
        x[layout.idle_start : layout.idle_start + steps],
    )
