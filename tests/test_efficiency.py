"""Electricity per heat follows the supply water."""

import numpy as np
import pytest

from custom_components.kompromiss.regulator.efficiency import electricity_per_heat


def test_heat_at_35_degrees_supply_counts_as_a_kwh():
    assert electricity_per_heat(35.0) == pytest.approx(1.0)


def test_warm_supply_water_takes_more_electricity():
    assert electricity_per_heat(55.0) == pytest.approx(55 / 35)
    assert electricity_per_heat(25.0) < electricity_per_heat(35.0)


def test_supply_outside_the_model_is_held_at_its_edges():
    np.testing.assert_allclose(
        electricity_per_heat(np.array([0.0, 100.0])), [15 / 35, 65 / 35]
    )
