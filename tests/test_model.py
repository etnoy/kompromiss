"""The house models are exact, stable and settle where physics says."""

import math

import numpy as np
import pytest

from custom_components.kompromiss.regulator.model import (
    cost_to_go,
    expm,
    floor_heating_model,
    house_model,
    spectral_radius,
)

R, C = 0.005, 2.0e7
FLOOR_R, FLOOR_C = 0.0006, 1.5e7


def test_matrix_exponential_matches_known_cases():
    np.testing.assert_allclose(expm(np.array([[-2.0]])), [[math.exp(-2.0)]])
    rotation = expm(np.array([[0.0, -1.0], [1.0, 0.0]]) * math.pi / 2)
    np.testing.assert_allclose(rotation, [[0.0, -1.0], [1.0, 0.0]], atol=1e-12)


def test_one_state_discretization_is_the_exact_solution():
    ad, bd = house_model(R, C).discretize(900.0)
    decay = math.exp(-900.0 / (R * C))

    np.testing.assert_allclose(ad, [[decay]])
    # x+ = decay x + (1 - decay) (outdoor + R (heat + unexplained))
    np.testing.assert_allclose(bd, [[(1 - decay) * R, 1 - decay, (1 - decay) * R]])


@pytest.mark.parametrize("dt", [60.0, 900.0, 3600.0, 86400.0, 1e7])
def test_floor_model_is_stable_for_any_time_step(dt):
    """Forward Euler on the old water loop had an eigenvalue of about -1.85."""
    ad, _ = floor_heating_model(R, C, FLOOR_R, FLOOR_C).discretize(dt)
    eigenvalues = np.linalg.eigvals(ad)

    assert spectral_radius(ad) < 1
    # Real and not negative, so the model never rings from step to step. Over a
    # very long step the fast mode rounds to zero, or to noise either side of it
    # depending on the CPU.
    assert np.all(np.abs(eigenvalues.imag) < 1e-12)
    assert np.all(eigenvalues.real > -1e-12)


@pytest.mark.parametrize(
    "model",
    [house_model(R, C), floor_heating_model(R, C, FLOOR_R, FLOOR_C)],
)
def test_room_settles_at_outdoor_plus_r_times_all_heat(model):
    state = model.steady_state(np.array([4000.0, -5.0, 300.0]))

    assert state[0] == pytest.approx(-5.0 + R * 4300.0)


def test_floor_slab_is_warmer_than_the_room_by_its_heat_flow():
    state = floor_heating_model(R, C, FLOOR_R, FLOOR_C).steady_state(
        np.array([4000.0, -5.0, 0.0])
    )

    assert state[1] - state[0] == pytest.approx(FLOOR_R * 4000.0)


def test_cost_to_go_of_one_state_is_a_geometric_series():
    ad, _ = house_model(R, C).discretize(900.0)
    decay = ad[0, 0]

    np.testing.assert_allclose(
        cost_to_go(ad, 10.0), [[10.0 * decay**2 / (1 - decay**2)]]
    )


def test_cost_to_go_of_floor_model_sums_the_decay():
    ad, _ = floor_heating_model(R, C, FLOOR_R, FLOOR_C).discretize(900.0)
    deviation = np.array([0.5, 2.0])

    total, state = 0.0, deviation
    for _ in range(20000):
        state = ad @ state
        total += 10.0 * state[0] ** 2

    assert deviation @ cost_to_go(ad, 10.0) @ deviation == pytest.approx(total)
