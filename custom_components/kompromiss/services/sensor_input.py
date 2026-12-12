from __future__ import annotations

from collections.abc import Mapping
from dataclasses import dataclass
from enum import StrEnum
from typing import Any

from ..const import (
    DEFAULT_ROOM_INPUT_RATIO,
    DEFAULT_ROOM_ZERO_POINT,
    OUTPUT_INPUT,
    ROOM_INPUT_RATIO,
    ROOM_ZERO_POINT,
)


class SensorInput(StrEnum):
    OUTDOOR = "outdoor"
    ROOM = "room"


@dataclass(frozen=True)
class InputMapping:
    sensor: SensorInput = SensorInput.OUTDOOR
    room_zero: float = DEFAULT_ROOM_ZERO_POINT
    room_ratio: float = DEFAULT_ROOM_INPUT_RATIO

    @property
    def room(self) -> bool:
        return self.sensor is SensorInput.ROOM

    def to_device(self, simulated: float, outdoor: float | None) -> float:
        if not self.room:
            return simulated
        if outdoor is None:
            return self.room_zero
        return self.room_zero + (simulated - outdoor) / self.room_ratio

    def from_device(self, value: float, outdoor: float | None) -> float | None:
        if not self.room:
            return value
        if outdoor is None:
            return None
        return outdoor + (value - self.room_zero) * self.room_ratio


def input_mapping(options: Mapping[str, Any]) -> InputMapping:
    try:
        sensor = SensorInput(options.get(OUTPUT_INPUT, SensorInput.OUTDOOR))
    except ValueError:
        sensor = SensorInput.OUTDOOR
    return InputMapping(
        sensor,
        float(options.get(ROOM_ZERO_POINT, DEFAULT_ROOM_ZERO_POINT)),
        float(options.get(ROOM_INPUT_RATIO, DEFAULT_ROOM_INPUT_RATIO)),
    )
