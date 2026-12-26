from datetime import timedelta
from importlib.util import find_spec

import pytest
from homeassistant.components.weather import WeatherEntityFeature
from homeassistant.const import ATTR_SUPPORTED_FEATURES, STATE_UNAVAILABLE
from homeassistant.core import ServiceCall, SupportsResponse
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component
from homeassistant.util import dt as dt_util

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.issues import (
    RULES,
    Issue,
    IssueTracker,
    Severity,
    active,
    listed,
)
from custom_components.kompromiss.status import Report, Status, report, summary
from tests.helpers import INDOOR, OUTDOOR, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

DEVICE = "number.ohmigo_temperature_set"
ATTRIBUTES = {"min": -40.0, "max": 40.0, "step": 0.1, "unit_of_measurement": "°C"}
SWITCH = "switch.kompromiss_enabled"
RELAY = "switch.ohmigo_relay"
WEATHER = "weather.home"
HOUR = 3600
DELIVERY = (
    "output_unavailable",
    "output_failed",
    "output_stuck",
    "relay_stuck",
    "reported_differs",
    "not_following",
)


def keys(issues: list[Issue]) -> set[str]:
    return {issue.key for issue in issues}


def test_a_fault_is_shown_once_it_lasts():
    tracker = IssueTracker()
    fault = {"output_unavailable": {"entity": DEVICE}}

    assert tracker.update(fault, 0) == []
    assert tracker.update(fault, 599) == []
    assert tracker.update(fault, 600) == [
        Issue("output_unavailable", Severity.ERROR, {"entity": DEVICE})
    ]


def test_the_panel_lists_each_fault_at_once_with_its_severity():
    found = [
        Report(Status.ERROR, "error_not_following"),
        Report(Status.ERROR, "error_indoor_silent", {"entity": "sensor.bedroom"}),
        Report(Status.WAITING, "waiting_plan"),
    ]

    assert listed(found) == [
        {"key": "not_following", "severity": "error", "values": {}},
        {
            "key": "indoor_sensor_silent",
            "severity": "warning",
            "values": {"entity": "sensor.bedroom"},
        },
    ]


def test_a_fault_that_clears_starts_over():
    tracker = IssueTracker()
    fault = {"plan_failed": {"error": "boom"}}

    tracker.update(fault, 0)
    assert tracker.update({}, 1000) == []
    assert tracker.update(fault, 1001) == []
    assert tracker.update(fault, 1001 + 1799) == []
    assert keys(tracker.update(fault, 1001 + 1800)) == {"plan_failed"}


def test_each_fault_has_its_own_delay():
    tracker = IssueTracker()
    faults = {key: {} for key in RULES}

    assert keys(tracker.update(faults, 0)) == {
        "output_stuck",
        "relay_stuck",
        "reported_differs",
        "not_following",
        "heating_stopped",
        "power_frozen",
        "power_missing",
        "weather_stale",
        "compressor_stuck_off",
        "compressor_stuck_on",
        "sensor_stuck",
        "outdoor_sensor_frozen",
        "indoor_sensor_frozen",
    }
    assert keys(tracker.update(faults, 10 * 60)) == {
        "output_stuck",
        "power_frozen",
        "power_missing",
        "relay_stuck",
        "compressor_stuck_off",
        "compressor_stuck_on",
        "sensor_stuck",
        "reported_differs",
        "not_following",
        "heating_stopped",
        "weather_stale",
        "outdoor_sensor_frozen",
        "indoor_sensor_frozen",
        "output_unavailable",
        "output_failed",
        "sensor_missing",
    }
    assert "prices_failed" not in keys(tracker.update(faults, 30 * 60 - 1))
    assert "prices_failed" in keys(tracker.update(faults, 30 * 60))
    assert "weather_failed" not in keys(tracker.update(faults, 2 * 60 * 60 - 1))
    shown = tracker.update(faults, 2 * 60 * 60)
    assert keys(shown) == set(RULES)
    severities = {issue.key: issue.severity for issue in shown}
    assert severities["prices_failed"] is Severity.WARNING
    assert severities["weather_failed"] is Severity.WARNING
    assert severities["weather_stale"] is Severity.WARNING
    assert severities["plan_failed"] is Severity.ERROR


