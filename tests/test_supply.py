import pytest

from custom_components.kompromiss.services.supply import (
    JUDGE_AFTER,
    PERSIST,
    SETTLE,
    SupplyMonitor,
    SupplyReading,
    SupplyStatus,
    fit_heat_curve,
    heat_curve,
)

SLOPE, INTERCEPT = -0.7, 35.0
OUTDOOR = -5.0
SENT = 5.0


def _watch(  # pylint: disable=too-many-arguments
    supply_for, minutes=60, sent=SENT, step=60.0, outdoor_for=None, setpoint=None
):
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    now = 0.0
    while now <= minutes * 60:
        outdoor = OUTDOOR if outdoor_for is None else outdoor_for(now)
        monitor.update(
            now, SupplyReading(supply_for(now), sent, outdoor, setpoint=setpoint)
        )
        if now == 0.0:
            monitor.take_interval()
        now += step
    return monitor, now - step


START = heat_curve(SLOPE, INTERCEPT, OUTDOOR)
LONG = 24 * 60


def _cycling(around, period, swing):
    return lambda now: around + (swing if now % period < period / 2 else -swing)


def _verdicts(supply_for, sent=SENT, minutes=LONG):
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    verdicts = []
    for minute in range(minutes + 1):
        now = minute * 60.0
        monitor.update(now, SupplyReading(supply_for(now), sent, OUTDOOR))
        verdicts.append(monitor.status(now, configured=True))
    return verdicts


CYCLES = pytest.mark.parametrize(
    ("period", "swing"), [(1800.0, 6.0), (3600.0, 8.0), (7200.0, 11.0)]
)


def test_following_the_sent_temperature():
    monitor, now = _watch(lambda _now: heat_curve(SLOPE, INTERCEPT, SENT) + 1.0)

    assert monitor.status(now, configured=True) is SupplyStatus.FOLLOWING
    assert monitor.expected == pytest.approx(heat_curve(SLOPE, INTERCEPT, SENT))


def test_following_the_real_outdoor_temperature_means_not_connected():
    verdicts = _verdicts(lambda _now: START)

    first = verdicts.index(SupplyStatus.REAL_OUTDOOR)
    assert first * 60.0 == pytest.approx(JUDGE_AFTER + PERSIST, abs=300)
    assert set(verdicts[first:]) == {SupplyStatus.REAL_OUTDOOR}


@CYCLES
@pytest.mark.parametrize("sent", [SENT, -15.0])
def test_cycling_around_the_sent_temperature_is_never_the_real_outdoor(
    period, swing, sent
):
    around = heat_curve(SLOPE, INTERCEPT, sent)

    verdicts = _verdicts(_cycling(around, period, swing), sent)

    assert SupplyStatus.REAL_OUTDOOR not in verdicts


@CYCLES
@pytest.mark.parametrize("sent", [SENT, -15.0])
def test_cycling_around_the_real_outdoor_temperature_means_not_connected(
    period, swing, sent
):
    verdicts = _verdicts(_cycling(START, period, swing), sent)

    first = verdicts.index(SupplyStatus.REAL_OUTDOOR)
    assert JUDGE_AFTER <= first * 60.0 <= 8 * 3600
    assert set(verdicts[first:]) == {SupplyStatus.REAL_OUTDOOR}


def test_a_device_that_comes_loose_is_noticed():
    following = heat_curve(SLOPE, INTERCEPT, SENT)
    loose = 12 * 3600.0
    before, after = _cycling(following, 3600.0, 8.0), _cycling(START, 3600.0, 8.0)

    verdicts = _verdicts(lambda now: (before if now < loose else after)(now))

    first = verdicts.index(SupplyStatus.REAL_OUTDOOR)
    assert loose < first * 60.0 <= loose + 8 * 3600


def test_a_sent_temperature_close_to_the_real_one_proves_nothing():
    verdicts = _verdicts(lambda _now: START, sent=OUTDOOR + 3.0)

    assert SupplyStatus.REAL_OUTDOOR not in verdicts


