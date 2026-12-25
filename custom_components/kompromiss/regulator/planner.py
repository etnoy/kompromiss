from __future__ import annotations

import logging
from collections.abc import Sequence
from dataclasses import dataclass, replace
from functools import reduce
from operator import add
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
    disturbance: float | np.ndarray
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
    efficiency_base: np.ndarray
    efficiency_slope: float
    around_supply: np.ndarray
    around_emitter: np.ndarray
    mean_price: np.ndarray
    heat_price: np.ndarray
    weight: float
    comfort_supply: float
    addon_knee: float | None = None
    addon_rate: float = 0.0

    @property
    def addon(self) -> bool:
        return self.addon_knee is not None and self.addon_rate > 0


@dataclass(frozen=True, eq=False)
class Planned:
    simulated: np.ndarray
    states: np.ndarray
    idle: np.ndarray
    comfort_cost: float


@dataclass(frozen=True, eq=False)
class _Rows:
    __array_ufunc__ = None

    shape: tuple[int, int]
    row: np.ndarray
    column: np.ndarray
    value: np.ndarray

    def __add__(self, other: _Rows) -> _Rows:
        return replace(
            self,
            row=np.concatenate([self.row, other.row]),
            column=np.concatenate([self.column, other.column]),
            value=np.concatenate([self.value, other.value]),
        )

    def __sub__(self, other: _Rows) -> _Rows:
        return self + -1.0 * other

    def __rmul__(self, weight: Any) -> _Rows:
        return replace(self, value=self.value * self._each(weight))

    def __rmatmul__(self, mixing: np.ndarray) -> _Rows:
        mixed = len(mixing)
        return _Rows(
            (mixed, self.shape[1]),
            np.repeat(np.arange(mixed), len(self.row)),
            np.tile(self.column, mixed),
            (mixing[:, self.row] * self.value).ravel(),
        )

    def delayed(self) -> _Rows:
        kept = self.row < self.shape[0] - 1
        return replace(
            self,
            row=self.row[kept] + 1,
            column=self.column[kept],
            value=self.value[kept],
        )

    def only(self, row: int) -> _Rows:
        kept = self.row == row
        return _Rows(
            (1, self.shape[1]),
            np.zeros(int(kept.sum()), dtype=int),
            self.column[kept],
            self.value[kept],
        )

    def total(self) -> _Rows:
        return _Rows(
            (1, self.shape[1]), np.zeros_like(self.row), self.column, self.value
        )

    def gradient(self, weight: Any) -> np.ndarray:
        return np.bincount(
            self.column, self.value * self._each(weight), minlength=self.shape[1]
        )

    def _each(self, weight: Any) -> Any:
        return weight if np.ndim(weight) == 0 else np.asarray(weight)[self.row]


def _stacked(blocks: Sequence[_Rows]) -> sparse.csc_matrix:
    starts = np.cumsum([0] + [block.shape[0] for block in blocks])
    stacked = sparse.csc_matrix(
        (
            np.concatenate([block.value for block in blocks]),
            (
                np.concatenate(
                    [block.row + start for block, start in zip(blocks, starts)]
                ),
                np.concatenate([block.column for block in blocks]),
            ),
        ),
        shape=(int(starts[-1]), blocks[0].shape[1]),
    )
    stacked.eliminate_zeros()
    return stacked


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

    def pick(self, columns: np.ndarray) -> _Rows:
        return _Rows(
            (len(columns), self.size),
            np.arange(len(columns)),
            columns,
            np.ones(len(columns)),
        )

    def simulated(self) -> _Rows:
        return self.pick(np.arange(self.steps))

    def state(self, which: int, first: int) -> _Rows:
        return self.pick(self._state_column(which, np.arange(self.steps) + first))

    def at(self, time: int) -> _Rows:
        return self.pick(self._state_column(np.array([ROOM, EMITTER]), time))

    def too_cold(self) -> _Rows:
        return self.pick(np.arange(self.steps) + self.too_cold_start)

    def too_warm(self) -> _Rows:
        return self.pick(np.arange(self.steps) + self.too_warm_start)

    def idle(self) -> _Rows:
        return self.pick(np.arange(self.steps) + self.idle_start)

    def addon_heat(self) -> _Rows:
        return self.pick(np.arange(self.steps) + self.addon_start)

    def states_of(self, x: np.ndarray) -> np.ndarray:
        trajectory = x[self.steps : self.too_cold_start]
        return trajectory.reshape(self.steps + 1, STATES).T

    def _state_column(self, which: Any, time: Any) -> Any:
        return self.steps + STATES * time + which


@dataclass(frozen=True, eq=False)
class _Cost:
    rows: sparse.csc_matrix
    linear: np.ndarray

    def of(self, x: np.ndarray) -> float:
        residual = self.rows @ x
        return float(residual @ residual + self.linear @ x)


