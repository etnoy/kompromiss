import threading

import pytest
from homeassistant.const import EntityCategory
from homeassistant.helpers import entity_registry as er
from homeassistant.util import dt as dt_util

from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.regulator import mpc
from tests.helpers import INDOOR, OUTDOOR, mock_entry, next_plan

COST = "sensor.kompromiss_cost_versus_average_price"
CONFIDENCE = "sensor.kompromiss_model_confidence"


async def setup(hass):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    entry = mock_entry()
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()
    return entry


async def test_what_people_watch_are_sensors_and_the_planner_internals_diagnostics(
    hass,
):
    entry = await setup(hass)

    categories = {
        entity.unique_id.removeprefix(f"{entry.entry_id}_"): entity.entity_category
        for entity in er.async_entries_for_config_entry(
            er.async_get(hass), entry.entry_id
        )
        if entity.domain == "sensor"
    }

    assert categories == {
        "kompromiss_status": None,
        "kompromiss_summary": None,
        "kompromiss_indoor_temperature": None,
        "kompromiss_actual_outdoor_temperature": None,
        "kompromiss_simulated_outdoor_temperature": None,
        "kompromiss_temperature_offset": None,
        "kompromiss_cost_versus_average": None,
        "kompromiss_projected_indoor_temperature": EntityCategory.DIAGNOSTIC,
        "kompromiss_projected_heat": EntityCategory.DIAGNOSTIC,
        "kompromiss_mpc_computation_time": EntityCategory.DIAGNOSTIC,
        "kompromiss_plan_updated": EntityCategory.DIAGNOSTIC,
        "kompromiss_next_plan": EntityCategory.DIAGNOSTIC,
        "kompromiss_model_confidence": EntityCategory.DIAGNOSTIC,
    }


async def test_plan_times_are_timestamps_of_the_last_and_next_plan(hass, monkeypatch):
    release = threading.Event()
    solve = mpc.solve

    def held(*args):
        release.wait(timeout=30)
        return solve(*args)

    monkeypatch.setattr(mpc, "solve", held)
    entry = await setup(hass)
    controller = hass.data[DOMAIN][entry.entry_id]
    registry = er.async_get(hass)

    def state(unique_id):
        entity_id = registry.async_get_entity_id(
            "sensor", DOMAIN, f"{entry.entry_id}_{unique_id}"
        )
        return hass.states.get(entity_id)

    assert state("kompromiss_plan_updated").state == "unknown"

    release.set()
    await next_plan(hass)

    updated = state("kompromiss_plan_updated")
    upcoming = state("kompromiss_next_plan")
    assert updated.attributes["device_class"] == "timestamp"
    assert dt_util.parse_datetime(updated.state).timestamp() == pytest.approx(
        controller.planning.solved_at, abs=1
    )
    assert dt_util.parse_datetime(upcoming.state).timestamp() == pytest.approx(
        controller.next_plan_at, abs=1
    )


async def test_the_renamed_thermal_power_sensor_is_removed(hass):
    registry = er.async_get(hass)
    entry = mock_entry()
    entry.add_to_hass(hass)
    registry.async_get_or_create(
        "sensor",
        DOMAIN,
        "kompromiss_projected_thermal_power",
        config_entry=entry,
    )
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "20.5")
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done()

    assert (
        registry.async_get_entity_id(
            "sensor", DOMAIN, "kompromiss_projected_thermal_power"
        )
        is None
    )


async def test_cost_is_unknown_until_heating_is_metered(hass):
    await setup(hass)

    assert hass.states.get(COST).state == "unknown"


@pytest.mark.parametrize(
    ("quarters", "percent"),
    [
        ([(0, 2.0, 0.0), (900, 0.5, 1.0)], -60.0),
        ([(0, 2.0, 1.0), (900, 0.5, 0.0)], 60.0),
        ([(0, 1.0, 1.0), (900, 1.0, 1.0)], 0.0),
    ],
)
async def test_cost_is_negative_when_heating_cost_less_than_at_the_average_price(
    hass, quarters, percent
):
    entry = await setup(hass)
    controller = hass.data[DOMAIN][entry.entry_id]
    controller.history.metering = lambda now, **_: (quarters, [])

    await next_plan(hass)

    state = hass.states.get(COST)
    assert float(state.state) == pytest.approx(percent)
    assert state.attributes["unit_of_measurement"] == "%"
    assert state.attributes["hours"] == 0.5


async def test_model_confidence_is_the_plans_confidence_in_percent(hass):
    entry = await setup(hass)
    controller = hass.data[DOMAIN][entry.entry_id]

    await next_plan(hass)

    state = hass.states.get(CONFIDENCE)
    expected = 100 * controller.planning.regulator.trust.confidence
    assert float(state.state) == pytest.approx(expected, abs=0.05)
    assert state.attributes["unit_of_measurement"] == "%"