def test_a_pause_does_not_count_against_the_heat_pump():
    verdicts = _verdicts(_cycling(START, 3600.0, 8.0), sent=OUTDOOR)

    assert SupplyStatus.REAL_OUTDOOR not in verdicts


def test_slow_water_moving_towards_the_sent_temperature_is_catching_up():
    monitor, now = _watch(lambda now: START - 2.0 * now / 3600, minutes=75)

    assert monitor.status(now, configured=True) is SupplyStatus.CATCHING_UP


def test_movement_the_real_outdoor_temperature_explains_is_not_catching_up():
    def outdoor(now):
        return OUTDOOR + 2.0 * now / 3600

    monitor, now = _watch(
        lambda now: heat_curve(SLOPE, INTERCEPT, outdoor(now)),
        minutes=75,
        outdoor_for=outdoor,
    )

    assert monitor.status(now, configured=True) is SupplyStatus.WARMER


def test_water_that_stops_short_is_no_longer_catching_up():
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


def test_water_far_above_both_temperatures_is_not_blamed_on_the_connection():
    assert _verdicts(lambda _now: 50.0)[-1] is SupplyStatus.WARMER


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
    monitor.update(0.0, SupplyReading(None, SENT, OUTDOOR))

    assert monitor.status(SETTLE * 2, configured=False) is SupplyStatus.NO_SENSOR
    assert monitor.status(SETTLE * 2, configured=True) is SupplyStatus.WAITING


def test_a_new_command_is_given_time_to_take_effect():
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    before = heat_curve(SLOPE, INTERCEPT, SENT)
    for minute in range(61):
        monitor.update(minute * 60.0, SupplyReading(before, SENT, OUTDOOR))
    monitor.update(61 * 60.0, SupplyReading(before, -15.0, OUTDOOR))
    monitor.update(62 * 60.0, SupplyReading(before + 1.0, -15.0, OUTDOOR))

    assert monitor.status(62 * 60.0, configured=True) is SupplyStatus.FOLLOWING


BOOST = -30.0
BOOSTED = heat_curve(SLOPE, INTERCEPT, BOOST)


AIMED = heat_curve(SLOPE, INTERCEPT, SENT)


def test_the_interval_is_the_mean_supply_between_plans():
    monitor, _now = _watch(
        lambda now: BOOSTED - (2.0 if now < 1800 else 4.0), sent=BOOST
    )

    interval = monitor.take_interval()
    assert interval.supply == pytest.approx(BOOSTED - 3.0, abs=0.1)
    assert interval.plausible
    assert interval.hot_water == 0.0


def test_hot_water_above_the_heat_curve_spoils_the_interval():
    def supply(now):
        return 55.0 if 20 * 60 <= now < 35 * 60 else AIMED

    monitor, _now = _watch(supply)

    assert not monitor.take_interval().plausible


def test_hot_water_is_time_without_heat_not_warmer_supply():
    def supply(now):
        return 55.0 if 20 * 60 <= now < 35 * 60 else AIMED

    monitor, _now = _watch(supply)

    interval = monitor.take_interval()
    assert interval.supply == pytest.approx(AIMED)
    assert interval.hot_water == pytest.approx(0.25)


def test_hot_water_on_the_return_pipe_is_time_without_heat():
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    for minute in range(61):
        hot = 20 <= minute < 35
        monitor.update(
            minute * 60.0,
            SupplyReading(
                AIMED - 10.0 if hot else AIMED,
                SENT,
                OUTDOOR,
                return_water=50.0 if hot else AIMED - 4.0,
            ),
        )
        if minute == 0:
            monitor.take_interval()

    interval = monitor.take_interval()
    assert not interval.plausible
    assert interval.supply == pytest.approx(AIMED)
    assert interval.hot_water == pytest.approx(0.25)


