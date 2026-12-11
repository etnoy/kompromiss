from __future__ import annotations

import logging
import time
from collections.abc import Callable
from datetime import datetime
from typing import Any, ClassVar, Final

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from .const import DOMAIN
from .controller import TemperatureController
from .device import ensure_device
from .history import measured_savings
from .models import Plan
from .services.planning import PlanningService
from .status import Report, Status, report, summary

_LOGGER: Final = logging.getLogger(__name__)

_REMOVED_SENSOR_UNIQUE_IDS: Final = (
    "kompromiss_projected_medium_temperature",
    "kompromiss_projected_thermal_power",
)


async def async_setup_entry(
    hass: HomeAssistant, config_entry: ConfigEntry, async_add_entities
):
    device = ensure_device(hass, config_entry)
    controller = hass.data[DOMAIN][config_entry.entry_id]

    registry = er.async_get(hass)
    for unique_id in _REMOVED_SENSOR_UNIQUE_IDS:
        if entity_id := registry.async_get_entity_id("sensor", DOMAIN, unique_id):
            registry.async_remove(entity_id)

    sensors = [
        SimulatedOutdoorTemperatureSensor(config_entry, device.id, controller),
        ActualOutdoorTemperatureSensor(config_entry, device.id, controller),
        IndoorTemperatureSensor(config_entry, device.id, controller),
        ProjectedIndoorTemperatureSensor(config_entry, device.id, controller),
        ProjectedHeatSensor(config_entry, device.id, controller),
        TemperatureOffsetSensor(config_entry, device.id, controller),
        MPCComputationTimeSensor(config_entry, device.id, controller),
        PlanUpdatedSensor(config_entry, device.id, controller),
        NextPlanSensor(config_entry, device.id, controller),
        ModelConfidenceSensor(config_entry, device.id, controller),
        CostVersusAverageSensor(config_entry, device.id, controller),
        StatusSensor(config_entry, device.id, controller),
        SummarySensor(config_entry, device.id, controller),
    ]
    async_add_entities(sensors)


class _BaseKompromissSensor(SensorEntity):
    def __init__(self, config_entry: ConfigEntry, device_id: str):
        self._config_entry = config_entry
        self._device_id = device_id

    @property
    def device_info(self):
        return {"identifiers": {(DOMAIN, self._config_entry.entry_id)}}


class _ControllerBoundSensor(_BaseKompromissSensor):
    _extract_value: Callable[[PlanningService], float | None]

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id)
        self._controller = controller
        self._native_value: float | None = None

    async def async_added_to_hass(self):
        self._controller.async_subscribe_sensor(self._on_update)
        return await super().async_added_to_hass()

    async def async_will_remove_from_hass(self):
        self._controller.async_unsubscribe_sensor(self._on_update)
        return await super().async_will_remove_from_hass()

    def _on_update(self) -> None:
        self._native_value = self._extract_value(self._controller.planning)
        self.schedule_update_ha_state()

    @property
    def native_value(self) -> float | None:
        return self._native_value


def _sensor_attributes(sensors: list[dict[str, Any]]) -> dict[str, object]:
    return {
        "sensors": {sensor["entity_id"]: sensor["value"] for sensor in sensors},
        "outliers": [sensor["entity_id"] for sensor in sensors if sensor["outlier"]],
    }


class SimulatedOutdoorTemperatureSensor(_ControllerBoundSensor):
    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Simulated Outdoor Temperature"
    _attr_unique_id = "kompromiss_simulated_outdoor_temperature"

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = _sent_temperature

    @property
    def translation_key(self) -> str:
        return "simulated_outdoor_temperature"


def _sent_temperature(planning: PlanningService) -> float | None:
    if not planning.enabled:
        return planning.readings.outdoor
    return planning.plan.sent[0] if planning.plan else None


