"""The supply water shows whether the heat pump follows what Kompromiss sends."""

import pytest

from custom_components.kompromiss.supply import (
    SETTLE,
    SupplyMonitor,
    SupplyStatus,
    heat_curve,
)

SLOPE, INTERCEPT = -0.7, 35.0
OUTDOOR = -5.0
SENT = 5.0  # Kompromiss tells the heat pump it is warmer, so it heats less


def _watch(supply_for, minutes=60, sent=SENT, step=60.0, outdoor_for=None):
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    now = 0.0
    while now <= minutes * 60:
        outdoor = OUTDOOR if outdoor_for is None else outdoor_for(now)
        monitor.update(now, supply_for(now), sent, outdoor)
        now += step
    return monitor, now - step


# Where the supply starts when Kompromiss takes over: the heat for the real
# outdoor temperature, 10 °C away from the heat for the temperature sent.
START = heat_curve(SLOPE, INTERCEPT, OUTDOOR)


def test_following_the_sent_temperature():
    monitor, now = _watch(lambda _now: heat_curve(SLOPE, INTERCEPT, SENT) + 1.0)

    assert monitor.status(now, configured=True) is SupplyStatus.FOLLOWING
    assert monitor.expected == pytest.approx(heat_curve(SLOPE, INTERCEPT, SENT))


def test_following_the_real_outdoor_temperature_means_not_connected():
    monitor, now = _watch(lambda _now: heat_curve(SLOPE, INTERCEPT, OUTDOOR))

    assert monitor.status(now, configured=True) is SupplyStatus.REAL_OUTDOOR


def test_slow_water_moving_towards_the_sent_temperature_is_catching_up():
    """The water cools 2 °C an hour, far slower than the sent value changed."""
    monitor, now = _watch(lambda now: START - 2.0 * now / 3600, minutes=75)

    assert monitor.status(now, configured=True) is SupplyStatus.CATCHING_UP


def test_movement_the_real_outdoor_temperature_explains_is_not_catching_up():
    """A heat pump that ignores its input moves with the real outdoor temperature."""

    def outdoor(now):
        return OUTDOOR + 2.0 * now / 3600

    monitor, now = _watch(
        lambda now: heat_curve(SLOPE, INTERCEPT, outdoor(now)),
        minutes=75,
        outdoor_for=outdoor,
    )

    assert monitor.status(now, configured=True) is SupplyStatus.REAL_OUTDOOR


def test_water_that_stops_short_is_no_longer_catching_up():
    """Once the supply stops moving, the gap to the heat curve counts again."""
    stops_at = 45 * 60

    def supply(now):
        return START - 3.5 * min(now, stops_at) / stops_at

    monitor, now = _watch(supply, minutes=120)

    assert monitor.status(now, configured=True) is SupplyStatus.WARMER


@pytest.mark.parametrize(
    ("supply", "status"),
    [(55.0, SupplyStatus.WARMER), (15.0, SupplyStatus.COLDER)],
)
def test_following_neither(supply, status):
    monitor, now = _watch(lambda _now: supply)

    assert monitor.status(now, configured=True) is status


def test_a_short_defrost_dip_does_not_flip_the_verdict():
    following = heat_curve(SLOPE, INTERCEPT, SENT)

    def supply(now):
        return 15.0 if 50 * 60 <= now < 53 * 60 else following

    monitor, now = _watch(supply, minutes=55)

    assert monitor.status(now, configured=True) is SupplyStatus.FOLLOWING


def test_no_verdict_before_the_heat_pump_has_had_time_to_settle():
    monitor, now = _watch(lambda _now: 55.0, minutes=SETTLE / 60 - 5)

    assert monitor.status(now, configured=True) is SupplyStatus.WAITING


def test_without_a_sensor_or_reading():
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    monitor.update(0.0, None, SENT, OUTDOOR)

    assert monitor.status(SETTLE * 2, configured=False) is SupplyStatus.NO_SENSOR
    assert monitor.status(SETTLE * 2, configured=True) is SupplyStatus.WAITING


def test_a_new_command_is_given_time_to_take_effect():
    """Right after a big change the expected supply moves gradually too."""
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    before = heat_curve(SLOPE, INTERCEPT, SENT)
    for minute in range(61):
        monitor.update(minute * 60.0, before, SENT, OUTDOOR)
    # Kompromiss now asks for much more heat, and the heat pump starts rising.
    monitor.update(61 * 60.0, before, -15.0, OUTDOOR)
    monitor.update(62 * 60.0, before + 1.0, -15.0, OUTDOOR)

    assert monitor.status(62 * 60.0, configured=True) is SupplyStatus.FOLLOWING
