from __future__ import annotations

from collections.abc import Iterable
from typing import Final

ON: Final = "on"
OFF: Final = "off"


def stages(states: Iterable[str | None]) -> float | None:
    known = [state for state in states if state in (ON, OFF)]
    if not known:
        return None
    return float(sum(state == ON for state in known))