def test_status_reasons_become_issue_keys():
    found = active(
        [
            Report(Status.ERROR, "error_outdoor_sensor", {"entity": OUTDOOR}),
            Report(Status.ERROR, "error_indoor_sensor", {"entity": INDOOR}),
            Report(Status.ERROR, "error_plan", {"entity": None}, "Solver failed"),
            Report(
                Status.ERROR,
                "error_output_failed",
                {"entity": DEVICE},
                "Service not found",
            ),
            Report(
                Status.ERROR,
                "error_reported_differs",
                {"value": 12.04, "expected": None},
            ),
            Report(
                Status.ERROR,
                "error_output_stuck",
                {"entity": DEVICE, "value": 10.0, "expected": -1.23},
            ),
            Report(Status.ERROR, "error_relay_stuck", {"entity": RELAY}),
            Report(Status.ERROR, "error_not_following"),
            Report(Status.ERROR, "error_weather", {"entity": "weather.home"}, "down"),
            Report(Status.ERROR, "error_weather_stale", {"entity": "weather.home"}),
            Report(Status.ERROR, "error_indoor_frozen", {"entity": "Kitchen"}),
            Report(Status.ERROR, "error_outdoor_frozen", {"entity": "Sunny wall"}),
            Report(Status.WAITING, "waiting_plan"),
            Report(Status.PAUSED, "paused"),
        ]
    )

    assert found == {
        "sensor_missing": {"entity": f"{OUTDOOR}, {INDOOR}"},
        "plan_failed": {"entity": "?", "error": "Solver failed"},
        "output_failed": {"entity": DEVICE, "error": "Service not found"},
        "output_stuck": {"entity": DEVICE, "value": "10.0", "expected": "-1.2"},
        "relay_stuck": {"entity": RELAY},
        "reported_differs": {"value": "12.0", "expected": "?"},
        "not_following": {},
        "weather_failed": {"entity": "weather.home", "error": "down"},
        "weather_stale": {"entity": "weather.home"},
        "indoor_sensor_frozen": {"entity": "Kitchen"},
        "outdoor_sensor_frozen": {"entity": "Sunny wall"},
    }


@pytest.fixture
async def device(hass):
    assert await async_setup_component(hass, "number", {})

    async def set_value(call: ServiceCall) -> None:
        hass.states.async_set(call.data["entity_id"], call.data["value"], ATTRIBUTES)

    hass.services.async_register("number", "set_value", set_value)
    hass.states.async_set(DEVICE, "10.0", ATTRIBUTES)


async def setup(hass, **options):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    entry = mock_entry(**({const.PREDICTION_HORIZON: 8} | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


def issue(hass, entry, key):
    return ir.async_get(hass).async_get_issue(DOMAIN, f"{key}_{entry.entry_id}")


async def wait(hass, freezer, minutes):
    freezer.tick(timedelta(minutes=minutes))
    async_fire_time_changed(hass)
    await hass.async_block_till_done()


async def test_an_unavailable_device_is_reported_after_ten_minutes(
    hass, device, freezer
):
    entry = await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})

    hass.states.async_set(DEVICE, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    await wait(hass, freezer, 5)
    assert issue(hass, entry, "output_unavailable") is None

    await wait(hass, freezer, 6)
    found = issue(hass, entry, "output_unavailable")
    assert found is not None
    assert found.severity is ir.IssueSeverity.ERROR
    assert found.translation_key == "output_unavailable"
    assert found.translation_placeholders == {"entity": DEVICE}
    assert not found.is_fixable

    hass.states.async_set(DEVICE, "10.0", ATTRIBUTES)
    await hass.async_block_till_done()
    assert issue(hass, entry, "output_unavailable") is None


@pytest.fixture
async def hung(hass):
    assert await async_setup_component(hass, "number", {})
    calls: list[float] = []

    async def set_value(call: ServiceCall) -> None:
        calls.append(float(call.data["value"]))

    hass.services.async_register("number", "set_value", set_value)
    hass.states.async_set(DEVICE, "10.0", ATTRIBUTES)
    return calls


async def test_a_device_that_ignores_the_plan_is_reported(hass, hung, freezer):
    entry = await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})
    sent = hass.data[DOMAIN][entry.entry_id].output.sent
    assert hung
    assert abs(sent - 10.0) > 1

    await wait(hass, freezer, 9)
    assert issue(hass, entry, "output_stuck") is None

    await wait(hass, freezer, 2)
    found = issue(hass, entry, "output_stuck")
    assert found is not None
    assert found.severity is ir.IssueSeverity.ERROR
    assert found.translation_placeholders == {
        "entity": DEVICE,
        "value": "10.0",
        "expected": f"{sent:.1f}",
    }
    assert issue(hass, entry, "output_failed") is None

    hass.states.async_set(DEVICE, str(sent), ATTRIBUTES)
    await hass.async_block_till_done()
    await wait(hass, freezer, 1)
    assert issue(hass, entry, "output_stuck") is None


async def test_a_device_that_follows_the_plan_is_not_reported(hass, device, freezer):
    entry = await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})

    for _ in range(4):
        await wait(hass, freezer, 5)
        assert issue(hass, entry, "output_stuck") is None


