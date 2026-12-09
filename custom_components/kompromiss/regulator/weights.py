"""How far trust and the savings slider let the plan go.

Trust (see learning.py) sets how far u may move from the real outdoor
temperature and how much of the slider's weight on prices counts. The
forecasts' errors set how far above the lowest allowed temperature the plan
keeps the room. mpc.py builds its plans with these.
"""

from __future__ import annotations

import math
from typing import Final

# How far u may move from the real outdoor temperature with no trust, and
# with almost full trust, in °C. Full trust lifts the limit. Trust can stay
# near 0 for weeks, so the start alone must be enough to move heat between
# hours; the comfort band, not the authority, keeps the rooms warm meanwhile.
LOWEST_AUTHORITY: Final = 6.0
HIGHEST_AUTHORITY: Final = 30.0
# How far above the lowest allowed temperature the plan keeps the room, in K:
# before its forecasts have been judged, and at most. The margin also takes
# no more than this share of the distance from the lowest allowed to the
# target, so a bad week cannot squeeze the band shut.
DEFAULT_MARGIN: Final = 0.2
HIGHEST_MARGIN: Final = 0.5
MARGIN_BAND_SHARE: Final = 0.5
# The share of the mean price taken off every price. The priced plan keeps
# the comfort plan's mean room temperature (see mpc.py), so the house needs
# about the same heat whatever the plan does; what is left for the whole bill
# to decide is how much heat the plan leaves stored at its end. Below 1 it
# pays to end colder, which the next plan never does: each plan warms the
# house now to make up for it in its mean. In a simulated house over two
# days of varied prices at slider 50, the daily mean ran 0.12 to 0.15 K above
# the target at 0 and up to 0.07 K above it at 0.5, against 0.04 K below it
# at 1. At 1 only price differences count: when heat is used, not how much.
MEAN_SHARE: Final = 1.0


def cost_weight(savings: float) -> float:
    """K² of mean squared distance from the target per whole comfort bill.

    0 at 0 % (prices do not count), then from 0.3 just above it through 3 at
    50 % to 30 at 100 %, where the plan uses the comfort band freely. The
    plan keeps the comfort plan's mean room temperature (see mpc.py), so the
    weight buys swing around the target, not a colder house, and what that
    saves depends on the house and the prices. In tests/simulated_house.py,
    closed loop with full trust over two days of winter prices with morning
    and evening peaks, a radiator house paid 10 % less than with comfort
    alone at 50 % and 32 % less at 100 %, a floor-heated one 32 and 38 %
    less; each day's mean stayed within 0.06 K of the target, or of where
    comfort alone kept the floor-heated house.
    """
    if savings <= 0:
        return 0.0
    return 0.3 * 10 ** (2 * min(savings, 100.0) / 100)


def price_weight(savings: float, trust: float) -> float:
    """The weight prices get: cost_weight(savings) times trust.

    Linear in trust. cost_weight grows tenfold every 50 % of the slider, so
    half the trust weighs prices as the slider would 15 % nearer comfort: the
    weight grows gently while the authority, geometric in trust, widens fast.
    """
    return cost_weight(savings) * min(max(trust, 0.0), 1.0)


def authority(trust: float) -> float:
    """How far u may move from the real outdoor temperature, in °C."""
    if trust >= 1:
        return math.inf
    trust = max(trust, 0.0)
    return LOWEST_AUTHORITY * (HIGHEST_AUTHORITY / LOWEST_AUTHORITY) ** trust
