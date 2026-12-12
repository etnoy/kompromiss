import re
from importlib.util import find_spec

import pytest
from homeassistant.const import STATE_OFF, STATE_UNAVAILABLE
from homeassistant.core import CoreState, ServiceCall, State
from homeassistant.setup import async_setup_component

from custom_components.kompromiss import const
from custom_components.kompromiss.api.websocket_api import snapshot
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.status import MESSAGES, Report, Status, summary
from tests.helpers import INDOOR, OUTDOOR, MockConfigEntry, mock_entry

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import mock_restore_cache
else:
    from pytest_homeassistant_custom_component.common import mock_restore_cache

DEVICE = "number.ohmigo_temperature_set"
ATTRIBUTES = {"min": -40.0, "max": 40.0, "step": 0.1, "unit_of_measurement": "°C"}
STATUS = "sensor.kompromiss_status"
SUMMARY = "sensor.kompromiss_summary"
SWITCH = "switch.kompromiss_enabled"
SENT = "sensor.kompromiss_simulated_outdoor_temperature"


@pytest.fixture
async def device(hass):
    calls: list[float] = []
    assert await async_setup_component(hass, "number", {})

    async def set_value(call: ServiceCall) -> None:
        value = float(call.data["value"])
        calls.append(value)
        hass.states.async_set(call.data["entity_id"], str(value), ATTRIBUTES)

    hass.services.async_register("number", "set_value", set_value)
    hass.states.async_set(DEVICE, "10.0", ATTRIBUTES)
    return calls


async def setup(hass, entry=None, indoor="20.5", **options):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, indoor)
    entry = entry or mock_entry(**({const.PREDICTION_HORIZON: 8} | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry, hass.data[DOMAIN][entry.entry_id]


async def test_status_asks_for_sensors_before_setup(hass):
    entry = MockConfigEntry(domain=DOMAIN, title="Kompromiss", data={})
    await setup(hass, entry)

    assert hass.states.get(STATUS).state == Status.SETUP
    assert (
        "Choose an outdoor sensor and at least one indoor sensor"
        in hass.states.get(SUMMARY).state
    )


async def test_without_a_device_kompromiss_only_plans(hass):
    await setup(hass)

    assert hass.states.get(STATUS).state == Status.PLANNING_ONLY
    assert "No device is chosen" in hass.states.get(SUMMARY).state


async def test_a_warm_house_holds_back_heating(hass, device):
    await setup(hass, indoor="23.5", **{const.OUTPUT_ENTITY: DEVICE})

    status = hass.states.get(STATUS)
    assert status.state == Status.ACTIVE
    assert status.attributes["reason"] == "active_less"
    text = hass.states.get(SUMMARY).state
    assert text.startswith("Holding back heating by ")
    assert "It is really -2.0 °C." in text


async def test_the_room_input_is_named_in_the_summary(hass, device):
    await setup(
        hass,
        indoor="23.5",
        **{const.OUTPUT_ENTITY: DEVICE, const.OUTPUT_INPUT: "room"},
    )

    status = hass.states.get(STATUS)
    assert status.attributes["reason"] == "active_room_less"
    assert "room sensor input gets" in hass.states.get(SUMMARY).state


async def test_pausing_hands_the_heat_pump_back(hass, device):
    _, controller = await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})
    assert hass.states.get(SWITCH).state == "on"
    assert hass.states.get(STATUS).state == Status.ACTIVE

    await hass.services.async_call(
        "switch", "turn_off", {"entity_id": SWITCH}, blocking=True
    )
    await hass.async_block_till_done()

    assert hass.states.get(SWITCH).state == STATE_OFF
    assert hass.states.get(STATUS).state == Status.PAUSED
    assert hass.states.get(SUMMARY).state.startswith("Paused.")
    assert device[-1] == -2.0
    assert float(hass.states.get(SENT).state) == -2.0
    assert controller.planning.plan.sent

    await hass.services.async_call(
        "switch", "turn_on", {"entity_id": SWITCH}, blocking=True
    )
    await hass.async_block_till_done()
    assert hass.states.get(STATUS).state == Status.ACTIVE
    planned = controller.planning.plan.sent[0]
    assert device[-1] == pytest.approx(planned, abs=0.05)


