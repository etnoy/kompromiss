from __future__ import annotations

from typing import Final

import numpy as np

COLD_SIDE: Final = 0.0
REFERENCE_SUPPLY: Final = 35.0
LOWEST_SUPPLY: Final = 15.0
HIGHEST_SUPPLY: Final = 65.0


def electricity_per_heat(supply):
    clipped = np.clip(supply, LOWEST_SUPPLY, HIGHEST_SUPPLY)
    return (clipped - COLD_SIDE) / (REFERENCE_SUPPLY - COLD_SIDE)
