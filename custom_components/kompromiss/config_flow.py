from __future__ import annotations

import logging
from typing import Any, Final

import voluptuous as vol
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    DEFAULT_ELECTRICITY_PRICE_ENABLED,
    DEFAULT_FLOOR_HEATING,
    DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
    DEFAULT_LEARNING_GATE,
    DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
    DEFAULT_OUTDOOR_RAMP_LIMIT,
    DEFAULT_PREDICTION_HORIZON,
    DEFAULT_SAVINGS,
    DEFAULT_TIME_STEP,
    DOMAIN,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
    FLOOR_HEATING,
    HIGHEST_SIMULATED_TEMPERATURE,
    LEARNING_GATE,
    LOWEST_SIMULATED_TEMPERATURE,
    OUTDOOR_RAMP_LIMIT,
    PREDICTION_HORIZON,
    SAVINGS,
    TIME_STEP,
)
from .repositories import PriceRepository

_LOGGER: Final = logging.getLogger(__name__)


class ConfigFlowHandler(ConfigFlow, domain=DOMAIN):
    VERSION = 1
    MINOR_VERSION = 6

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        return self.async_create_entry(title="Kompromiss", data={})

    @staticmethod
    @callback
    def async_get_options_flow(config_entry: ConfigEntry):
        return KompromissOptionsFlowHandler()

    def is_matching(self, other_flow) -> bool:
        return True


class KompromissOptionsFlowHandler(OptionsFlow):
    def __init__(self) -> None:
        self._conf_app_id: str | None = None

    def _save(self, user_input: dict[str, Any]) -> ConfigFlowResult:
        return self.async_create_entry(data={**self.config_entry.options, **user_input})

    async def async_step_init(
        self, _user_input: dict[str, Any] | None = None
    ) -> ConfigFlowResult:
        return self.async_show_menu(
            step_id="init",
            menu_options=["comfort", "output", "pricing", "advanced"],
        )

    def _number(  # pylint: disable=too-many-arguments
        self, key: str, default: float, low: float, high: float, step: float
    ) -> tuple[vol.Optional, selector.NumberSelector]:
        return (
            vol.Optional(key, default=self.config_entry.options.get(key, default)),
            selector.NumberSelector(
                selector.NumberSelectorConfig(
                    min=low, max=high, step=step, mode=selector.NumberSelectorMode.BOX
                )
            ),
        )

    def _form(self, step_id: str, fields: list[tuple[Any, Any]]) -> ConfigFlowResult:
        schema = vol.Schema(dict(fields))
        return self.async_show_form(
            step_id=step_id,
            data_schema=self.add_suggested_values_to_schema(
                schema, self.config_entry.options
            ),
        )

    async def async_step_comfort(self, user_input: dict[str, Any] | None = None):
        if user_input is not None:
            return self._save(user_input)
        return self._form(
            "comfort",
            [
                (
                    vol.Optional(
                        SAVINGS,
                        default=self.config_entry.options.get(SAVINGS, DEFAULT_SAVINGS),
                    ),
                    selector.NumberSelector(
                        selector.NumberSelectorConfig(
                            min=0,
                            max=100,
                            step=5,
                            mode=selector.NumberSelectorMode.SLIDER,
                        )
                    ),
                ),
                (
                    vol.Optional(
                        FLOOR_HEATING,
                        default=self.config_entry.options.get(
                            FLOOR_HEATING, DEFAULT_FLOOR_HEATING
                        ),
                    ),
                    selector.BooleanSelector(),
                ),
            ],
        )

    async def async_step_advanced(self, user_input: dict[str, Any] | None = None):
        if user_input is not None:
            return self._save(user_input)
        return self._form(
            "advanced",
            [
                self._number(
                    PREDICTION_HORIZON, DEFAULT_PREDICTION_HORIZON, 1, 1000, 1
                ),
                self._number(TIME_STEP, DEFAULT_TIME_STEP, 60, 7200, 60),
                self._number(
                    OUTDOOR_RAMP_LIMIT, DEFAULT_OUTDOOR_RAMP_LIMIT, 0.1, 50, 0.1
                ),
                (
                    vol.Optional(
                        LEARNING_GATE,
                        default=self.config_entry.options.get(
                            LEARNING_GATE, DEFAULT_LEARNING_GATE
                        ),
                    ),
                    selector.BooleanSelector(),
                ),
            ],
        )

    async def async_step_output(self, user_input: dict[str, Any] | None = None):
        if user_input is not None:
            return self._save(user_input)
        return self._form(
            "output",
            [
                self._number(
                    LOWEST_SIMULATED_TEMPERATURE,
                    DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
                    -50,
                    10,
                    1,
                ),
                self._number(
                    HIGHEST_SIMULATED_TEMPERATURE,
                    DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
                    10,
                    50,
                    1,
                ),
            ],
        )

    async def async_step_pricing(self, user_input: dict[str, Any] | None = None):
        if user_input is not None:
            return self._save(user_input)

        schema = vol.Schema(
            {
                vol.Optional(
                    ELECTRICITY_PRICE_ENABLED,
                    default=self.config_entry.options.get(
                        ELECTRICITY_PRICE_ENABLED,
                        DEFAULT_ELECTRICITY_PRICE_ENABLED,
                    ),
                ): selector.BooleanSelector(),
                vol.Optional(ELECTRICITY_PRICE_SOURCE): selector.SelectSelector(
                    selector.SelectSelectorConfig(
                        options=[
                            selector.SelectOptionDict(
                                value=source.id, label=source.name
                            )
                            for source in PriceRepository(self.hass).sources()
                        ],
                        mode=selector.SelectSelectorMode.DROPDOWN,
                    )
                ),
            }
        )

        return self.async_show_form(
            step_id="pricing",
            data_schema=self.add_suggested_values_to_schema(
                schema, self.config_entry.options
            ),
        )