def test_an_interval_of_hot_water_alone_has_no_supply():
    monitor, _now = _watch(lambda _now: 55.0)

    interval = monitor.take_interval()
    assert interval.supply is None
    assert interval.hot_water == pytest.approx(1.0)


def _watch_with_a_tank(supply_for, heating_for, minutes=60):
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    for minute in range(minutes + 1):
        now = minute * 60.0
        reading = SupplyReading(
            supply_for(now), SENT, OUTDOOR, tank_heating=heating_for(now)
        )
        monitor.update(now, reading)
        if minute == 0:
            monitor.take_interval()
    return monitor


def test_a_warming_tank_spoils_the_interval_but_is_not_seen_as_hot_water():
    def supply(now):
        return AIMED + 4.0 if 20 * 60 <= now < 35 * 60 else AIMED

    monitor = _watch_with_a_tank(supply, lambda now: 20 * 60 <= now < 35 * 60)

    interval = monitor.take_interval()
    assert not interval.plausible
    assert interval.supply == pytest.approx(AIMED)
    assert interval.hot_water == 0.0
    assert interval.covered == pytest.approx(3600.0)


def test_hot_water_seen_on_the_supply_counts_while_the_tank_waits():
    def supply(now):
        return 55.0 if 20 * 60 <= now < 35 * 60 else AIMED

    monitor = _watch_with_a_tank(supply, lambda now: 20 * 60 <= now < 45 * 60)

    interval = monitor.take_interval()
    assert not interval.plausible
    assert interval.supply == pytest.approx(AIMED)
    assert interval.hot_water == pytest.approx(0.25)


def test_the_setpoint_mean_leaves_out_a_warming_tank():
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    for minute in range(61):
        heating = 20 <= minute < 35
        reading = SupplyReading(
            AIMED,
            SENT,
            OUTDOOR,
            setpoint=50.0 if heating else 36.0,
            tank_heating=heating,
        )
        monitor.update(minute * 60.0, reading)

    assert monitor.take_interval().setpoint == pytest.approx(36.0)


def test_supply_that_drops_is_still_what_the_radiators_got():
    def supply(now):
        return 25.0 if 20 * 60 <= now < 35 * 60 else BOOSTED

    monitor, _now = _watch(supply, sent=BOOST)

    interval = monitor.take_interval()
    assert interval.plausible
    assert interval.supply < BOOSTED - 3.0
    assert interval.hot_water == 0.0


def test_each_interval_starts_over():
    hot = {"on": True}

    def supply(_now):
        return 55.0 if hot["on"] else AIMED

    monitor, now = _watch(supply)
    assert not monitor.take_interval()[1]

    hot["on"] = False
    for minute in range(61, 76):
        now = minute * 60.0
        monitor.update(now, SupplyReading(supply(now), SENT, OUTDOOR))
    interval = monitor.take_interval()
    assert interval.plausible
    assert interval.supply == pytest.approx(AIMED)
    assert interval.hot_water == pytest.approx(1 / 15)


def test_without_readings_there_is_no_interval():
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    for minute in range(61):
        monitor.update(minute * 60.0, SupplyReading(None, BOOST, OUTDOOR))

    assert monitor.take_interval() == (None, True, None, None, 0.0)


OFFSET = 2.0


def _setpoint(told):
    return heat_curve(SLOPE, INTERCEPT, told) + OFFSET


def test_with_a_setpoint_the_supply_is_judged_against_it():
    monitor, now = _watch(lambda _now: _setpoint(SENT), setpoint=_setpoint(SENT))

    assert monitor.status(now, configured=True) is SupplyStatus.FOLLOWING
    assert monitor.expected == pytest.approx(_setpoint(SENT))
    assert monitor.take_interval() == (
        pytest.approx(_setpoint(SENT)),
        True,
        0.0,
        pytest.approx(_setpoint(SENT)),
        pytest.approx(3600.0),
    )