def _offset(planning: PlanningService) -> float | None:
    if not planning.enabled:
        return 0.0 if planning.readings.outdoor is not None else None
    return planning.plan.offset[0] if planning.plan else None


class ActualOutdoorTemperatureSensor(_ControllerBoundSensor):
    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Actual Outdoor Temperature"
    _attr_unique_id = "kompromiss_actual_outdoor_temperature"

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = lambda planning: planning.readings.outdoor

    @property
    def extra_state_attributes(self) -> dict[str, object]:
        return _sensor_attributes(
            self._controller.planning.thermometers.outdoor_sensors()
        )

    @property
    def translation_key(self):
        return "actual_outdoor_temperature"


class IndoorTemperatureSensor(_ControllerBoundSensor):
    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Indoor Temperature"
    _attr_unique_id = "kompromiss_indoor_temperature"

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = lambda planning: planning.readings.indoor

    @property
    def extra_state_attributes(self) -> dict[str, object]:
        return _sensor_attributes(
            self._controller.planning.thermometers.indoor_sensors()
        )

    @property
    def translation_key(self):
        return "indoor_temperature"


class _ProjectedSensor(_ControllerBoundSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_has_entity_name = True
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._data: list[dict[str, Any]] | None = None

    def _series(self, plan: Plan) -> tuple[float, ...]:
        raise NotImplementedError

    def _on_update(self) -> None:
        plan = self._controller.planning.plan
        series = self._series(plan) if plan else ()
        self._native_value = series[0] if series else None
        self._data = plan.periods(series) if plan and series else None
        self.schedule_update_ha_state()

    @property
    def extra_state_attributes(self) -> dict[str, Any] | None:
        return {"data": self._data} if self._data else None


class ProjectedIndoorTemperatureSensor(_ProjectedSensor):
    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_native_unit_of_measurement = "°C"
    _attr_name = "Projected Indoor Temperature"
    _attr_unique_id = "kompromiss_projected_indoor_temperature"
    _attr_translation_key = "projected_indoor_temperature"

    def _series(self, plan: Plan) -> tuple[float, ...]:
        return plan.indoor


class ProjectedHeatSensor(_ProjectedSensor):
    _attr_native_unit_of_measurement = "%"
    _attr_name = "Projected Heat"
    _attr_unique_id = "kompromiss_projected_heat"
    _attr_translation_key = "projected_heat"

    def _series(self, plan: Plan) -> tuple[float, ...]:
        return plan.heat


class TemperatureOffsetSensor(_ControllerBoundSensor):
    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Temperature Offset"
    _attr_unique_id = "kompromiss_temperature_offset"

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = _offset

    @property
    def translation_key(self) -> str:
        return "temperature_offset"


class MPCComputationTimeSensor(_ControllerBoundSensor):
    _attr_device_class = SensorDeviceClass.DURATION
    _attr_native_unit_of_measurement = "ms"
    _attr_has_entity_name = True
    _attr_name = "MPC Computation Time"
    _attr_unique_id = "kompromiss_mpc_computation_time"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = _computation_time

    @property
    def translation_key(self) -> str:
        return "mpc_computation_time"


class _PlanTimeSensor(_BaseKompromissSensor):
    _attr_device_class = SensorDeviceClass.TIMESTAMP
    _attr_has_entity_name = True
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id)
        self._controller = controller

    async def async_added_to_hass(self):
        self._controller.async_subscribe_sensor(self._on_update)
        return await super().async_added_to_hass()

    async def async_will_remove_from_hass(self):
        self._controller.async_unsubscribe_sensor(self._on_update)
        return await super().async_will_remove_from_hass()

    def _on_update(self) -> None:
        self.schedule_update_ha_state()

    def _seconds(self) -> float | None:
        raise NotImplementedError

    @property
    def native_value(self) -> datetime | None:  # type: ignore[override]
        seconds = self._seconds()
        return None if seconds is None else dt_util.utc_from_timestamp(seconds)


