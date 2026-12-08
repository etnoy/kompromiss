"""How much electricity the heat pump needs for the heat it delivers.

A heat pump's coefficient of performance (COP), heat out per electricity in,
falls as the water it heats gets warmer. Manufacturers' figures (EN 14511) for
ground-source heat pumps on 0 °C brine give a COP of about 4.5 to 5 at 35 °C
supply and 2.8 to 3 at 55 °C; air-source heat pumps at mild outdoor
temperatures fall about as much. A kWh of heat stored at 55 °C supply thus
takes about 1.6 times the electricity of one at 35 °C.

Electricity per heat is modeled as proportional to the lift, the supply
temperature above a cold side of 0 °C:

    electricity / heat ∝ supply - 0 °C

which gives 55 / 35 = 1.57 times the electricity at 55 °C as at 35 °C, in line
with those figures. It is the Carnot limit with the supply temperature in its
denominator held fixed, which makes it fall a little faster with the supply
temperature than Carnot, as real heat pumps do.

The plan counts electricity relative to 35 °C supply, so at moderate supply a
kWh of heat costs what it did before, and only its shape, not the scale of
energy_cost_penalty, changes. The heat curve makes the supply temperature
linear in the temperature sent, u, so electricity per heat is linear in u too
and electricity, heat times that, is a convex quadratic: the plan stays a
convex quadratic program.

The model leaves out the source temperature, which moves with the outdoor
temperature for an air-source heat pump. It does not price the electric add-on
heater that takes over above the compressor's warmest supply water either; the
maximum supply temperature keeps the plan out of that range instead.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Final

import numpy as np

# Where electricity per heat would fall to zero: the cold side of the lift.
COLD_SIDE: Final = 0.0
# Supply temperature at which a kWh of heat counts as a kWh, as before.
REFERENCE_SUPPLY: Final = 35.0
# Supply temperatures the model is used for. A heat curve that leaves this
# range is held at its edges, so no setting can make heat free or the cost
# explode.
LOWEST_SUPPLY: Final = 15.0
HIGHEST_SUPPLY: Final = 65.0


@dataclass(frozen=True)
class Efficiency:
    """Electricity per heat relative to 35 °C supply, as a line in u.

    electricity / heat = offset + per_degree * u, with per_degree <= 0: a
    colder u gives warmer supply water and costs more per kWh of heat.
    """

    offset: float
    per_degree: float

    def __call__(self, simulated_outdoor):
        return self.offset + self.per_degree * simulated_outdoor

    def marginal(self, simulated_outdoor, heat, thermal_resistance: float):
        """Electricity for one more W of heat, relative to 35 °C supply.

        More than the electricity per heat: one more W also needs a colder u,
        R degrees per W, which makes all of the heat at warmer supply.
        """
        return self(simulated_outdoor) - heat * self.per_degree * thermal_resistance


def efficiency(
    slope: float, intercept: float, lowest: float, highest: float
) -> Efficiency:
    """Electricity per heat for the heat curve, over the range u may take.

    The heat curve gives supply = intercept + slope * u. The line runs
    through the clamped values at both ends of the range, so it matches the
    model exactly while the curve stays within the supported supply
    temperatures.
    """

    def relative(simulated_outdoor: float) -> float:
        supply = np.clip(
            intercept + slope * simulated_outdoor, LOWEST_SUPPLY, HIGHEST_SUPPLY
        )
        return float((supply - COLD_SIDE) / (REFERENCE_SUPPLY - COLD_SIDE))

    cold = relative(lowest)
    # A colder u never costs less per heat, or the cost would not be convex.
    warm = min(relative(highest), cold)
    if highest <= lowest:
        return Efficiency(cold, 0.0)
    per_degree = (warm - cold) / (highest - lowest)
    return Efficiency(cold - per_degree * lowest, per_degree)