class _Problem:
    def __init__(self, size: int) -> None:
        self.linear = np.zeros(size)
        self._squared: list[_Rows] = []
        self._equal: list[tuple[_Rows, np.ndarray]] = []
        self._ranged: list[tuple[_Rows, np.ndarray, np.ndarray]] = []

    def squares(self, matrix: _Rows, offset: Any, weight: Any) -> None:
        self._squared.append(np.sqrt(weight) * matrix)
        self.add_linear(matrix, 2.0 * np.asarray(weight) * offset)

    def quadratic(self, matrix: _Rows, offset: np.ndarray, weight: np.ndarray) -> None:
        sizes, directions = np.linalg.eigh(weight)
        root = (directions * np.sqrt(np.maximum(sizes, 0.0))).T
        self.squares(root @ matrix, root @ offset, 1.0)

    def add_linear(self, matrix: _Rows, weight: Any) -> None:
        self.linear += matrix.gradient(weight)

    def equal(self, matrix: _Rows, value: Any) -> None:
        self._equal.append((matrix, np.broadcast_to(value, matrix.shape[0])))

    def within(self, matrix: _Rows, lower: Any, upper: Any) -> None:
        rows = matrix.shape[0]
        self._ranged.append(
            (matrix, np.broadcast_to(lower, rows), np.broadcast_to(upper, rows))
        )

    def cost(self) -> _Cost:
        return _Cost(_stacked(self._squared), self.linear.copy())

    def solve(self, scale: float, lower: np.ndarray, upper: np.ndarray) -> np.ndarray:
        rows = _stacked(self._squared)
        solver = piqp.SparseSolver()
        solver.settings.max_iter = MAX_ITERATIONS
        solver.setup(
            sparse.triu(rows.T @ rows, format="csc") * (2.0 / scale),
            self.linear / scale,
            _stacked([m for m, _ in self._equal]),
            np.concatenate([v for _, v in self._equal]),
            _stacked([m for m, _, _ in self._ranged]),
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
) -> Planned:
    steps = given.steps
    ad, bd = model.discretize(settings.time_step / 3600)
    if spectral_radius(ad) >= 1:
        raise RuntimeError("The house model is unstable with these rates")
    layout = _Layout(steps, addon=priced is not None and priced.addon)
    problem = _Problem(layout.size)

    sends_planned = 1.0 - given.sends_real
    simulated = layout.simulated()
    planned_supply = given.curve_slope * simulated
    supply = sends_planned * planned_supply + layout.idle()
    supply_offset = (
        sends_planned * given.curve_intercept + given.sends_real * given.real_supply
    )
    emitter = layout.state(EMITTER, 0)
    room = layout.state(ROOM, 1)

    problem.equal(layout.at(0), given.initial_state)
    for which in range(STATES):
        previous = reduce(
            add, (ad[which, other] * layout.state(other, 0) for other in range(STATES))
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

    move = simulated - simulated.delayed()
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

    problem.quadratic(
        layout.at(steps),
        -given.settles_at,
        cost_to_go(ad, 1.0),
    )
    problem.squares(simulated.only(steps - 1), -given.hand_back, MOVE_WEIGHT)
    comfort = problem.cost()

    if priced is not None:
        water = model.parameters.water
        mean_emitter = 0.5 * (emitter + layout.state(EMITTER, 1))
        scale = steps * priced.weight * sends_planned * settings.time_step / 3600
        spread = priced.prices - priced.mean_price
        problem.add_linear(
            water * (supply - mean_emitter),
            scale * (spread * priced.efficiency_base - priced.heat_price),
        )
        curved = 0.25 * scale * spread * water * priced.efficiency_slope
        dearer, cheaper = np.maximum(curved, 0.0), np.maximum(-curved, 0.0)
        doubled = 2.0 * supply - mean_emitter
        around = 2.0 * priced.around_supply - priced.around_emitter
        problem.squares(doubled, 2.0 * supply_offset, dearer)
        problem.add_linear(mean_emitter, -2.0 * dearer * priced.around_emitter)
        problem.squares(mean_emitter, 0.0, cheaper)
        problem.add_linear(doubled, -2.0 * cheaper * around)
        problem.equal(
            supply.total(), priced.comfort_supply - float(np.sum(supply_offset))
        )
        if layout.addon:
            problem.within(
                layout.addon_heat() - sends_planned * planned_supply,
                sends_planned * (given.curve_intercept - priced.addon_knee),
                np.inf,
            )
            problem.add_linear(
                layout.addon_heat(), scale * priced.prices * priced.addon_rate
            )

    lower = np.full(layout.size, -np.inf)
    upper = np.full(layout.size, np.inf)
    lower[:steps] = given.lowest
    upper[:steps] = given.highest
    lower[layout.too_cold_start :] = 0.0
    if layout.addon:
        upper[layout.addon_start :] = ADDON_ROOM

    x = problem.solve(float(steps), lower, upper)
    return Planned(
        simulated=x[:steps],
        states=layout.states_of(x),
        idle=x[layout.idle_start : layout.idle_start + steps],
        comfort_cost=comfort.of(x),
    )