class PlanUpdatedSensor(_PlanTimeSensor):
    _attr_name = "Plan Updated"
    _attr_unique_id = "kompromiss_plan_updated"
    _attr_translation_key = "plan_updated"

    def _seconds(self) -> float | None:
        return self._controller.planning.solved_at


class NextPlanSensor(_PlanTimeSensor):
    _attr_name = "Next Plan"
    _attr_unique_id = "kompromiss_next_plan"
    _attr_translation_key = "next_plan"

    def _seconds(self) -> float | None:
        return self._controller.next_plan_at


def _computation_time(planning: PlanningService) -> float | None:
    return None if planning.plan is None else planning.plan.computation_ms


def _confidence(planning: PlanningService) -> float | None:
    return round(100 * planning.regulator.trust.confidence, 1)


class ModelConfidenceSensor(_ControllerBoundSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "%"
    _attr_suggested_display_precision = 0
    _attr_has_entity_name = True
    _attr_name = "Model Confidence"
    _attr_unique_id = "kompromiss_model_confidence"
    _attr_translation_key = "model_confidence"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = _confidence


class CostVersusAverageSensor(_BaseKompromissSensor):
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "%"
    _attr_suggested_display_precision = 1
    _attr_has_entity_name = True
    _attr_name = "Cost Versus Average Price"
    _attr_unique_id = "kompromiss_cost_versus_average"
    _attr_translation_key = "cost_versus_average"

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id)
        self._controller = controller
        self._measured: dict[str, Any] | None = None

    async def async_added_to_hass(self):
        self._controller.async_subscribe_sensor(self._on_update)
        self._measure()
        return await super().async_added_to_hass()

    async def async_will_remove_from_hass(self):
        self._controller.async_unsubscribe_sensor(self._on_update)
        return await super().async_will_remove_from_hass()

    def _measure(self) -> None:
        self._measured = measured_savings(self._controller.metered(time.time()))

    def _on_update(self) -> None:
        self._measure()
        self.schedule_update_ha_state()

    @property
    def native_value(self) -> float | None:
        share = self._measured and self._measured["share"]
        return None if share is None else round(-100 * share, 2) + 0.0

    @property
    def extra_state_attributes(self) -> dict[str, float] | None:
        if not self._measured:
            return None
        return {
            name: round(self._measured[name], 4)
            for name in ("hours", "energy", "cost", "flat_cost", "average_price")
        }


class _ReportSensor(_BaseKompromissSensor):
    _attr_has_entity_name = True

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id)
        self._controller = controller
        self._report: Report = report(controller)

    async def async_added_to_hass(self):
        self._controller.async_subscribe_sensor(self._on_update)
        self._report = report(self._controller)
        return await super().async_added_to_hass()

    async def async_will_remove_from_hass(self):
        self._controller.async_unsubscribe_sensor(self._on_update)
        return await super().async_will_remove_from_hass()

    def _on_update(self) -> None:
        # The controller notifies from the event loop, so write right away.
        # Older releases write a scheduled update later than the change.
        self._report = report(self._controller)
        self.async_write_ha_state()


class StatusSensor(_ReportSensor):
    _attr_device_class = SensorDeviceClass.ENUM
    _attr_options: ClassVar[list[str]] = [str(status) for status in Status]
    _attr_name = "Status"
    _attr_unique_id = "kompromiss_status"
    _attr_translation_key = "status"

    @property
    def native_value(self) -> str:
        return str(self._report.status)

    @property
    def extra_state_attributes(self) -> dict[str, str | None]:
        return {
            "reason": self._report.reason,
            "detail": self._report.detail,
            "note": self._report.note,
        }


class SummarySensor(_ReportSensor):
    _attr_name = "Summary"
    _attr_unique_id = "kompromiss_summary"
    _attr_translation_key = "summary"

    @property
    def native_value(self) -> str:
        return summary(self._report, self.hass.config.language if self.hass else None)
