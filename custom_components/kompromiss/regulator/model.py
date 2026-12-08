"""Linear algebra the house model and the plan share.

Models are discretized exactly with the matrix exponential, so a stable
continuous model gives a stable discrete one for any time step.
"""

from __future__ import annotations

import numpy as np

ROOM = 0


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
