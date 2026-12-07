"""Linear thermal models of the house.

Each model is a continuous-time state-space system

    dx/dt = A x + B v,    v = [heat from the heat pump (W),
                               real outdoor temperature (°C),
                               unexplained heat (W)]

whose first state is always the indoor temperature. The unexplained heat
covers sun, people, appliances and model error; the estimator learns it.

The models are discretized exactly with the matrix exponential, so a stable
continuous model gives a stable discrete one for any time step. The old
water-loop model stepped forward with forward Euler and oscillated because its
time step was longer than the loop's time constant.
"""

from __future__ import annotations

from dataclasses import dataclass, field

import numpy as np

ROOM = 0
HEAT, OUTDOOR, DISTURBANCE = 0, 1, 2
INPUTS = 3


def expm(matrix: np.ndarray) -> np.ndarray:
    """Matrix exponential by scaling and squaring a Taylor series.

    The models here are a few states with real, negative eigenvalues, so this
    is accurate to machine precision without pulling in SciPy.
    """
    norm = float(np.linalg.norm(matrix, 1))
    squarings = max(0, int(np.ceil(np.log2(norm))) + 1) if norm > 0 else 0
    scaled = matrix / 2.0**squarings
    result = np.eye(matrix.shape[0])
    term = np.eye(matrix.shape[0])
    for order in range(1, 20):
        term = term @ scaled / order
        result = result + term
    for _ in range(squarings):
        result = result @ result
    return result


@dataclass(frozen=True, eq=False)
class ThermalModel:
    """dx/dt = a x + b v with the indoor temperature as state 0."""

    a: np.ndarray
    b: np.ndarray
    _discrete: dict[float, tuple[np.ndarray, np.ndarray]] = field(
        default_factory=dict, repr=False
    )

    @property
    def states(self) -> int:
        return self.a.shape[0]

    def same_as(self, other: ThermalModel | None) -> bool:
        return (
            other is not None
            and other.a.shape == self.a.shape
            and np.array_equal(other.a, self.a)
            and np.array_equal(other.b, self.b)
        )

    def discretize(self, dt: float) -> tuple[np.ndarray, np.ndarray]:
        """Exact zero-order-hold discretization: x+ = ad x + bd v."""
        if dt not in self._discrete:
            n = self.states
            augmented = np.zeros((n + INPUTS, n + INPUTS))
            augmented[:n, :n] = self.a
            augmented[:n, n:] = self.b
            exponential = expm(augmented * dt)
            self._discrete[dt] = (exponential[:n, :n], exponential[:n, n:])
        return self._discrete[dt]

    def steady_state(self, inputs: np.ndarray) -> np.ndarray:
        """Where the states settle if the inputs stay constant."""
        return np.linalg.solve(self.a, -self.b @ inputs)


def house_model(resistance: float, capacitance: float) -> ThermalModel:
    """One thermal mass between the heat pump and the outdoors (1R1C).

    The heat pump's heat reaches the room at once, which suits radiators: their
    water settles within minutes, well inside one planning step.
    """
    return ThermalModel(
        a=np.array([[-1 / (resistance * capacitance)]]),
        b=np.array(
            [[1 / capacitance, 1 / (resistance * capacitance), 1 / capacitance]]
        ),
    )


def floor_heating_model(
    resistance: float,
    capacitance: float,
    floor_resistance: float,
    floor_capacitance: float,
) -> ThermalModel:
    """The heat pump warms a floor slab, and the slab warms the room.

    States are the indoor and the floor slab temperature. A slab takes hours to
    warm through, so the plan has to start heating well ahead.
    """
    room_to_outdoor = 1 / (resistance * capacitance)
    floor_to_room = 1 / (floor_resistance * capacitance)
    room_to_floor = 1 / (floor_resistance * floor_capacitance)
    return ThermalModel(
        a=np.array(
            [
                [-(room_to_outdoor + floor_to_room), floor_to_room],
                [room_to_floor, -room_to_floor],
            ]
        ),
        b=np.array(
            [
                [0.0, room_to_outdoor, 1 / capacitance],
                [1 / floor_capacitance, 0.0, 0.0],
            ]
        ),
    )


def spectral_radius(matrix: np.ndarray) -> float:
    return float(np.max(np.abs(np.linalg.eigvals(matrix))))


def cost_to_go(ad: np.ndarray, weight: float) -> np.ndarray:
    """Matrix P with e' P e = sum over k >= 1 of weight * (indoor part of ad^k e)^2.

    It is what a deviation e from the steady state costs after the horizon if
    the inputs then stay constant, so the deviation decays as ad^k. It comes
    from the discrete Lyapunov equation P = ad' P ad + Q, solved directly; the
    models are small.
    """
    n = ad.shape[0]
    q = np.zeros((n, n))
    q[ROOM, ROOM] = weight
    # vec(ad' P ad) = (ad' kron ad') vec(P) with column-major vec.
    system = np.eye(n * n) - np.kron(ad.T, ad.T)
    p = np.linalg.solve(system, q.flatten(order="F")).reshape((n, n), order="F")
    return p - q
