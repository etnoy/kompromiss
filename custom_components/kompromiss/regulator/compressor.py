from __future__ import annotations

from typing import Any

from .identify import heat_factor


def _unit(value: float) -> float:
    return min(max(value, 0.0), 1.0)


class Compressor:
    def __init__(self) -> None:
        self.sensor: str | None = None
        self.forget()

    def forget(self) -> None:
        self.weight = 0.0
        self.scale = 1.0
        self.share: float | None = None

    def use(self, entity_id: str | None) -> None:
        entity_id = entity_id or ""
        if (self.sensor is not None and entity_id != self.sensor) or not entity_id:
            self.forget()
        self.sensor = entity_id

    def apply(self, found: dict[str, Any] | None, used: bool) -> None:
        if not self.sensor:
            self.forget()
            return
        found = found or {}
        weight = _unit(float(found.get("weight") or 0.0))
        self.weight = weight if used and found.get("used") else 0.0
        self.scale = max(float(found.get("scale") or 1.0), 1.0)
        share = found.get("share")
        self.share = None if share is None else _unit(float(share))

    def share_of(self, reading: float | None) -> float | None:
        if reading is None:
            return None
        return _unit(float(reading) / self.scale)

    def factor(self, share: float | None) -> float:
        if share is None:
            return 1.0
        return float(heat_factor(self.weight, share))

    @property
    def planned(self) -> float:
        return self.factor(self.share)

    def describe(self) -> dict[str, Any]:
        return {"weight": self.weight, "share": self.share, "planned": self.planned}

    def saved(self) -> dict[str, Any]:
        return {"weight": self.weight, "scale": self.scale, "share": self.share}

    def restore(self, sensor: object, saved: dict[str, Any] | None) -> None:
        self.sensor = None if sensor is None else str(sensor)
        saved = saved or {}
        self.weight = _unit(float(saved.get("weight") or 0.0))
        self.scale = max(float(saved.get("scale") or 1.0), 1.0)
        share = saved.get("share")
        self.share = None if share is None else _unit(float(share))