def test_a_setpoint_short_of_its_target_is_learned_from():
    short = _setpoint(BOOST) - 3.5
    monitor, now = _watch(lambda _now: short, sent=BOOST, setpoint=_setpoint(BOOST))

    assert monitor.status(now, configured=True) is SupplyStatus.COLDER
    assert monitor.take_interval() == (
        pytest.approx(short),
        True,
        0.0,
        pytest.approx(_setpoint(BOOST)),
        pytest.approx(3600.0),
    )


def test_a_setpoint_tells_a_heat_pump_at_its_limit_from_one_not_connected():
    sent = OUTDOOR - 5.0
    supply = heat_curve(SLOPE, INTERCEPT, OUTDOOR)

    unknown, now = _watch(lambda _now: supply, minutes=LONG, sent=sent)
    known, _ = _watch(
        lambda _now: supply,
        minutes=LONG,
        sent=sent,
        setpoint=heat_curve(SLOPE, INTERCEPT, sent),
    )

    assert unknown.status(now, configured=True) is SupplyStatus.REAL_OUTDOOR
    assert known.status(now, configured=True) is SupplyStatus.COLDER


def test_a_setpoint_for_the_real_outdoor_temperature_means_not_connected():
    real = _setpoint(OUTDOOR)
    monitor, now = _watch(lambda _now: real, setpoint=real)

    assert monitor.status(now, configured=True) is SupplyStatus.REAL_OUTDOOR


def test_supply_far_above_the_setpoint_is_hot_water():
    target = _setpoint(BOOST)

    def supply(now):
        return target + 12.0 if 20 * 60 <= now < 50 * 60 else target - 2.0

    monitor, _now = _watch(supply, sent=BOOST, setpoint=target)

    assert not monitor.take_interval()[1]


def test_the_heat_curve_is_fitted_to_the_reported_setpoint():
    rows = [
        {"told": told, "setpoint": 37.0 - 0.65 * told}
        for told in (-30.0, -20.0, -10.0, -3.9, 0.0, 5.0, 8.0, 10.0)
    ]
    rows.append({"told": 1.0, "setpoint": None})

    fit = fit_heat_curve(rows)

    assert fit["count"] == 8
    assert fit["told_range"] == [-30.0, 10.0]
    assert fit["slope"] == pytest.approx(-0.65)
    assert fit["intercept"] == pytest.approx(37.0)
    assert fit["residual"] == pytest.approx(0.0, abs=1e-9)


def test_the_residual_is_the_rms_distance_from_the_fit():
    rows = [
        {"told": told, "setpoint": 35.0 - 0.7 * told + (1.0 if index % 2 else -1.0)}
        for index, told in enumerate([-10.0, -10.0, 0.0, 0.0, 5.0, 5.0, 10.0, 10.0])
    ]

    assert fit_heat_curve(rows)["residual"] == pytest.approx(1.0)


@pytest.mark.parametrize(
    "rows",
    [
        [{"told": float(told), "setpoint": 35.0} for told in range(4)],
        [{"told": 1.0 + told / 10, "setpoint": 35.0} for told in range(10)],
    ],
)
def test_no_fit_without_enough_to_go_on(rows):
    fit = fit_heat_curve(rows)

    assert fit["slope"] is None
    assert fit["intercept"] is None
    assert fit["count"] == len(rows)


def test_the_setpoint_is_averaged_without_a_water_sensor():
    monitor = SupplyMonitor()
    monitor.curve = (SLOPE, INTERCEPT)
    for minute in range(61):
        setpoint = 30.0 if minute < 30 else 36.0
        monitor.update(
            minute * 60.0, SupplyReading(None, SENT, OUTDOOR, setpoint=setpoint)
        )

    interval = monitor.take_interval()

    assert interval.supply is None
    assert interval.setpoint == pytest.approx(33.0)
    assert monitor.take_interval().setpoint is None
