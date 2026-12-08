"""The supply water shows whether the heat pump follows what Kompromiss sends."""

import pytest

from custom_components.kompromiss.supply import (
    REACH,
    SETTLE,
    TOLERANCE,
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
        if now == 0.0:
            # A plan right at the start: the delivered heat is measured from here.
            monitor.take_delivered()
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


# Kompromiss asks for a lot of heat on a cold night. The heat curve wants 56 °C.
BOOST = -30.0
BOOSTED = heat_curve(SLOPE, INTERCEPT, BOOST)


def _told_for(supply):
    """The outdoor temperature at which the heat curve gives this supply."""
    return (supply - INTERCEPT) / SLOPE


def test_a_heat_pump_at_its_limit_delivers_the_heat_its_supply_shows():
    """Short of the heat curve by more than the tolerance, but still heating."""
    short = BOOSTED - 3.5
    monitor, now = _watch(lambda _now: short, sent=BOOST)

    assert monitor.status(now, configured=True) is SupplyStatus.COLDER
    assert monitor.take_delivered() == pytest.approx(_told_for(short))


def test_the_delivered_heat_is_the_mean_supply_between_plans():
    monitor, _now = _watch(
        lambda now: BOOSTED - (2.0 if now < 1800 else 4.0), sent=BOOST
    )

    # The supply was 2 °C short for half an hour, then 4 °C short.
    assert monitor.take_delivered() == pytest.approx(_told_for(BOOSTED - 3.0), abs=0.1)


def test_following_delivers_the_heat_for_the_temperature_sent():
    monitor, _now = _watch(lambda _now: heat_curve(SLOPE, INTERCEPT, SENT))

    assert monitor.take_delivered() == pytest.approx(SENT)


def test_hot_water_between_plans_gives_no_delivered_heat():
    """Half an hour of hot water drops the supply far below the heat curve."""

    def supply(now):
        return 38.0 if 20 * 60 <= now < 50 * 60 else BOOSTED - 3.0

    monitor, _now = _watch(supply, sent=BOOST)

    assert monitor.take_delivered() is None


def test_supply_that_strays_only_briefly_spoils_the_interval():
    """Measured heat needs the supply within reach the whole time."""

    def supply(now):
        return BOOSTED - REACH - 6.0 if 30 * 60 <= now < 45 * 60 else BOOSTED

    monitor, _now = _watch(supply, sent=BOOST)

    assert monitor.take_delivered() is None


def test_a_heat_curve_that_does_not_match_gives_no_delivered_heat():
    """Sent the real temperature, a heat pump at its limit would follow it.

    A supply steadily off in that case means the heat curve setting is wrong,
    and the heat read through it would be wrong too.
    """
    off = heat_curve(SLOPE, INTERCEPT, OUTDOOR) - TOLERANCE - 1.0

    monitor, now = _watch(lambda _now: off, sent=OUTDOOR)

    assert monitor.status(now, configured=True) is SupplyStatus.COLDER
    assert monitor.take_delivered() is None


def test_supply_beyond_the_real_outdoor_heat_curve_is_not_space_heating():
    """Holding back heat, a heat pump should land between the two curves."""
    beyond = heat_curve(SLOPE, INTERCEPT, OUTDOOR) + TOLERANCE + 1.0
    sent = OUTDOOR + 1.0  # within reach of the curve for what was sent

    monitor, _now = _watch(lambda _now: beyond, sent=sent)

    assert abs(beyond - heat_curve(SLOPE, INTERCEPT, sent)) <= REACH
    assert monitor.take_delivered() is None


def test_each_interval_starts_over():
    stray = {"on": True}

    def supply(_now):
        return 20.0 if stray["on"] else BOOSTED - 3.0

    monitor, now = _watch(supply, sent=BOOST)
    assert monitor.take_delivered() is None

    stray["on"] = False
    for minute in range(61, 121):
        now = minute * 60.0
        monitor.update(now, supply(now), BOOST, OUTDOOR)
    # The smoothed supply needs a while to get back within reach.
    assert monitor.take_delivered() is None

    for minute in range(121, 136):
        now = minute * 60.0
        monitor.update(now, supply(now), BOOST, OUTDOOR)
    assert monitor.take_delivered() == pytest.approx(_told_for(BOOSTED - 3.0))


def test_a_sensor_that_drops_out_spoils_the_interval():
    def supply(now):
        return None if now == 30 * 60 else BOOSTED - 3.0

    monitor, _now = _watch(supply, sent=BOOST)

    assert monitor.take_delivered() is None


def test_without_readings_there_is_no_delivered_heat():
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    for minute in range(61):
        monitor.update(minute * 60.0, None, BOOST, OUTDOOR)

    assert monitor.take_delivered() is None


def test_a_flat_heat_curve_cannot_be_read_back():
    monitor = SupplyMonitor()
    monitor.curve = (0.0, INTERCEPT)
    for minute in range(61):
        monitor.update(minute * 60.0, INTERCEPT, BOOST, OUTDOOR)

    assert monitor.take_delivered() is None
