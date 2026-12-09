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
# The share of the mean price taken off every price. At 1 only price
# differences would count: the plan would heat as much as comfort allows in
# every cheap hour, needed or not. At 0 the whole bill counts, and saving
# comes as much from a colder house as from cheaper hours. Halfway, most of
# the saving comes from moving heat to cheap hours.
MEAN_SHARE: Final = 0.5


def cost_weight(savings: float) -> float:
    """K² of mean squared distance from the target per whole comfort bill.

    0 at 0 % (prices do not count), then from 0.3 just above it through 3 at
    50 % (saving a tenth of the bill is worth about 0.5 K off the target for
    the whole plan) to 30 at 100 %, where the plan uses the comfort band
    freely. On a typical day of Nordic prices the plans save about 1, 8 and
    30 % of the bill at the three.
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
