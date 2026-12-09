from __future__ import annotations

import numpy as np

ROOM = 0


def expm(matrix: np.ndarray) -> np.ndarray:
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
    n = ad.shape[0]
    q = np.zeros((n, n))
    q[ROOM, ROOM] = weight
    system = np.eye(n * n) - np.kron(ad.T, ad.T)
    p = np.linalg.solve(system, q.flatten(order="F")).reshape((n, n), order="F")
    return p - q
