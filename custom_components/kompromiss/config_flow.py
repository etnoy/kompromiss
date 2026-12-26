from __future__ import annotations

from typing import Any

import voluptuous as vol
from homeassistant.config_entries import ConfigFlow
from homeassistant.const import CONF_NAME
from homeassistant.helpers import selector

from .const import DEFAULT_NAME, DOMAIN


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
