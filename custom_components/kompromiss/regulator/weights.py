from __future__ import annotations

import math
from typing import Final

LOWEST_AUTHORITY: Final = 6.0
HIGHEST_AUTHORITY: Final = 30.0
DEFAULT_MARGIN: Final = 0.2
HIGHEST_MARGIN: Final = 0.5
MARGIN_BAND_SHARE: Final = 0.5
MEAN_SHARE: Final = 1.0
HIGHEST_COST_WEIGHT: Final = 30.0
HALF_SLIDER_FACTOR: Final = 4.5


def cost_weight(savings: float) -> float:
    if savings <= 0:
        return 0.0
    return HIGHEST_COST_WEIGHT / HALF_SLIDER_FACTOR ** (
        (100.0 - min(savings, 100.0)) / 50
    )


def price_weight(savings: float, confidence: float) -> float:
    return cost_weight(savings) * min(max(confidence, 0.0), 1.0)


def authority(confidence: float) -> float:
    if confidence >= 1:
        return math.inf
    confidence = max(confidence, 0.0)
    return LOWEST_AUTHORITY * (HIGHEST_AUTHORITY / LOWEST_AUTHORITY) ** confidence