@pytest.fixture
async def relay(hass):
    assert await async_setup_component(hass, "switch", {})
    follows = [True]

    async def switch(call: ServiceCall) -> None:
        if follows[0]:
            hass.states.async_set(
                call.data["entity_id"], "on" if call.service == "turn_on" else "off"
            )

    hass.services.async_register("switch", "turn_on", switch)
    hass.services.async_register("switch", "turn_off", switch)
    hass.states.async_set(RELAY, "off")
    return follows


async def test_a_relay_that_stays_off_is_reported(hass, device, relay, freezer):
    relay[0] = False
    entry = await setup(
        hass, **{const.OUTPUT_ENTITY: DEVICE, const.OUTPUT_SWITCH: RELAY}
    )
    controller = hass.data[DOMAIN][entry.entry_id]

    await wait(hass, freezer, 9)
    assert issue(hass, entry, "relay_stuck") is None

    await wait(hass, freezer, 2)
    found = issue(hass, entry, "relay_stuck")
    assert found is not None
    assert found.severity is ir.IssueSeverity.ERROR
    assert found.translation_placeholders == {"entity": RELAY}
    assert issue(hass, entry, "output_failed") is None
    described = report(controller)
    assert described.reason == "error_relay_stuck"
    assert summary(described, "en").startswith(f"{RELAY} stays off")

    hass.states.async_set(RELAY, "on")
    await hass.async_block_till_done()
    assert issue(hass, entry, "relay_stuck") is None


async def test_a_relay_that_follows_is_not_reported(hass, device, relay, freezer):
    entry = await setup(
        hass, **{const.OUTPUT_ENTITY: DEVICE, const.OUTPUT_SWITCH: RELAY}
    )

    for _ in range(4):
        await wait(hass, freezer, 5)
        assert issue(hass, entry, "relay_stuck") is None


async def test_a_paused_relay_that_stays_off_is_not_reported(
    hass, device, relay, freezer
):
    entry = await setup(
        hass, **{const.OUTPUT_ENTITY: DEVICE, const.OUTPUT_SWITCH: RELAY}
    )
    await hass.data[DOMAIN][entry.entry_id].async_set_enabled(False)
    assert hass.states.get(RELAY).state == "off"

    for _ in range(4):
        await wait(hass, freezer, 5)
        assert issue(hass, entry, "relay_stuck") is None


async def test_pausing_deletes_delivery_issues(hass, device, freezer):
    entry = await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})
    hass.states.async_set(DEVICE, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    await wait(hass, freezer, 11)
    assert issue(hass, entry, "output_unavailable") is not None

    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": SWITCH}, blocking=True
    )
    await hass.async_block_till_done()
    for key in DELIVERY:
        assert issue(hass, entry, key) is None

    await wait(hass, freezer, 11)
    for key in DELIVERY:
        assert issue(hass, entry, key) is None


async def test_planning_only_has_no_delivery_issues(hass, freezer):
    entry = await setup(hass)

    await wait(hass, freezer, 11)
    await wait(hass, freezer, 11)
    assert not [
        found for found in ir.async_get(hass).issues.values() if found.domain == DOMAIN
    ]
    for key in DELIVERY:
        assert issue(hass, entry, key) is None


async def test_a_missing_sensor_is_reported_once(hass, freezer):
    hass.states.async_set(INDOOR, "20.5")
    entry = mock_entry(**{const.PREDICTION_HORIZON: 8})
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    await wait(hass, freezer, 11)
    found = issue(hass, entry, "sensor_missing")
    assert found is not None
    assert found.translation_placeholders == {"entity": OUTDOOR}

    await wait(hass, freezer, 31)
    assert [
        issue_id for domain, issue_id in ir.async_get(hass).issues if domain == DOMAIN
    ] == [f"sensor_missing_{entry.entry_id}"]


async def test_a_silent_indoor_sensor_is_reported_after_half_an_hour(hass, freezer):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    hass.states.async_set("sensor.bedroom", STATE_UNAVAILABLE)
    entry = mock_entry(**{const.PREDICTION_HORIZON: 8})
    entry.add_to_hass(hass)
    hass.config_entries.async_update_entry(
        entry,
        data=entry.data | {const.INDOOR_TEMPERATURE_SENSOR: [INDOOR, "sensor.bedroom"]},
    )
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)

    await wait(hass, freezer, 29)
    assert issue(hass, entry, "indoor_sensor_silent") is None

    await wait(hass, freezer, 2)
    found = issue(hass, entry, "indoor_sensor_silent")
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": "bedroom"}
    assert issue(hass, entry, "sensor_missing") is None

    hass.states.async_set("sensor.bedroom", "21.0")
    await wait(hass, freezer, 2)
    assert issue(hass, entry, "indoor_sensor_silent") is None


