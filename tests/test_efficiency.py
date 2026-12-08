"""Electricity per heat follows the supply water the heat curve gives."""

import numpy as np
import pytest

from custom_components.kompromiss.regulator.efficiency import efficiency

SLOPE = -0.7
INTERCEPT = 35.0


def test_heat_at_35_degrees_supply_counts_as_before():
    per_heat = efficiency(SLOPE, INTERCEPT, -30.0, 19.0)

    # The curve gives 35 °C supply at u = 0.
    assert per_heat(0.0) == pytest.approx(1.0)


def test_warm_supply_water_takes_more_electricity():
    per_heat = efficiency(SLOPE, INTERCEPT, -30.0, 19.0)
    at_55 = (55.0 - INTERCEPT) / SLOPE

    # About what heat pump datasheets show between 35 and 55 °C supply.
    assert per_heat(at_55) == pytest.approx(55 / 35)
    assert per_heat.per_degree < 0


def test_a_flat_heat_curve_costs_the_same_for_every_u():
    per_heat = efficiency(0.0, INTERCEPT, -30.0, 19.0)

    assert per_heat.per_degree == 0
    assert per_heat(-30.0) == pytest.approx(1.0)


@pytest.mark.parametrize(("slope", "intercept"), [(-3.0, 70.0), (-3.0, 15.0)])
def test_extreme_heat_curves_stay_within_the_supported_supply(slope, intercept):
    per_heat = efficiency(slope, intercept, -30.0, 19.0)
    values = per_heat(np.linspace(-30.0, 19.0, 50))

    assert np.all(values >= 15 / 35 - 1e-9)
    assert np.all(values <= 65 / 35 + 1e-9)


def test_a_heat_curve_that_heats_less_in_the_cold_is_not_rewarded():
    per_heat = efficiency(0.5, INTERCEPT, -30.0, 19.0)

    assert per_heat.per_degree == 0


def test_one_more_watt_costs_more_than_the_average():
    per_heat = efficiency(SLOPE, INTERCEPT, -30.0, 19.0)
    resistance = 0.005
    heat = (21.0 - -5.0) / resistance

    marginal = per_heat.marginal(-5.0, heat, resistance)
    step = 1.0
    colder = -5.0 - step * resistance
    numeric = ((heat + step) * per_heat(colder) - heat * per_heat(-5.0)) / step

    assert marginal > per_heat(-5.0)
    assert marginal == pytest.approx(numeric, rel=1e-4)


def test_an_empty_range_has_one_cost():
    per_heat = efficiency(SLOPE, INTERCEPT, 5.0, 5.0)

    assert per_heat.per_degree == 0
    assert per_heat(5.0) == pytest.approx((INTERCEPT + SLOPE * 5.0) / 35)
