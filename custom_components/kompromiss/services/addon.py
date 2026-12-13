from __future__ import annotations

from collections.abc import Iterable, Sequence
from typing import Final

ON: Final = "on"
OFF: Final = "off"


def running(states: Iterable[str | None]) -> tuple[float | None, ...]:
    return tuple(float(state == ON) if state in (ON, OFF) else None for state in states)


def stages(heaters: Sequence[float | None]) -> float | None:
    known = [heater for heater in heaters if heater is not None]
    if not known:
        return None
    return float(sum(known))
