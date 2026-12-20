from __future__ import annotations

from typing import Any

from ..contracts import EntityReader
from .addon import running, stages
from .sensors import Sensors


class Instruments:
    def __init__(self, entities: EntityReader) -> None:
        self._entities = entities
        self.sensors = Sensors()

    def value(self, entity_id: str | None) -> float | None:
        return self._entities.value(entity_id)

    def name(self, entity_id: str) -> str:
        reading = self._entities.reading(entity_id)
        return reading.name if reading and reading.name else entity_id

    @property
    def supply(self) -> float | None:
        return self.value(self.sensors.supply)

    @property
    def return_water(self) -> float | None:
        return self.value(self.sensors.return_water)

    @property
    def water(self) -> float | None:
        return self.value(self.sensors.water)

    @property
    def setpoint(self) -> float | None:
        return self.value(self.sensors.setpoint)

    @property
    def tank(self) -> float | None:
        return self.value(self.sensors.tank)

    @property
    def power(self) -> float | None:
        readings = list(self.power_readings.values())
        if not readings or None in readings:
            return None
        return float(sum(reading for reading in readings if reading is not None))

    @property
    def power_readings(self) -> dict[str, float | None]:
        return {
            entity_id: self._entities.watts(entity_id)
            for entity_id in self.sensors.power
        }

    @property
    def power_scales(self) -> dict[str, float]:
        scales = {
            entity_id: self._entities.watt_scale(entity_id)
            for entity_id in self.sensors.power
        }
        return {
            entity_id: scale for entity_id, scale in scales.items() if scale is not None
        }

    @property
    def addon_running(self) -> tuple[float | None, ...]:
        return running(
            reading.state if reading else None
            for reading in map(self._entities.reading, self.sensors.addon)
        )

    @property
    def addon_stages(self) -> float | None:
        return stages(self.addon_running)

    def addon_heaters(self) -> list[dict[str, Any]]:
        heaters = []
        for entity_id in self.sensors.addon:
            reading = self._entities.reading(entity_id)
            heaters.append(
                {
                    "entity_id": entity_id,
                    "name": reading.name if reading else None,
                    "state": reading.state if reading else None,
                }
            )
        return heaters

    @property
    def compressor_reading(self) -> float | None:
        if self.sensors.compressor is None:
            return None
        return self._entities.compressor_reading(self.sensors.compressor)

    def compressor(self) -> dict[str, Any] | None:
        entity_id = self.sensors.compressor
        if entity_id is None:
            return None
        reading = self._entities.reading(entity_id)
        return {
            "entity_id": entity_id,
            "name": reading.name if reading else None,
            "state": reading.state if reading else None,
            "unit": reading.unit if reading else None,
            "reading": self.compressor_reading,
        }
