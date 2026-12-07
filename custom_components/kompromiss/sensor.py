"""Sensor entities for the Kompromiss heat price optimizer."""

from __future__ import annotations

import logging
from collections.abc import Callable
from typing import ClassVar, Final

from homeassistant.components.sensor import (
    SensorDeviceClass,
    SensorEntity,
    SensorStateClass,
)
from homeassistant.config_entries import ConfigEntry
from homeassistant.const import EntityCategory
from homeassistant.core import HomeAssistant
from homeassistant.helpers import entity_registry as er

from .const import (
    ACTUAL_OUTDOOR_TEMPERATURE_SENSOR,
    DOMAIN,
)
from .controller import ControllerState, TemperatureController
from .device import ensure_device
from .status import Report, Status, report, summary

_LOGGER: Final = logging.getLogger(__name__)

# Sensors earlier versions created that the model no longer has data for.
_REMOVED_SENSOR_UNIQUE_IDS: Final = ("kompromiss_projected_medium_temperature",)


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
        ActualOutdoorTemperatureSensor(config_entry, device.id),
        IndoorTemperatureSensor(config_entry, device.id, controller),
        ProjectedIndoorTemperatureSensor(config_entry, device.id, controller),
        ProjectedThermalPowerSensor(config_entry, device.id, controller),
        TemperatureOffsetSensor(config_entry, device.id, controller),
        MPCComputationTimeSensor(config_entry, device.id, controller),
        StatusSensor(config_entry, device.id, controller),
        SummarySensor(config_entry, device.id, controller),
    ]
    async_add_entities(sensors)


class _BaseKompromissSensor(SensorEntity):
    """Base sensor with common device info and init fields."""

    def __init__(self, config_entry: ConfigEntry, device_id: str):
        self._config_entry = config_entry
        self._device_id = device_id

    @property
    def device_info(self):
        return {"identifiers": {(DOMAIN, self._config_entry.entry_id)}}


class _ControllerBoundSensor(_BaseKompromissSensor):
    """Sensor that binds to controller updates and extracts a value."""

    _extract_value: Callable[[ControllerState], float | None]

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

    def _on_update(self, state: ControllerState) -> None:
        self._native_value = self._extract_value(state)
        self.schedule_update_ha_state()

    @property
    def native_value(self) -> float | None:
        return self._native_value


class _PassthroughEntitySensor(_BaseKompromissSensor):
    """Sensor that reads a numeric value from another HA entity."""

    _config_key: str

    @property
    def native_value(self) -> float | None:  # type: ignore[override]
        hass = self.hass
        if not hass:
            return None

        entity_id = self._config_entry.data.get(self._config_key)
        if not entity_id:
            return None

        state = hass.states.get(entity_id)
        if state is None:
            return None

        try:
            return float(state.state)
        except (ValueError, TypeError):
            return None


class SimulatedOutdoorTemperatureSensor(_ControllerBoundSensor):
    """Sensor entity for the simulated outdoor temperature, i.e. the temperature that is sent to the heat pump."""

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


def _sent_temperature(state: ControllerState) -> float | None:
    # While paused the heat pump gets the real outdoor temperature.
    if state.paused:
        return state.actual_outdoor_temperature
    plan = state.simulated_outdoor_temperatures
    return plan[0]["temperature"] if plan else None


def _offset(state: ControllerState) -> float | None:
    if state.paused:
        return 0.0 if state.actual_outdoor_temperature is not None else None
    offsets = state.outdoor_temperature_offsets
    return offsets[0]["temperature"] if offsets else None


class ActualOutdoorTemperatureSensor(_PassthroughEntitySensor):
    """Diagnostic sensor entity for the measured outdoor temperature."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Actual Outdoor Temperature"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(self, config_entry: ConfigEntry, device_id: str):
        super().__init__(config_entry, device_id)
        self._attr_unique_id = "kompromiss_actual_outdoor_temperature"
        self._config_key = ACTUAL_OUTDOOR_TEMPERATURE_SENSOR

    @property
    def translation_key(self):
        return "actual_outdoor_temperature"


class IndoorTemperatureSensor(_ControllerBoundSensor):
    """Diagnostic sensor for the indoor temperature the plan uses: the median
    of the indoor sensors."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Indoor Temperature"
    _attr_unique_id = "kompromiss_indoor_temperature"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = lambda state: state.indoor_temperature

    @property
    def extra_state_attributes(self) -> dict[str, object]:
        """Each sensor's reading, and the ones far from the others."""
        sensors = self._controller.indoor_sensors()
        return {
            "sensors": {sensor["entity_id"]: sensor["value"] for sensor in sensors},
            "outliers": [
                sensor["entity_id"] for sensor in sensors if sensor["outlier"]
            ],
        }

    @property
    def translation_key(self):
        return "indoor_temperature"


