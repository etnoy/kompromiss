"""Trust is earned by forecasts close enough to keep the house comfortable;
the fit runs now and then off the loop."""

import pytest

from custom_components.kompromiss import learning as learning_module
from custom_components.kompromiss.history import PlanHistory, Sample
from custom_components.kompromiss.learning import (
    CAP_RISE_PER_HOUR,
    FULL_TRUST_COUNT,
    MARGIN_MINIMUM_COUNT,
    RECENT_MINIMUM_COUNT,
    HouseLearning,
    fit_trust,
    full_trust_error,
    held_cap,
    margin_from,
    offset_swing,
    recent_cap,
    trust_from,
)
from custom_components.kompromiss.regulator.mpc import MPCRegulator
from custom_components.kompromiss.regulator.weights import DEFAULT_MARGIN, authority

START = 1_800_000_000.0


# The default comfort margin: target 21 °C, lowest allowed 19.5 °C.
MARGIN = 1.5
# Six-hour mean error that earns full trust with it, in K.
FULL = 0.375


def _judged(mean_abs, count, skill=None):
    return [{"lead": 6, "count": count, "mean_abs": mean_abs, "skill": skill}]


def test_no_forecasts_earn_no_trust():
    assert trust_from(_judged(None, 0), MARGIN) == 0.0


def test_full_trust_is_a_quarter_of_the_way_to_the_lowest_allowed():
    assert full_trust_error(MARGIN) == pytest.approx(FULL)
    assert full_trust_error(3.0) == pytest.approx(0.75)
    assert full_trust_error(-1.0) == 0.0


