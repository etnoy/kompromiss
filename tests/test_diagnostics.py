import json
from datetime import timedelta
from types import SimpleNamespace
from unittest.mock import patch

import pytest
from homeassistant.helpers import issue_registry as ir
from homeassistant.helpers.json import JSONEncoder

from custom_components.kompromiss import const
from custom_components.kompromiss.api.settings import SETTINGS
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.diagnostics import (
    GUIDE,
    async_get_config_entry_diagnostics,
)
from tests.helpers import INDOOR, OUTDOOR, mock_entry

OPTIONS = {const.PREDICTION_HORIZON: 8}
REPOSITORIES = "custom_components.kompromiss.repositories"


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
    return json.loads(json.dumps(result, cls=JSONEncoder))


def test_the_guide_describes_every_setting():
    assert set(GUIDE["settings"]) == {setting.key for setting in SETTINGS}


async def test_a_loaded_entry_has_its_plan_history_and_settings(hass):
    entry = await setup(hass, **{const.SAVINGS: 70.0})
    result = await diagnostics(hass, entry)

    assert result["loaded"] is True
    assert result["guide"] == json.loads(json.dumps(GUIDE))
    assert result["versions"]["kompromiss"]
    assert result["entry"]["options"][const.SAVINGS] == 70.0

    settings = {setting["key"]: setting for setting in result["settings"]}
    assert settings[const.SAVINGS] == {
        "key": const.SAVINGS,
        "group": "comfort",
        "value": 70.0,
        "default": const.DEFAULT_SAVINGS,
        "changed": True,
        "unit": "%",
        "minimum": 0,
        "maximum": 100,
    }
    assert settings[const.TARGET_TEMPERATURE]["changed"] is False
    assert settings[const.PREDICTION_HORIZON]["changed"] is True

    derived = result["derived"]
    assert derived["plan_length_hours"] == pytest.approx(2)
    assert derived["coldest_for_supply"] == pytest.approx((55 - 35) / -0.7)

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

    learning = result["learning"]
    assert learning["daily"] == {"used": False, "by_hour": [0.0] * 24}
    assert learning["fitted"] is False
    assert learning["model"]["fast_hours"] > 0
    assert learning["authority"] == pytest.approx(6.0)
    assert len(learning["accuracy"]) == 3
    assert result["heat_curve_fit"]["count"] == 0
    assert result["heat_curve_fit"]["slope"] is None
    assert {"rows", "accuracy", "accuracy_24h", "leads", "columns"} <= set(
        result["history"]
    )
    last = result["history"]["rows"][-1]
    assert last["indoor"] == 20.5
    assert last["setpoint"] is None
    assert last["supply_status"] == ["no_sensor"]
    assert last["reported_status"] == ["no_sensor"]
    assert last["reported"] is None
    assert last["emitter"] is not None
    assert result["spend"]["days"] == []
    columns = result["history"]["columns"]
    assert columns["step"] == 900
    assert columns["indoor"][-1] == 20.5
    assert len(columns["indoor"]) == len(columns["told"]) == len(columns["paused"])
    assert result["recorded"]["hours"] == 240
    assert result["recorded"]["entities"] == {}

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
    assert "learning" not in result


async def test_the_recorder_gives_every_change_of_the_sensors_in_use(hass):
    entry = await setup(hass)
    hass.config.components.add("recorder")
    asked = []

    def recorded_states(_hass, start, end, entity_ids, **options):
        asked.append((end - start, entity_ids, options))
        first = start.timestamp()
        return {
            INDOOR: [
                {"s": "20.5", "lu": first - 600.0},
                {"s": "20.7", "lu": first + 60.0},
                {"s": "unavailable", "lu": first + 120.0},
            ]
        }

    with (
        patch(
            f"{REPOSITORIES}.recorded_states.get_significant_states", recorded_states
        ),
        patch(
            f"{REPOSITORIES}.recorder.get_instance",
            return_value=SimpleNamespace(
                async_add_executor_job=hass.async_add_executor_job, keep_days=3
            ),
        ),
    ):
        recorded = (await diagnostics(hass, entry))["recorded"]

    assert asked == [
        (
            timedelta(days=3),
            sorted([INDOOR, OUTDOOR]),
            {
                "significant_changes_only": False,
                "minimal_response": True,
                "no_attributes": True,
                "compressed_state_format": True,
            },
        )
    ]
    assert recorded["hours"] == 72
    assert recorded["entities"] == {
        INDOOR: {"t": [0, 60, 120], "v": [20.5, 20.7, "unavailable"]}
    }


async def test_the_recorded_window_stops_at_the_month_of_history(hass):
    entry = await setup(hass)
    hass.config.components.add("recorder")
    with (
        patch(
            f"{REPOSITORIES}.recorded_states.get_significant_states",
            lambda *_args, **_options: {},
        ),
        patch(
            f"{REPOSITORIES}.recorder.get_instance",
            return_value=SimpleNamespace(
                async_add_executor_job=hass.async_add_executor_job, keep_days=365
            ),
        ),
    ):
        recorded = (await diagnostics(hass, entry))["recorded"]

    assert recorded["hours"] == 30 * 24
