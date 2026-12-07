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


def _watch(supply_for, minutes=60, sent=SENT, step=60.0):
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    now = 0.0
    while now <= minutes * 60:
        monitor.update(now, supply_for(now), sent, OUTDOOR)
        now += step
    return monitor, now - step


def test_following_the_sent_temperature():
    monitor, now = _watch(lambda _now: heat_curve(SLOPE, INTERCEPT, SENT) + 1.0)

    assert monitor.status(now, configured=True) is SupplyStatus.FOLLOWING
    assert monitor.expected == pytest.approx(heat_curve(SLOPE, INTERCEPT, SENT))


def test_following_the_real_outdoor_temperature_means_not_connected():
    monitor, now = _watch(lambda _now: heat_curve(SLOPE, INTERCEPT, OUTDOOR))

    assert monitor.status(now, configured=True) is SupplyStatus.REAL_OUTDOOR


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