def test_trust_grows_as_the_error_shrinks_and_with_how_many_forecasts_show_it():
    assert trust_from(_judged(FULL, FULL_TRUST_COUNT), MARGIN) == 1.0
    assert trust_from(_judged(0.1, 10 * FULL_TRUST_COUNT), MARGIN) == 1.0
    # Linear from full at FULL to none at twice that.
    assert trust_from(_judged(1.5 * FULL, FULL_TRUST_COUNT), MARGIN) == (
        pytest.approx(0.5)
    )
    assert trust_from(_judged(2 * FULL, FULL_TRUST_COUNT), MARGIN) == 0.0
    assert trust_from(_judged(1.0, FULL_TRUST_COUNT), MARGIN) == 0.0
    assert trust_from(_judged(0.2, FULL_TRUST_COUNT // 2), MARGIN) == (
        pytest.approx(0.5)
    )


def test_a_wider_comfort_band_forgives_a_larger_error():
    judged = _judged(0.5, FULL_TRUST_COUNT)

    assert trust_from(judged, MARGIN) == pytest.approx(2.0 - 0.5 / FULL)
    assert trust_from(judged, 2.0) == 1.0
    # No band at all: nothing is close enough.
    assert trust_from(judged, 0.0) == 0.0


def test_a_steady_room_earns_trust_though_no_change_forecasts_it_better():
    # A held room: the model misses by 0.25 °C six hours ahead, assuming
    # nothing changes by 0.15 °C, so skill is negative. Close enough anyway.
    judged = _judged(0.25, FULL_TRUST_COUNT, skill=1.0 - 0.25 / 0.15)

    assert trust_from(judged, MARGIN) == 1.0
    assert recent_cap(judged, MARGIN) == 1.0


def test_a_fit_in_use_earns_trust_by_its_confidence():
    close = {"skill": _judged(0.3, 4 * FULL_TRUST_COUNT, skill=-0.5)}

    assert fit_trust(close | {"confidence": "high"}, True, MARGIN) == 1.0
    assert fit_trust(close | {"confidence": "medium"}, True, MARGIN) == 0.5
    assert fit_trust(close | {"confidence": "low"}, True, MARGIN) == 0.0
    # A fit the plan does not use earns it nothing.
    assert fit_trust(close | {"confidence": "high"}, False, MARGIN) == 0.0
    assert fit_trust(None, True, MARGIN) == 0.0
    # A fit that misses by too much earns nothing, however confident.
    far = {"skill": _judged(1.0, 4 * FULL_TRUST_COUNT), "confidence": "high"}
    assert fit_trust(far, True, MARGIN) == 0.0


def test_the_last_days_forecasts_cap_trust_at_what_their_error_earns():
    count = RECENT_MINIMUM_COUNT
    assert recent_cap(_judged(1.5 * FULL, count), MARGIN) == pytest.approx(0.5)
    assert recent_cap(_judged(0.1, count), MARGIN) == 1.0
    assert recent_cap(_judged(1.0, count), MARGIN) == 0.0
    # Too few to say anything.
    assert recent_cap(_judged(1.0, count - 1), MARGIN) is None
    assert recent_cap(_judged(None, 0), MARGIN) is None


def test_the_cap_falls_at_once_and_rises_slowly():
    # Nothing to hold back from: the cap is what is earned.
    assert held_cap(0.8, None, START) == 0.8
    assert held_cap(None, (0.2, START), START + 3600) is None
    # Down at once.
    assert held_cap(0.1, (0.9, START), START + 3600) == 0.1
    # Up by at most CAP_RISE_PER_HOUR an hour.
    assert held_cap(1.0, (0.0, START), START + 3600) == pytest.approx(CAP_RISE_PER_HOUR)
    assert held_cap(1.0, (0.0, START), START + 6 * 3600) == pytest.approx(
        6 * CAP_RISE_PER_HOUR
    )
    assert held_cap(0.3, (0.25, START), START + 6 * 3600) == 0.3


def test_a_cap_hovering_around_the_line_does_not_flap(monkeypatch):
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(learning_module, "fit_trust", lambda *_: 1.0)
    # The week stays close; the last day is close, then far, then close.
    errors = iter([FULL, FULL, FULL, 2 * FULL, FULL, FULL])
    monkeypatch.setattr(
        learning_module,
        "accuracy",
        lambda _rows: _judged(next(errors), FULL_TRUST_COUNT),
    )
    trusts = []
    for hour in range(3):
        # One for the week, one for the last day.
        learning.update_trust(START + (30 + hour) * 3600)
        trusts.append(planning.trust[0])

    assert trusts == [1.0, 0.0, pytest.approx(CAP_RISE_PER_HOUR)]


def test_a_fit_that_forecasts_badly_live_loses_its_trust(monkeypatch):
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(learning_module, "fit_trust", lambda *_: 0.8)
    monkeypatch.setattr(
        learning_module, "accuracy", lambda _rows: _judged(1.0, FULL_TRUST_COUNT)
    )

    judged = learning.update_trust(START + 30 * 3600)

    assert judged["fit_trust"] == 0.8
    assert judged["recent_cap"] == 0.0
    assert planning.trust[0] == 0.0


def _erred(mean_abs, count):
    return [
        {"lead": 1, "count": count, "mean_abs": None if mean_abs is None else 0.1},
        {"lead": 6, "count": count, "mean_abs": mean_abs},
    ]


def test_the_margin_is_the_forecast_error_six_hours_ahead():
    # Small until there are enough forecasts to judge.
    assert margin_from([]) == DEFAULT_MARGIN
    assert margin_from(_erred(None, 0)) == DEFAULT_MARGIN
    assert margin_from(_erred(0.4, MARGIN_MINIMUM_COUNT - 1)) == DEFAULT_MARGIN
    # Then it grows with the error; the plan caps it.
    assert margin_from(_erred(0.1, MARGIN_MINIMUM_COUNT)) == pytest.approx(0.1)
    assert margin_from(_erred(0.4, MARGIN_MINIMUM_COUNT)) == pytest.approx(0.4)
    assert margin_from(_erred(2.0, MARGIN_MINIMUM_COUNT)) == pytest.approx(2.0)


def test_judging_the_forecasts_tells_the_plan_the_margin(monkeypatch):
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(
        learning_module, "accuracy", lambda _rows: _erred(0.3, FULL_TRUST_COUNT)
    )

    judged = learning.update_trust(START + 30 * 3600)

    assert judged["margin"] == pytest.approx(0.3)
    assert planning.margin == pytest.approx(0.3)


def test_trust_is_judged_against_the_configured_comfort_band(monkeypatch):
    planning = FakePlanning()
    planning.regulator.update_parameters_from_options(
        {"target_temperature": 22.0, "minimum_indoor_temperature": 19.0}
    )
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(
        learning_module, "accuracy", lambda _rows: _judged(0.6, FULL_TRUST_COUNT)
    )

    judged = learning.update_trust(START + 30 * 3600)

    # A quarter of 3 K is 0.75 K, so 0.6 K is close enough.
    assert judged["comfort_margin"] == 3.0
    assert judged["live_trust"] == 1.0
    assert learning.progress(START + 30 * 3600)["error_needed"] == 0.75


def test_authority_grows_from_six_degrees_to_unlimited():
    assert authority(0.0) == pytest.approx(6.0)
    assert authority(-0.5) == pytest.approx(6.0)
    assert authority(0.5) == pytest.approx(6.0 * 5**0.5)
    assert authority(0.999) == pytest.approx(30.0, rel=1e-2)
    assert authority(1.0) == float("inf")


def test_the_swing_is_the_spread_of_what_was_sent_around_the_outdoors():
    rows = [{"told": -2.0 + (index % 2) * 4.0, "outdoor": -2.0} for index in range(40)]

    assert offset_swing(rows) == pytest.approx(4.0)
    assert offset_swing([]) == 0.0


class FakePlanning:
    def __init__(self) -> None:
        self.regulator = MPCRegulator()
        self.trust = None
        self.margin = None
        self.applied = []

    def set_trust(self, trust, probe):
        self.trust = (trust, probe)

    def set_margin(self, margin):
        self.margin = margin

    async def async_apply_fit(self, result):
        self.applied.append(result)
        return True


def _steady_history(hours):
    history = PlanHistory()
    for quarter in range(int(hours * 4)):
        history.record(
            START + quarter * 900,
            Sample(
                indoor=21.0,
                outdoor=-2.0,
                told=-2.0,
                heat=100.0,
                price=None,
                paused=False,
            ),
            plan=None,
            time_step=900,
        )
    return history


def test_a_house_told_the_same_all_along_is_probed():
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(12), planning)

    judged = learning.update_trust(START + 12 * 3600)

    assert judged["swing"] == 0.0
    assert planning.trust == (0.0, True)