async def test_failing_prices_are_reported_after_half_an_hour(hass, freezer):
    entry = await setup(hass, **{const.ELECTRICITY_PRICE_ENABLED: True})

    await wait(hass, freezer, 29)
    assert issue(hass, entry, "prices_failed") is None

    await wait(hass, freezer, 2)
    found = issue(hass, entry, "prices_failed")
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"error": "No price source is chosen."}


class Provider:
    def __init__(self, every: int) -> None:
        self.every = every
        self.failing = False
        self.frozen: list[dict] | None = None

    def forecast(self) -> list[dict]:
        if self.failing:
            raise ValueError("service down")
        if self.frozen is not None:
            return self.frozen
        now = int(dt_util.utcnow().timestamp())
        run = now - now % (self.every * HOUR)
        return [
            {
                "datetime": dt_util.utc_from_timestamp(hour).isoformat(),
                "temperature": (hour - run) / HOUR / 10 + run / HOUR % 7,
            }
            for hour in range(run, run + 48 * HOUR, HOUR)
            if hour + HOUR > now
        ]


def weather_service(hass, every: int) -> Provider:
    provider = Provider(every)

    async def get_forecasts(call: ServiceCall) -> dict:
        return {call.data["entity_id"]: {"forecast": provider.forecast()}}

    hass.services.async_register(
        "weather",
        "get_forecasts",
        get_forecasts,
        supports_response=SupportsResponse.ONLY,
    )
    hass.states.async_set(
        WEATHER,
        "cloudy",
        {ATTR_SUPPORTED_FEATURES: WeatherEntityFeature.FORECAST_HOURLY},
    )
    return provider


async def test_a_forecast_that_stops_updating_is_reported_after_a_day(hass, freezer):
    provider = weather_service(hass, every=1)
    provider.frozen = provider.forecast()
    entry = await setup(hass, **{const.WEATHER_ENTITY: WEATHER})

    for _ in range(47):
        await wait(hass, freezer, 30)
    assert issue(hass, entry, "weather_stale") is None

    await wait(hass, freezer, 30)
    found = issue(hass, entry, "weather_stale")
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {"entity": WEATHER}
    assert issue(hass, entry, "weather_failed") is None

    provider.frozen = None
    await wait(hass, freezer, 30)
    assert issue(hass, entry, "weather_stale") is None


async def test_a_forecast_from_a_slow_service_is_not_reported(hass, freezer):
    weather_service(hass, every=6)
    entry = await setup(hass, **{const.WEATHER_ENTITY: WEATHER})

    for _ in range(2 * 36):
        await wait(hass, freezer, 30)
        assert issue(hass, entry, "weather_stale") is None
        assert issue(hass, entry, "weather_failed") is None


async def test_a_forecast_that_cannot_be_fetched_is_reported_after_two_hours(
    hass, freezer
):
    provider = weather_service(hass, every=1)
    provider.failing = True
    entry = await setup(hass, **{const.WEATHER_ENTITY: WEATHER})

    for _ in range(7):
        await wait(hass, freezer, 15)
    assert issue(hass, entry, "weather_failed") is None

    await wait(hass, freezer, 15)
    await wait(hass, freezer, 15)
    found = issue(hass, entry, "weather_failed")
    assert found is not None
    assert found.severity is ir.IssueSeverity.WARNING
    assert found.translation_placeholders == {
        "entity": WEATHER,
        "error": "service down",
    }

    provider.failing = False
    await wait(hass, freezer, 15)
    assert issue(hass, entry, "weather_failed") is None


async def test_unloading_deletes_the_issues(hass, device, freezer):
    entry = await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})
    hass.states.async_set(DEVICE, STATE_UNAVAILABLE)
    await hass.async_block_till_done()
    await wait(hass, freezer, 11)
    assert issue(hass, entry, "output_unavailable") is not None

    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    assert issue(hass, entry, "output_unavailable") is None


async def test_removing_deletes_issues_left_from_before(hass):
    entry = await setup(hass)
    assert await hass.config_entries.async_unload(entry.entry_id)
    await hass.async_block_till_done()
    ir.async_create_issue(
        hass,
        DOMAIN,
        f"plan_failed_{entry.entry_id}",
        is_fixable=False,
        is_persistent=False,
        severity=ir.IssueSeverity.ERROR,
        translation_key="plan_failed",
        translation_placeholders={"error": "boom"},
    )

    assert await hass.config_entries.async_remove(entry.entry_id)
    await hass.async_block_till_done()
    assert issue(hass, entry, "plan_failed") is None
