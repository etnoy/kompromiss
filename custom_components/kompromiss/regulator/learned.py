from __future__ import annotations

import logging
import math
from dataclasses import replace
from datetime import UTC, tzinfo
from typing import Any, Final

import numpy as np

from ..models import PlanInputs
from .compressor import Compressor
from .daily import DailyPattern
from .efficiency import Electricity
from .hot_water import HotWater
from .house import HEATING, HouseModel, HouseParameters, prior
from .identify import ADDON_HIGHEST_GAIN, SupplyCurve, better_than_prior
from .kalman import Heating, HouseFilter
from .settings import MPCSettings

_LOGGER: Final = logging.getLogger(__name__)

CURVE_CORRECTION_HOURS: Final = 3.0
CURVE_CORRECTION_LIMIT: Final = 15.0
CURVE_CORRECTION_MARGIN: Final = 2.0
FILTER_RESTART: Final = 3 * 3600
SAVED_VERSION: Final = 3


def _entity_ids(saved: object) -> tuple[str, ...] | None:
    return None if saved is None else tuple(map(str, saved))


def _addon_gain(value: object) -> float:
    return min(max(float(value or 0.0), 0.0), ADDON_HIGHEST_GAIN)


class LearnedHouse:
    def __init__(self) -> None:
        self.water_sensor: str | None = None
        self.power_sensors: tuple[str, ...] | None = None
        self.addon_heaters: tuple[str, ...] | None = None
        self.compressor = Compressor()
        self.zone: tzinfo = UTC
        self.clear()

    def clear(self) -> None:
        self.heating: str | None = None
        self.fitted: HouseParameters | None = None
        self.fit: dict[str, Any] | None = None
        self.fitted_curve: SupplyCurve | None = None
        self.curve_correction = 0.0
        self.electricity = Electricity()
        self.addon_gain = 0.0
        self.compressor.forget()
        self.hot_water = HotWater()
        self.daily = DailyPattern()
        self.filter = HouseFilter()
        self.filtered_at: float | None = None
        self.held_outdoor: float | None = None

    @property
    def parameters(self) -> HouseParameters:
        return self.fitted if self.fitted is not None else prior(self.heating)

    def model(self) -> HouseModel:
        return HouseModel(self.parameters)

    def forecast_model(self) -> HouseModel:
        expected = self.hot_water.expected(self.parameters)
        return HouseModel(
            replace(expected, water=expected.water * self.compressor.planned)
        )

    def daily_ahead(self, now: float, step: float, count: int) -> np.ndarray | None:
        if not self.daily.used:
            return None
        return self.daily.over(now, step, count, self.zone)

    def _use_daily(self, found: dict[str, Any] | None) -> None:
        pattern = DailyPattern.from_saved((found or {}).get("coefficients"))
        if pattern != self.daily and self.filtered_at is not None:
            self.filter.shift_disturbance(
                self.daily.at(self.filtered_at, self.zone)
                - pattern.at(self.filtered_at, self.zone)
            )
        self.daily = pattern

    def base_curve(self, settings: MPCSettings) -> SupplyCurve:
        return self.fitted_curve or settings.curve

    def curve(self, settings: MPCSettings) -> SupplyCurve:
        base = self.base_curve(settings)
        return replace(base, intercept=base.intercept + self.curve_correction)

    def use_water_sensor(self, entity_id: str | None) -> None:
        if self.water_sensor is not None and entity_id != self.water_sensor:
            self.fitted_curve = None
            self.curve_correction = 0.0
        self.water_sensor = entity_id

    def forget_setpoint_curve(self) -> None:
        if self.fitted_curve is not None and self.fitted_curve.source == "setpoint":
            self.fitted_curve = None
            self.curve_correction = 0.0

    def use_power_sensors(self, entity_ids: tuple[str, ...]) -> None:
        replaced = self.power_sensors is not None and entity_ids != self.power_sensors
        if replaced or not entity_ids:
            self.electricity = Electricity()
        self.power_sensors = tuple(entity_ids)

    def use_addon_heaters(self, entity_ids: tuple[str, ...]) -> None:
        replaced = self.addon_heaters is not None and entity_ids != self.addon_heaters
        if replaced or not entity_ids:
            self.addon_gain = 0.0
        if replaced:
            self.electricity = self.electricity.without_addon()
        self.addon_heaters = tuple(entity_ids)

    def apply_fit(self, result: dict[str, Any]) -> bool:
        curve = result.get("supply_curve")
        if curve and curve.get("source") != "settings":
            fitted_curve = SupplyCurve.from_dict(curve)
            if fitted_curve != self.fitted_curve:
                self.fitted_curve = fitted_curve
                self.curve_correction = 0.0
        self.fit = {key: value for key, value in result.items() if key != "prior"}
        before = self.parameters
        if result.get("heating") in HEATING:
            self.heating = result["heating"]
        chose_prior = result.get("chosen") == "prior"
        accepted = False
        if chose_prior or not better_than_prior(result):
            self.fitted = None
            self.addon_gain = self._fitted_addon_gain(result) if chose_prior else 0.0
            self.compressor.apply(result.get("compressor"), chose_prior)
            self._use_daily(result.get("daily") if chose_prior else None)
        elif result.get("confidence") != "low":
            accepted = True
            self.fitted = HouseParameters.from_dict(result["parameters"])
            self.addon_gain = self._fitted_addon_gain(result)
            self.compressor.apply(result.get("compressor"), True)
            self._use_daily(result.get("daily"))
        changed = self.parameters != before
        if changed:
            self.filter.loosen()
        if accepted:
            self.filter.adopt(result.get("emitter"), result.get("disturbance"))
        return changed

    def _fitted_addon_gain(self, result: dict[str, Any]) -> float:
        addon = result.get("addon") or {}
        if not self.addon_heaters or not addon.get("used"):
            return 0.0
        return _addon_gain(addon.get("gain"))

    def observe(self, now: float, inputs: PlanInputs, settings: MPCSettings) -> None:
        delivery = inputs.delivery
        model = self.model()
        supply = (
            delivery.setpoint
            if delivery.setpoint is not None
            else float(self.curve(settings)(inputs.told_since))
        )
        gap = None if self.filtered_at is None else now - self.filtered_at
        if not self.filter.started or gap is None or not 0 <= gap <= FILTER_RESTART:
            self.filter.start(model, inputs.indoor, supply, inputs.outdoor)
            self.filter.shift_disturbance(-self.daily.at(now, self.zone))
        else:
            hours = gap / 3600
            stopped = delivery.compressor is not None and delivery.compressor <= 0
            delivered = delivery.delivered
            if (
                delivered is not None
                and delivery.trusted
                and not delivery.addon
                and not stopped
            ):
                self._correct_curve(hours, delivered, inputs.told_since, settings)
            hot_water = 0.0 if delivery.hot_water is None else delivery.hot_water
            if delivery.hot_water is not None:
                self.hot_water.learn(hours, hot_water)
            self.filter.predict(
                model,
                hours,
                Heating(
                    supply=supply,
                    outdoor=(
                        self.held_outdoor
                        if self.held_outdoor is not None
                        else inputs.outdoor
                    ),
                    trusted=delivery.trusted,
                    hot_water=hot_water,
                    addon=self.addon_gain * (delivery.addon or 0.0),
                    running=self.compressor.factor(
                        self.compressor.share_of(delivery.compressor)
                    ),
                    daily=self.daily.at(now - gap / 2, self.zone),
                ),
            )
            self.filter.update(inputs.indoor)
        self.filtered_at = now
        self.held_outdoor = inputs.outdoor

    def _correct_curve(
        self, hours: float, delivered: float, told: float, settings: MPCSettings
    ) -> None:
        aimed = float(self.curve(settings)(told))
        emitter = self.filter.emitter
        warmest = settings.maximum_supply_temperature
        if emitter is None or max(aimed, delivered) >= warmest - 1:
            return
        if aimed <= delivered < emitter + CURVE_CORRECTION_MARGIN:
            return
        offset = delivered - float(self.base_curve(settings)(told))
        share = 1 - math.exp(-hours / CURVE_CORRECTION_HOURS)
        corrected = self.curve_correction + share * (offset - self.curve_correction)
        self.curve_correction = min(
            max(corrected, -CURVE_CORRECTION_LIMIT), CURVE_CORRECTION_LIMIT
        )

    def describe(self, settings: MPCSettings) -> dict[str, Any]:
        return {
            "fitted": self.fitted is not None,
            "heating": self.heating,
            "parameters": self.parameters.as_dict(),
            "model": self.model().describe(),
            "supply_curve": self.curve(settings).as_dict(),
            "curve_correction": self.curve_correction,
            "electricity": self.electricity.as_dict(),
            "hot_water": self.hot_water.describe(),
            "addon": {"gain": self.addon_gain},
            "compressor": self.compressor.describe(),
            "daily": self.daily.describe(),
            "filter": {
                "room": self.filter.room,
                "emitter": self.filter.emitter,
                "disturbance": self.filter.disturbance,
                "spread": self.filter.spread(),
                "innovation": self.filter.innovation,
            },
            "fit": self.fit,
        }

    def saved(self) -> dict[str, Any]:
        return {
            "version": SAVED_VERSION,
            "heating": self.heating,
            "parameters": None if self.fitted is None else self.fitted.as_dict(),
            "supply_curve": (
                None if self.fitted_curve is None else self.fitted_curve.as_dict()
            ),
            "curve_correction": self.curve_correction,
            "water_sensor": self.water_sensor,
            "electricity": self.electricity.as_dict(),
            "power_sensors": (
                None if self.power_sensors is None else list(self.power_sensors)
            ),
            "addon_heaters": (
                None if self.addon_heaters is None else list(self.addon_heaters)
            ),
            "addon_gain": self.addon_gain,
            "compressor_sensor": self.compressor.sensor,
            "compressor": self.compressor.saved(),
            "hot_water": self.hot_water.saved(),
            "daily": list(self.daily.coefficients),
            "filter": self.filter.saved(),
            "filtered_at": self.filtered_at,
            "fit": self.fit,
        }

    def restore(self, saved: dict[str, Any]) -> None:
        version = saved.get("version")
        if version not in (2, SAVED_VERSION):
            return
        if version == 2:
            saved = _upgraded(saved)
        try:
            self._restore(saved)
        except (KeyError, TypeError, ValueError) as err:
            _LOGGER.warning("Starting to learn the house again: %s", err)
            self.clear()

    def _restore(self, saved: dict[str, Any]) -> None:
        if saved.get("heating") in HEATING:
            self.heating = saved["heating"]
        if saved.get("parameters"):
            self.fitted = HouseParameters.from_dict(saved["parameters"])
        if saved.get("supply_curve"):
            self.fitted_curve = SupplyCurve.from_dict(saved["supply_curve"])
        self.curve_correction = float(saved.get("curve_correction") or 0.0)
        water_sensor = saved.get("water_sensor")
        self.water_sensor = str(water_sensor) if water_sensor else None
        self.electricity = Electricity.from_dict(saved.get("electricity"))
        self.power_sensors = _entity_ids(saved.get("power_sensors"))
        self.addon_heaters = _entity_ids(saved.get("addon_heaters"))
        self.addon_gain = _addon_gain(saved.get("addon_gain"))
        self.compressor.restore(saved.get("compressor_sensor"), saved.get("compressor"))
        self.hot_water.restore(saved.get("hot_water"))
        self.daily = DailyPattern.from_saved(saved.get("daily"))
        if saved.get("filter"):
            self.filter.restore(saved["filter"])
            self.filtered_at = saved.get("filtered_at")
        self.fit = saved.get("fit")


def _upgraded(saved: dict[str, Any]) -> dict[str, Any]:
    floor = bool(saved.get("floor_heating"))
    saved = saved | {"heating": "floor" if floor else "radiators"}
    if bool(saved.get("fitted_for")) != floor:
        saved = saved | {"parameters": None}
    return saved
