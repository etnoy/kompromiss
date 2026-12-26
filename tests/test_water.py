import pytest

from custom_components.kompromiss.regulator.hot_water import HotWater
from custom_components.kompromiss.services.sensors import Sensors
from custom_components.kompromiss.services.supply import (
    SupplyReading,
    SupplyStatus,
    heat_curve,
)
from custom_components.kompromiss.services.water import WaterMonitor

SLOPE, INTERCEPT = -0.7, 35.0
OUTDOOR = -5.0
SENT = 5.0
AIMED = heat_curve(SLOPE, INTERCEPT, SENT)
MINUTE = 60.0
PLAN = 15
RUN = 20
RISE = 0.5
SUPPLY_AND_TANK = Sensors(supply="sensor.supply", tank="sensor.tank")
SUPPLY_ALONE = Sensors(supply="sensor.supply")


def _monitor(sensors):
    monitor = WaterMonitor()
    monitor.rewire(Sensors(), sensors, (SLOPE, INTERCEPT))
    return monitor


def _follow(monitor, minutes, supply_for, tank_for):
    deliveries = []
    for minute in range(minutes + 1):
        now = minute * MINUTE
        reading = SupplyReading(supply_for(minute), SENT, OUTDOOR)
        monitor.observe(now, reading, tank_for(minute))
        if minute % PLAN == 0:
            deliveries.append(monitor.take(now))
    return deliveries[1:]


def _hot_seconds(deliveries):
    return sum(delivery.hot_water * delivery.covered for delivery in deliveries)


def _one_run(start):
    def tank(minute):
        if minute < start:
            return 45.0 - minute / 16
        low = 45.0 - start / 16
        return low + RISE * min(minute - start, RUN)

    return tank


def _runs_every(minutes):
    cooling = RUN * RISE / (minutes - RUN)

    def tank(minute):
        since = minute % minutes
        if since <= RUN:
            return 45.0 + RISE * since
        return 45.0 + RISE * RUN - cooling * (since - RUN)

    return tank


def test_a_new_setpoint_sensor_starts_its_own_average():
    first = Sensors(supply="sensor.supply", setpoint="sensor.first")
    second = Sensors(supply="sensor.supply", setpoint="sensor.second")
    monitor = _monitor(first)
    for minute in range(PLAN + 1):
        if minute == 8:
            monitor.rewire(first, second, (SLOPE, INTERCEPT))
        setpoint = 60.0 if minute < 8 else AIMED
        reading = SupplyReading(AIMED, SENT, OUTDOOR, setpoint=setpoint)
        monitor.observe(minute * MINUTE, reading, None)

    assert monitor.take(PLAN * MINUTE).setpoint == pytest.approx(AIMED)


@pytest.mark.parametrize(
    ("supply", "status", "passed_on"),
    [
        (AIMED, SupplyStatus.FOLLOWING, AIMED),
        (AIMED - 10.0, SupplyStatus.COLDER, None),
    ],
)
def test_a_setpoint_the_water_does_not_reach_is_left_out(supply, status, passed_on):
    monitor = _monitor(Sensors(supply="sensor.supply", setpoint="sensor.setpoint"))
    for minute in range(61):
        reading = SupplyReading(supply, SENT, OUTDOOR, setpoint=AIMED)
        monitor.observe(minute * MINUTE, reading, None)

    delivery = monitor.take(60 * MINUTE)

    assert monitor.status is status
    assert delivery.supply == pytest.approx(supply)
    assert delivery.setpoint == (
        None if passed_on is None else pytest.approx(passed_on)
    )


def test_the_wait_after_a_tank_run_is_not_hot_water():
    monitor = _monitor(SUPPLY_AND_TANK)

    deliveries = _follow(monitor, 90, lambda _minute: AIMED, _one_run(start=20))

    assert [delivery.hot_water for delivery in deliveries] == pytest.approx(
        [0.0, 10 / 15, 10 / 15, 0.0, 0.0, 0.0]
    )
    assert [delivery.covered for delivery in deliveries] == [PLAN * MINUTE] * 6
    assert _hot_seconds(deliveries) == pytest.approx(RUN * MINUTE)


def test_the_supply_is_not_trusted_while_the_tank_waits():
    monitor = _monitor(SUPPLY_AND_TANK)

    deliveries = _follow(monitor, 90, lambda _minute: AIMED, _one_run(start=20))

    assert [delivery.trusted for delivery in deliveries] == [
        True,
        False,
        False,
        False,
        True,
        True,
    ]


@pytest.mark.parametrize("sensors", [SUPPLY_AND_TANK, SUPPLY_ALONE])
def test_hot_water_seen_on_the_supply_counts_with_and_without_a_tank(sensors):
    monitor = _monitor(sensors)

    def supply(minute):
        return AIMED + 15.0 if 20 <= minute < 25 else AIMED

    deliveries = _follow(monitor, 45, supply, lambda minute: 50.0 - minute / 16)

    assert [delivery.hot_water for delivery in deliveries] == pytest.approx(
        [0.0, 5 / 15, 0.0]
    )
    assert [delivery.trusted for delivery in deliveries] == [True, False, True]


def test_the_larger_of_the_supply_and_the_tank_is_the_hot_water():
    monitor = _monitor(SUPPLY_AND_TANK)

    def supply(minute):
        return AIMED + 15.0 if 15 <= minute < 45 else AIMED

    deliveries = _follow(monitor, 60, supply, _one_run(start=20))

    assert [delivery.hot_water for delivery in deliveries] == pytest.approx(
        [0.0, 1.0, 1.0, 0.0]
    )


def test_without_a_tank_sensor_the_tank_is_not_asked():
    monitor = _monitor(SUPPLY_ALONE)

    deliveries = _follow(monitor, 90, lambda _minute: AIMED, _one_run(start=20))

    assert _hot_seconds(deliveries) == 0.0
    assert all(delivery.trusted for delivery in deliveries)


def test_a_tank_alone_gives_the_share_and_the_time_it_covers():
    monitor = _monitor(Sensors(tank="sensor.tank"))
    deliveries = []
    for minute in range(91):
        monitor.observe(minute * MINUTE, SupplyReading(None), _one_run(20)(minute))
        if minute % PLAN == 0:
            deliveries.append(monitor.take(minute * MINUTE))

    assert deliveries[0].hot_water is None
    assert deliveries[0].covered == 0.0
    assert _hot_seconds(deliveries[1:]) == pytest.approx(RUN * MINUTE)


def test_a_tank_held_hot_is_hot_water_for_as_long_as_it_is_held():
    monitor = _monitor(SUPPLY_AND_TANK)
    usual = _runs_every(180)
    days = 3 * 180

    def tank(minute):
        if minute < days:
            return usual(minute)
        held = minute - days
        if held <= 36:
            return 45.0 + RISE * held
        return 63.0 + (0.1 if held % 10 < 5 else 0.0)

    deliveries = _follow(monitor, days + 120, lambda _minute: AIMED, tank)

    assert [delivery.hot_water for delivery in deliveries[-5:]] == pytest.approx(
        [1.0] * 5
    )


def test_the_learned_share_settles_at_the_share_the_tank_really_took():
    monitor = _monitor(SUPPLY_AND_TANK)
    every = 180
    learned = HotWater()

    deliveries = _follow(
        monitor, 10 * 24 * 60, lambda _minute: AIMED, _runs_every(every)
    )
    for delivery in deliveries:
        learned.learn(PLAN / 60, delivery.hot_water)

    assert learned.share == pytest.approx(RUN / every, abs=0.01)
    assert learned.run_hours == pytest.approx(RUN / 60, abs=0.01)
