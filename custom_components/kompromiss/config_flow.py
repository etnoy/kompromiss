from __future__ import annotations

import logging
from dataclasses import dataclass
from typing import Any, Final

import voluptuous as vol
from homeassistant.config_entries import (
    ConfigEntry,
    ConfigFlow,
    ConfigFlowResult,
    OptionsFlow,
)
from homeassistant.const import CONF_NAME
from homeassistant.core import callback
from homeassistant.helpers import selector

from .const import (
    DEFAULT_ELECTRICITY_PRICE_ENABLED,
    DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
    DEFAULT_LEARNING_GATE,
    DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
    DEFAULT_NAME,
    DEFAULT_OUTDOOR_RAMP_LIMIT,
    DEFAULT_PREDICTION_HORIZON,
    DEFAULT_SAVINGS,
    DEFAULT_TIME_STEP,
    DOMAIN,
    ELECTRICITY_PRICE_ENABLED,
    ELECTRICITY_PRICE_SOURCE,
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


@dataclass(frozen=True)
class _Number:
    key: str
    default: float
    low: float
    high: float
    step: float
    mode: selector.NumberSelectorMode = selector.NumberSelectorMode.BOX


class ConfigFlowHandler(ConfigFlow, domain=DOMAIN):
    VERSION = 1
    MINOR_VERSION = 9

    async def async_step_user(self, user_input: dict[str, Any] | None = None):
        titles = {entry.title for entry in self._async_current_entries()}
        if not titles:
            return self.async_create_entry(title=DEFAULT_NAME, data={})
        errors: dict[str, str] = {}
        if user_input is not None:
            name = str(user_input[CONF_NAME]).strip()
            if not name:
                errors[CONF_NAME] = "name_missing"
            elif name in titles:
                errors[CONF_NAME] = "name_taken"
            else:
                return self.async_create_entry(title=name, data={})
        return self.async_show_form(
            step_id="name",
            data_schema=vol.Schema({vol.Required(CONF_NAME): selector.TextSelector()}),
            errors=errors,
        )

    async def async_step_name(self, user_input: dict[str, Any] | None = None):
        return await self.async_step_user(user_input)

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

    def _number(self, field: _Number) -> tuple[vol.Optional, selector.NumberSelector]:
        options = self.config_entry.options
        return (
            vol.Optional(field.key, default=options.get(field.key, field.default)),
            selector.NumberSelector(
                selector.NumberSelectorConfig(
                    min=field.low, max=field.high, step=field.step, mode=field.mode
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
                self._number(
                    _Number(
                        SAVINGS,
                        DEFAULT_SAVINGS,
                        low=0,
                        high=100,
                        step=5,
                        mode=selector.NumberSelectorMode.SLIDER,
                    )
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
                    _Number(PREDICTION_HORIZON, DEFAULT_PREDICTION_HORIZON, 1, 1000, 1)
                ),
                self._number(_Number(TIME_STEP, DEFAULT_TIME_STEP, 60, 7200, 60)),
                self._number(
                    _Number(
                        OUTDOOR_RAMP_LIMIT, DEFAULT_OUTDOOR_RAMP_LIMIT, 0.1, 50, 0.1
                    )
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
                    _Number(
                        LOWEST_SIMULATED_TEMPERATURE,
                        DEFAULT_LOWEST_SIMULATED_TEMPERATURE,
                        -50,
                        10,
                        1,
                    )
                ),
                self._number(
                    _Number(
                        HIGHEST_SIMULATED_TEMPERATURE,
                        DEFAULT_HIGHEST_SIMULATED_TEMPERATURE,
                        10,
                        50,
                        1,
                    )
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