class ProjectedIndoorTemperatureSensor(_ControllerBoundSensor):
    """Diagnostic sensor for the MPC-projected indoor temperature trajectory."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Projected Indoor Temperature"
    _attr_unique_id = "kompromiss_projected_indoor_temperature"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = lambda s: (
            (s.projected_indoor_temperature[0]["temperature"])[1]
            if s.projected_indoor_temperature
            else None
        )

        self._data: list[dict[str, any]] | None = None

    def _on_update(self, state: ControllerState) -> None:
        """Store full projection and extract next step value."""
        if not state.projected_indoor_temperature:
            self._native_value = None
            self.schedule_update_ha_state()
            return

        self._native_value = state.projected_indoor_temperature[0]["temperature"]

        self._data = state.projected_indoor_temperature

        self.schedule_update_ha_state()

    @property
    def extra_state_attributes(self) -> dict[str, any] | None:
        """Return all projected temperatures as attributes."""
        if not self._data:
            return None

        return {"data": self._data}

    @property
    def translation_key(self) -> str:
        return "projected_indoor_temperature"


class ProjectedThermalPowerSensor(_ControllerBoundSensor):
    """Diagnostic sensor for the MPC-projected thermal power trajectory."""

    _attr_device_class = SensorDeviceClass.POWER
    _attr_state_class = SensorStateClass.MEASUREMENT
    _attr_native_unit_of_measurement = "W"
    _attr_has_entity_name = True
    _attr_name = "Projected Thermal Power"
    _attr_unique_id = "kompromiss_projected_thermal_power"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

    def __init__(
        self,
        config_entry: ConfigEntry,
        device_id: str,
        controller: TemperatureController,
    ):
        super().__init__(config_entry, device_id, controller)
        self._extract_value = lambda s: (
            s.projected_thermal_power[0]["temperature"]
            if s.projected_thermal_power
            else None
        )

        self._data: list[dict[str, any]] | None = None

    def _on_update(self, state: ControllerState) -> None:
        """Store full projection and extract next step value."""
        if not state.projected_thermal_power:
            self._native_value = None
            self.schedule_update_ha_state()
            return

        self._native_value = state.projected_thermal_power[0]["temperature"]

        self._data = state.projected_thermal_power

        self.schedule_update_ha_state()

    @property
    def extra_state_attributes(self) -> dict[str, any] | None:
        """Return all projected thermal power values as attributes."""
        if not self._data:
            return None

        return {"data": self._data}

    @property
    def translation_key(self) -> str:
        return "projected_thermal_power"


class TemperatureOffsetSensor(_ControllerBoundSensor):
    """Diagnostic sensor entity for the temperature offset applied to outdoor temperature."""

    _attr_device_class = SensorDeviceClass.TEMPERATURE
    _attr_native_unit_of_measurement = "°C"
    _attr_has_entity_name = True
    _attr_name = "Temperature Offset"
    _attr_unique_id = "kompromiss_temperature_offset"
    _attr_entity_category = EntityCategory.DIAGNOSTIC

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
    """Diagnostic sensor for MPC optimization computation time."""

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
        self._extract_value = lambda s: s.computation_time

    @property
    def translation_key(self) -> str:
        return "mpc_computation_time"


class _ReportSensor(_BaseKompromissSensor):
    """Sensor that describes what Kompromiss is doing."""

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

    def _on_update(self, _state: ControllerState) -> None:
        # The controller notifies from the event loop, so write right away.
        # Older releases write a scheduled update later than the change.
        self._report = report(self._controller)
        self.async_write_ha_state()


class StatusSensor(_ReportSensor):
    """Whether Kompromiss controls the heat pump, as one word for automations."""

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
        return {"reason": self._report.reason, "detail": self._report.detail}


class SummarySensor(_ReportSensor):
    """What Kompromiss is doing, in a sentence."""

    _attr_name = "Summary"
    _attr_unique_id = "kompromiss_summary"
    _attr_translation_key = "summary"

    @property
    def native_value(self) -> str:
        return summary(self._report, self.hass.config.language if self.hass else None)
