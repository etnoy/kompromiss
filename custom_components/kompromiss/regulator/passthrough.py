from __future__ import annotations

from . import Regulator


class PassthroughRegulator(Regulator):
    def __init__(self) -> None:
        self._state: float | None = None
        self._output: float | None = None
        super().__init__()

    async def set_state(self, state: float | None) -> None:
        self._state = state

    async def get_output(self) -> float | None:
        return self._output

    async def async_regulate(self) -> float:
        if self._state is None:
            self._output = None

        self._output = self._state
