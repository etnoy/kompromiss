"""Sensor changes update the readings. They plan only without a plan to
follow, and a burst of them is handled once."""

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from tests.helpers import OUTDOOR, MockConfigEntry, end_sensor_cooldown

ROOMS = [f"sensor.room_{number}" for number in range(6)]
TEMPERATURE = {"device_class": "temperature", "unit_of_measurement": "°C"}


async def setup(hass, monkeypatch):
    """Set up with six indoor sensors; return the controller and its plans."""
    hass.states.async_set(OUTDOOR, "-2.0", TEMPERATURE)
    for room in ROOMS:
        hass.states.async_set(room, "20.5", TEMPERATURE)
    entry = MockConfigEntry(
        domain=DOMAIN,
        title="Kompromiss",
        data={
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: OUTDOOR,
            const.INDOOR_TEMPERATURE_SENSOR: ROOMS,
        },
        options={const.PREDICTION_HORIZON: 8},
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    controller = hass.data[DOMAIN][entry.entry_id]

    plans = []
    plan = controller.planning.async_plan

    async def counted():
        plans.append(None)
        return await plan()

    monkeypatch.setattr(controller.planning, "async_plan", counted)
    return entry, controller, plans


async def test_changes_update_the_readings_of_a_followed_plan(hass, monkeypatch):
    _, controller, plans = await setup(hass, monkeypatch)
    next_plan_at = controller.next_plan_at

    for room in ROOMS:
        hass.states.async_set(room, "21.5", TEMPERATURE)
        await hass.async_block_till_done()
    hass.states.async_set(OUTDOOR, "-3.0", TEMPERATURE)
    await end_sensor_cooldown(hass)

    # The plan waits for the timer.
    assert plans == []
    assert controller.next_plan_at == next_plan_at
    assert controller.planning.state.indoor_temperature == 21.5
    assert controller.planning.state.actual_outdoor_temperature == -3.0


async def test_without_a_plan_to_follow_a_burst_of_changes_shares_one_plan(
    hass, monkeypatch
):
    _, controller, plans = await setup(hass, monkeypatch)
    await controller.async_set_enabled(False)
    plans.clear()

    for room in ROOMS:
        hass.states.async_set(room, "21.5", TEMPERATURE)
        await hass.async_block_till_done()

    # The first change plans at once; the rest wait for the cooldown.
    assert len(plans) == 1
    await end_sensor_cooldown(hass)
    assert len(plans) == 2
    assert controller.planning.state.indoor_temperature == 21.5

    # Nothing more is waiting.
    await end_sensor_cooldown(hass)
    assert len(plans) == 2


async def test_without_a_plan_a_change_after_the_cooldown_plans_at_once(
    hass, monkeypatch
):
    _, controller, plans = await setup(hass, monkeypatch)
    await controller.async_set_enabled(False)
    plans.clear()

    hass.states.async_set(OUTDOOR, "-3.0", TEMPERATURE)
    await hass.async_block_till_done()
    await end_sensor_cooldown(hass)
    assert len(plans) == 1

    hass.states.async_set(OUTDOOR, "-4.0", TEMPERATURE)
    await hass.async_block_till_done()
    assert len(plans) == 2
    assert controller.planning.state.actual_outdoor_temperature == -4.0


async def test_attribute_changes_do_nothing(hass, monkeypatch):
    _, controller, plans = await setup(hass, monkeypatch)
    await controller.async_set_enabled(False)
    plans.clear()

    hass.states.async_set(ROOMS[0], "20.5", TEMPERATURE | {"battery": 80})
    hass.states.async_set(OUTDOOR, "-2.0", TEMPERATURE | {"friendly_name": "Out"})
    await hass.async_block_till_done()
    assert plans == []

    # They did not start a cooldown either.
    hass.states.async_set(ROOMS[0], "21.0", TEMPERATURE)
    await hass.async_block_till_done()
    assert len(plans) == 1


async def test_unloading_drops_a_waiting_plan(hass, monkeypatch):
    entry, controller, plans = await setup(hass, monkeypatch)
    await controller.async_set_enabled(False)
    plans.clear()
    hass.states.async_set(ROOMS[0], "21.0", TEMPERATURE)
    hass.states.async_set(ROOMS[1], "21.0", TEMPERATURE)
    await hass.async_block_till_done()
    assert len(plans) == 1

    assert await hass.config_entries.async_unload(entry.entry_id)
    await end_sensor_cooldown(hass)

    assert len(plans) == 1


async def test_handing_the_heat_pump_back_drops_a_waiting_plan(hass, monkeypatch):
    _, controller, plans = await setup(hass, monkeypatch)
    await controller.async_set_enabled(False)
    plans.clear()
    hass.states.async_set(ROOMS[0], "21.0", TEMPERATURE)
    hass.states.async_set(ROOMS[1], "21.0", TEMPERATURE)
    await hass.async_block_till_done()
    assert len(plans) == 1

    # Home Assistant is shutting down.
    await controller.async_release()
    await end_sensor_cooldown(hass)

    assert len(plans) == 1
    assert controller.next_plan_at is None
