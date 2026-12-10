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

    share = tank.take_share(START + 1800)

    assert share == pytest.approx(300 / 1800)
    assert tank.take_share(START + 2700) == 0.0


def test_an_unavailable_tank_forgets_its_rise():
    tank = TankMonitor()
    tank.update(START, 45.0)
    tank.update(START + 60, 47.0)
    assert tank.heating(START + 60)

    tank.update(START + 120, None)

    assert not tank.heating(START + 120)
    assert tank.latest is None
