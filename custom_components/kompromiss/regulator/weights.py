from __future__ import annotations

import math
from typing import Final

LOWEST_AUTHORITY: Final = 6.0
HIGHEST_AUTHORITY: Final = 30.0
DEFAULT_MARGIN: Final = 0.2
HIGHEST_MARGIN: Final = 0.5
MARGIN_BAND_SHARE: Final = 0.5
MEAN_SHARE: Final = 1.0


def cost_weight(savings: float) -> float:
    if savings <= 0:
        return 0.0
    return 0.3 * 10 ** (2 * min(savings, 100.0) / 100)


def price_weight(savings: float, trust: float) -> float:
    return cost_weight(savings) * min(max(trust, 0.0), 1.0)


def authority(trust: float) -> float:
    if trust >= 1:
        return math.inf
    trust = max(trust, 0.0)
    return LOWEST_AUTHORITY * (HIGHEST_AUTHORITY / LOWEST_AUTHORITY) ** trust
