"""Suggested thermal settings reach the panel and the diagnostics."""

import json
from datetime import timedelta
from importlib.util import find_spec

import pytest
from homeassistant.helpers.json import JSONEncoder
from homeassistant.util import dt as dt_util

from custom_components.kompromiss import const, suggestions
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.diagnostics import (
    async_get_config_entry_diagnostics,
)
from custom_components.kompromiss.regulator.fit import FitParameters
from custom_components.kompromiss.suggestions import (
    FIRST_FIT_DELAY,
    SettingsSuggestions,
    fit_parameters,
)
from custom_components.kompromiss.websocket_api import snapshot
from tests.helpers import INDOOR, OUTDOOR, mock_entry
from tests.test_fit import POWER, TARGET, house_history

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

OPTIONS = {const.PREDICTION_HORIZON: 8}


class History:
    """Stands in for PlanHistory with rows made up front."""

    def __init__(self, rows):
        self._rows = rows

    def rows(self, _now, _hours):
        return [dict(row) for row in self._rows]


async def setup(hass, **options):
    hass.states.async_set(OUTDOOR, "-2.0", {"unit_of_measurement": "°C"})
    hass.states.async_set(INDOOR, "20.5", {"unit_of_measurement": "°C"})
    entry = mock_entry(**(OPTIONS | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


def test_the_fit_uses_the_entry_settings_with_defaults():
    parameters = fit_parameters(
        {const.THERMAL_RESISTANCE: 0.004, const.FLOOR_HEATING: True}
    )

    assert parameters == FitParameters(
        target_temperature=const.DEFAULT_TARGET_TEMPERATURE,
        heater_thermal_power=const.DEFAULT_HEATER_THERMAL_POWER,
        thermal_resistance=0.004,
        thermal_capacitance=const.DEFAULT_THERMAL_CAPACITANCE,
        floor_heating=True,
        floor_thermal_resistance=const.DEFAULT_FLOOR_THERMAL_RESISTANCE,
        floor_thermal_capacitance=const.DEFAULT_FLOOR_THERMAL_CAPACITANCE,
    )


async def test_a_heavy_house_gets_a_heavier_thermal_mass_suggested(hass):
    house = FitParameters(TARGET, POWER, 0.005, 8e7)
    advisor = SettingsSuggestions(History(house_history(house)))
    advisor.set_options({const.HEATER_THERMAL_POWER: POWER})

    result = await advisor.async_refresh(hass)

    assert advisor.result is result
    assert result["status"] == "ok"
    assert result["worth_changing"]
    assert result["suggested"]["thermal_capacitance"] == pytest.approx(8e7, rel=0.1)
    # The settings accept up to 5e8 J/K, so the suggestion can be entered.
    assert result["outside_settings_range"] == []
    assert result["fitted_at"] > 0


def test_values_the_settings_do_not_accept_are_named():
    assert suggestions._outside_range(  # pylint: disable=protected-access
        {"thermal_capacitance": 8e7, "floor_thermal_capacitance": 2e8}
    ) == ["floor_thermal_capacitance"]
    assert suggestions._outside_range(None) == []  # pylint: disable=protected-access


async def test_a_failed_fit_is_reported_not_raised(hass, monkeypatch):
    def broken(*_args):
        raise ValueError("singular")

    monkeypatch.setattr(suggestions, "fit", broken)
    result = await SettingsSuggestions(History([])).async_refresh(hass)

    assert result["status"] == "failed"
    assert result["reason"] == "singular"


async def test_the_panel_gets_the_fit_after_the_start_delay(hass):
    entry = await setup(hass)
    controller = hass.data[DOMAIN][entry.entry_id]
    assert snapshot(entry, controller)["suggested_settings"] is None

    async_fire_time_changed(
        hass, dt_util.utcnow() + timedelta(seconds=FIRST_FIT_DELAY + 1)
    )
    await hass.async_block_till_done()

    result = snapshot(entry, controller)["suggested_settings"]
    # A fresh history has a quarter or so, far from enough.
    assert result["status"] == "not_enough_data"
    assert result["reason"] == "too_little_data"
    assert await hass.config_entries.async_unload(entry.entry_id)


async def test_diagnostics_fit_with_the_current_settings(hass):
    entry = await setup(hass, **{const.THERMAL_RESISTANCE: 0.004})

    result = json.loads(
        json.dumps(
            await async_get_config_entry_diagnostics(hass, entry), cls=JSONEncoder
        )
    )

    fitted = result["suggested_settings"]
    assert fitted["status"] == "not_enough_data"
    assert fitted["current"] == {
        "thermal_resistance": 0.004,
        "thermal_capacitance": const.DEFAULT_THERMAL_CAPACITANCE,
    }
    assert fitted["required"]["hours"] == 12
    assert "suggested_settings" not in result["panel"]
    assert any("suggested_settings" in hint for hint in result["guide"]["tuning_hints"])