async def test_a_paused_switch_is_restored_before_the_first_plan(hass, device):
    mock_restore_cache(hass, [State(SWITCH, STATE_OFF)])
    await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})

    assert hass.states.get(SWITCH).state == STATE_OFF
    assert hass.states.get(STATUS).state == Status.PAUSED
    assert device == [-2.0]


async def test_an_unavailable_device_is_an_error(hass, device):
    await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})

    hass.states.async_set(DEVICE, STATE_UNAVAILABLE)
    await hass.async_block_till_done()

    status = hass.states.get(STATUS)
    assert status.state == Status.ERROR
    assert status.attributes["reason"] == "error_output_unavailable"
    assert hass.states.get(SUMMARY).state == (
        f"{DEVICE} is unavailable, so the heat pump does not get the plan."
    )


@pytest.mark.parametrize("state", [CoreState.starting, CoreState.stopping])
async def test_faults_stay_quiet_while_home_assistant_starts_or_stops(
    hass, device, state
):
    entry, controller = await setup(hass, **{const.OUTPUT_ENTITY: DEVICE})
    hass.set_state(state)

    hass.states.async_set(DEVICE, STATE_UNAVAILABLE)
    await hass.async_block_till_done()

    assert hass.states.get(STATUS).state == Status.WAITING
    assert hass.states.get(SUMMARY).state == (
        "Waiting while Home Assistant starts or stops."
    )
    assert snapshot(entry, controller)["problems"] == []

    hass.set_state(CoreState.running)

    assert [problem["key"] for problem in snapshot(entry, controller)["problems"]] == [
        "output_unavailable"
    ]


async def test_without_prices_the_plan_runs_for_comfort(hass):
    await setup(hass, **{const.ELECTRICITY_PRICE_ENABLED: True})

    status = hass.states.get(STATUS)
    assert status.state == Status.PLANNING_ONLY
    assert status.attributes["note"] == "no_prices"
    assert hass.states.get(SUMMARY).state.endswith(
        "Electricity prices are missing, so the plan aims for comfort alone "
        "until they are back."
    )


async def test_with_price_control_off_there_is_no_price_note(hass):
    await setup(hass)

    assert hass.states.get(STATUS).attributes["note"] is None
    assert "prices" not in hass.states.get(SUMMARY).state


def test_the_summary_says_when_prices_are_missing():
    report = Report(
        Status.ACTIVE,
        "active_same",
        {"actual": -5.7},
        note="no_prices",
    )

    assert summary(report, "en") == (
        "Heating as usual. The heat pump gets the real outdoor temperature, "
        "-5.7 °C. Electricity prices are missing, so the plan aims for comfort "
        "alone until they are back."
    )
    assert summary(report, "sv") == (
        "Värmer som vanligt. Värmepumpen får den verkliga utetemperaturen, "
        "−5,7 °C. Elpriserna saknas, så planen siktar bara på komfort tills de "
        "finns igen."
    )


def test_summary_follows_the_language():
    report = Report(
        Status.ACTIVE, "active_less", {"sent": 19.0, "actual": -5.7, "offset": 24.7}
    )

    assert summary(report, "en") == (
        "Holding back heating by 24.7 degrees. The heat pump is told it is "
        "19.0 °C outside. It is really -5.7 °C."
    )
    assert summary(report, "sv") == (
        "Håller igen värmen med 24,7 grader. Värmepumpen får höra att det är "
        "19,0 °C ute. Egentligen är det −5,7 °C."
    )
    assert summary(report, "de") == summary(report, "en-GB")


def test_every_language_has_the_same_messages():
    english = MESSAGES["en"]
    for messages in MESSAGES.values():
        assert messages.keys() == english.keys()
        for key, text in messages.items():
            assert sorted(_placeholders(text)) == sorted(_placeholders(english[key]))


def _placeholders(text):
    return re.findall(r"\{\w+\}", text)
