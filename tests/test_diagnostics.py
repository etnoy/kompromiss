"""The diagnostics file someone helping the user tunes Kompromiss from."""

import json
import time

import pytest
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.json import JSONEncoder

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.diagnostics import (
    GUIDE,
    async_get_config_entry_diagnostics,
)
from custom_components.kompromiss.settings import SETTINGS
from tests.helpers import INDOOR, OUTDOOR, mock_entry

# A short horizon keeps the optimizer quick.
OPTIONS = {const.PREDICTION_HORIZON: 8}


async def setup(hass, **options):
    hass.states.async_set(OUTDOOR, "-2.0", {"unit_of_measurement": "°C"})
    hass.states.async_set(INDOOR, "20.5", {"unit_of_measurement": "°C"})
    entry = mock_entry(**(OPTIONS | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


async def diagnostics(hass, entry):
    result = await async_get_config_entry_diagnostics(hass, entry)
    # Home Assistant writes the file with its own encoder.
    return json.loads(json.dumps(result, cls=JSONEncoder))


def test_the_guide_describes_every_setting():
    assert set(GUIDE["settings"]) == {setting.key for setting in SETTINGS}


async def test_a_loaded_entry_has_its_plan_history_and_settings(hass):
    entry = await setup(hass, **{const.THERMAL_RESISTANCE: 0.004})
    result = await diagnostics(hass, entry)

    assert result["loaded"] is True
    assert result["guide"] == json.loads(json.dumps(GUIDE))
    assert result["versions"]["kompromiss"]
    assert result["entry"]["options"][const.THERMAL_RESISTANCE] == 0.004

    settings = {setting["key"]: setting for setting in result["settings"]}
    assert settings[const.THERMAL_RESISTANCE] == {
        "key": const.THERMAL_RESISTANCE,
        "group": "building",
        "value": 0.004,
        "default": const.DEFAULT_THERMAL_RESISTANCE,
        "changed": True,
        "unit": "K/W",
        "minimum": 0.001,
        "maximum": 0.1,
    }
    assert settings[const.TARGET_TEMPERATURE]["changed"] is False
    # The horizon is set, but to a value other than the default.
    assert settings[const.PREDICTION_HORIZON]["changed"] is True

    derived = result["derived"]
    assert derived["heat_loss_w_per_k"] == pytest.approx(250)
    assert derived["time_constant_hours"] == pytest.approx(
        0.004 * const.DEFAULT_THERMAL_CAPACITANCE / 3600
    )
    assert derived["plan_length_hours"] == pytest.approx(2)
    assert derived["floor_time_constant_hours"] is None
    # The heat pump's own curve at -2 °C: (21 - -2) / 0.004.
    assert derived["heat_at_real_outdoor_w"] == pytest.approx(5750)
    assert derived["unexplained_heat_degrees"] == pytest.approx(0)
    # The default curve reaches 55 °C at -28.6 °C, but full power at -19 °C.
    assert derived["coldest_for_supply"] == pytest.approx((55 - 35) / -0.7)
    assert derived["usable_simulated_range"] == pytest.approx([-19, 19])

    assert result["status"]["status"] == "planning_only"
    assert result["status"]["summary"]
    assert result["problems"] == []

    panel = result["panel"]
    assert len(panel["plan"]) == 8
    assert panel["now"]["indoor"] == 20.5
    assert panel["now"]["outdoor"] == -2.0
    assert "settings" not in panel
    assert "definitions" not in panel
    assert panel["solved_at_iso"]

    assert result["learned_heat"]["disturbance"] == 0
    # Without a setpoint sensor there is nothing to fit.
    assert result["heat_curve_fit"]["count"] == 0
    assert result["heat_curve_fit"]["slope"] is None
    assert {"rows", "accuracy", "accuracy_24h", "leads", "learning"} <= set(
        result["history"]
    )
    last = result["history"]["rows"][-1]
    assert last["indoor"] == 20.5
    assert last["setpoint"] is None
    # Why the model learned or not, per quarter hour.
    assert last["supply_status"] == ["no_sensor"]
    assert last["reported_status"] == ["no_sensor"]
    assert last["reported"] is None
    assert last["floor"] is None
    assert last["learned"] is None
    # No hour has closed yet.
    assert result["history"]["learning"] == []

    used = result["entities"]["used"]
    assert used["outdoor"][OUTDOOR]["state"] == "-2.0"
    assert used["indoor"][INDOOR]["attributes"] == {"unit_of_measurement": "°C"}
    assert used["output"] == {}
    assert "sensor.kompromiss_status" in result["entities"]["kompromiss"]


async def test_the_supply_limit_narrows_the_usable_range(hass):
    entry = await setup(
        hass,
        **{
            const.HEAT_CURVE_SLOPE: -1.0,
            const.HEAT_CURVE_INTERCEPT: 40.0,
            const.MAXIMUM_SUPPLY_TEMPERATURE: 50.0,
        },
    )
    derived = (await diagnostics(hass, entry))["derived"]

    assert derived["coldest_for_supply"] == pytest.approx(-10)
    assert derived["usable_simulated_range"] == pytest.approx([-10, 19])


async def test_long_attribute_lists_are_shortened(hass):
    hass.states.async_set(
        "sensor.prices",
        "1.2",
        {
            "unit_of_measurement": "SEK/kWh",
            "raw_today": [{"price": 1.0}] * 96,
            "short": [1, 2, 3],
        },
    )
    entry = await setup(
        hass,
        **{
            const.ELECTRICITY_PRICE_ENABLED: True,
            const.ELECTRICITY_PRICE_SOURCE: "sensor.prices",
        },
    )
    result = await diagnostics(hass, entry)

    attributes = result["entities"]["used"]["price"]["sensor.prices"]["attributes"]
    assert attributes["raw_today"] == "<list of 96 items>"
    assert attributes["short"] == [1, 2, 3]


async def test_repairs_issues_of_this_entry_are_listed(hass):
    entry = await setup(hass)
    ir.async_create_issue(
        hass,
        DOMAIN,
        f"plan_failed_{entry.entry_id}",
        is_fixable=False,
        severity=ir.IssueSeverity.ERROR,
        translation_key="plan_failed",
        translation_placeholders={"error": "boom"},
    )
    ir.async_create_issue(
        hass,
        DOMAIN,
        "plan_failed_another_entry",
        is_fixable=False,
        severity=ir.IssueSeverity.ERROR,
        translation_key="plan_failed",
    )
    result = await diagnostics(hass, entry)

    assert [issue["issue_id"] for issue in result["repairs"]] == [
        f"plan_failed_{entry.entry_id}"
    ]
    assert result["repairs"][0]["severity"] == "error"
    assert result["repairs"][0]["placeholders"] == {"error": "boom"}


async def test_an_entry_that_is_not_loaded_still_has_its_settings(hass):
    entry = mock_entry(**OPTIONS)
    entry.add_to_hass(hass)
    result = await diagnostics(hass, entry)

    assert result["loaded"] is False
    assert "panel" not in result
    assert "history" not in result
    assert len(result["settings"]) == len(SETTINGS)
    assert result["entities"]["used"]["outdoor"] == {OUTDOOR: None}
    assert "unexplained_heat_degrees" not in result["derived"]


async def test_the_learning_trail_is_exported(hass):
    entry = await setup(hass)
    controller = hass.data[DOMAIN][entry.entry_id]
    now = time.time()
    controller.history.record_learning(
        now - 3600, now, learned=False, residual=0.5, unexplained_heat=0.0
    )

    result = await diagnostics(hass, entry)

    (hour,) = result["history"]["learning"]
    assert hour["learned"] is False
    assert hour["residual"] == 0.5
    assert hour["supply_status"] == ["no_sensor"]
    assert result["history"]["rows"][-1]["residual"] == 0.5
    assert result["history"]["rows"][-1]["unexplained_heat"] == 0.0
    assert result["history"]["rows"][-2]["learned"] is False
