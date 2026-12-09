from __future__ import annotations

from abc import ABC, abstractmethod


class Regulator(ABC):
    MINIMUM_SIMULATED_TEMPERATURE: float = -40.0
    MAXIMUM_SIMULATED_TEMPERATURE: float = 19.0

    @abstractmethod
    async def async_regulate(self) -> float:
        pass