async def test_too_little_history_is_not_fitted(hass, monkeypatch):
    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(12), planning)

    result = await learning.async_refresh(hass)

    assert result["status"] == "not_enough_data"
    assert planning.applied == []
    assert learning.result is result


def test_progress_counts_the_history_and_the_forecasts_against_their_goals():
    learning = HouseLearning(_steady_history(12), FakePlanning())

    learning.update_trust(START + 12 * 3600)
    progress = learning.progress(START + 12 * 3600)

    assert progress["history_hours"] == pytest.approx(12.0)
    assert progress["history_needed"] == 24.0
    assert progress["swing"] == 0.0
    assert progress["forecasts"] == 0
    assert progress["forecasts_needed"] == FULL_TRUST_COUNT
    assert progress["error"] is None
    assert progress["error_needed"] == pytest.approx(FULL)
    # The timers have not started, so no fit is due.
    assert progress["next_fit_at"] is None


def test_the_next_fit_is_shortly_after_a_start_and_then_every_six_hours():
    learning = HouseLearning(_steady_history(1), FakePlanning())
    learning._started = START

    assert learning.next_fit_at(START + 10) == START + 300
    learning.result = {"status": "not_enough_data"}
    assert learning.next_fit_at(START + 400) == START + 6 * 3600
    assert learning.next_fit_at(START + 7 * 3600) == START + 12 * 3600
