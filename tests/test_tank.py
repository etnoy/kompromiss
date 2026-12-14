import pytest

from custom_components.kompromiss.services.tank import TankMonitor

START = 1_800_000_000.0


def test_without_readings_the_tank_is_not_heating():
    tank = TankMonitor()

    assert not tank.heating(START)
    assert tank.take_share(START + 900) is None


def test_a_warming_tank_is_heating_until_it_settles():
    tank = TankMonitor()
    tank.update(START, 45.0)
    tank.update(START + 120, 45.5)
    assert not tank.heating(START + 120)

    tank.update(START + 240, 46.5)

    assert tank.heating(START + 240)
    assert tank.heating(START + 600)
    assert not tank.heating(START + 240 + 601)


def test_a_cooling_tank_is_not_heating():
    tank = TankMonitor()
    for minute in range(10):
        tank.update(START + minute * 60, 50.0 - minute * 0.5)

    assert not tank.heating(START + 600)


def test_a_reading_that_stays_does_not_count_as_a_rise():
    tank = TankMonitor()
    tank.update(START, 45.0)
    tank.update(START + 60, 47.0)
    for minute in range(2, 30):
        tank.update(START + minute * 60, 47.0)

    assert not tank.heating(START + 30 * 60)


def test_the_share_of_time_spent_heating_is_counted_between_plans():
    tank = TankMonitor()
    tank.update(START, 45.0)
    tank.update(START + 60, 46.0)
    tank.update(START + 300, 50.0)
    tank.update(START + 900, 50.0)

    taken = tank.take_share(START + 1800)

    assert taken.share == pytest.approx(300 / 1800)
    assert taken.covered == pytest.approx(1800.0)
    assert tank.take_share(START + 2700) == (0.0, 900.0)


def test_an_unavailable_tank_forgets_its_rise():
    tank = TankMonitor()
    tank.update(START, 45.0)
    tank.update(START + 60, 47.0)
    assert tank.heating(START + 60)

    tank.update(START + 120, None)

    assert not tank.heating(START + 120)
    assert tank.latest is None


def _charge(tank, start, low, high):
    minutes = int((high - low) / 0.5)
    for minute in range(minutes + 1):
        tank.update(start + minute * 60, low + minute * 0.5)
    return start + minutes * 60


def _cool(tank, start, high, low):
    minutes = int((high - low) / 0.05)
    for minute in range(1, minutes + 1):
        tank.update(start + minute * 60, high - minute * 0.05)
    return start + minutes * 60 + 3600


def _usual_runs(tank, start, count=3):
    for _ in range(count):
        start = _cool(tank, _charge(tank, start, 50.0, 56.0), 56.0, 50.0)
    return start


def test_the_tank_learns_how_hot_its_usual_runs_get():
    tank = TankMonitor()
    assert tank.usual_top is None

    _usual_runs(tank, START)

    assert tank.usual_top == pytest.approx(56.0)


def test_a_tank_held_well_above_its_usual_top_is_heating():
    tank = TankMonitor()
    now = _charge(tank, _usual_runs(tank, START), 56.0, 65.0)
    tank.take_share(now)
    for minute in range(60):
        tank.update(now + minute * 60, 65.0 + (0.1 if minute % 10 < 5 else 0.0))

    assert tank.heating(now + 3600)
    assert tank.take_share(now + 3600) == pytest.approx((1.0, 3600.0))


def test_a_hot_tank_that_only_cools_is_not_heating():
    tank = TankMonitor()
    now = _charge(tank, _usual_runs(tank, START), 56.0, 65.0)
    tank.take_share(now + 1800)
    for minute in range(1, 121):
        tank.update(now + 1800 + minute * 60, 65.0 - minute * 0.02)

    assert not tank.heating(now + 1800 + 120 * 60)
    assert tank.take_share(now + 1800 + 120 * 60).share == 0.0


def test_a_hot_tank_is_not_held_before_its_usual_top_is_known():
    tank = TankMonitor()
    now = _charge(tank, START, 56.0, 65.0) + 900
    tank.take_share(now)
    for minute in range(60):
        tank.update(now + minute * 60, 65.0 + (0.1 if minute % 10 < 5 else 0.0))

    assert not tank.heating(now + 3600)
    assert tank.take_share(now + 3600).share == 0.0
