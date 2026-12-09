"""Trust is earned by forecasts; the fit runs now and then off the loop."""

import pytest

from custom_components.kompromiss import learning as learning_module
from custom_components.kompromiss.history import PlanHistory, Sample
from custom_components.kompromiss.learning import (
    FULL_TRUST_COUNT,
    MARGIN_MINIMUM_COUNT,
    RECENT_MINIMUM_COUNT,
    HouseLearning,
    fit_trust,
    margin_from,
    offset_swing,
    recent_cap,
    trust_from,
)
from custom_components.kompromiss.regulator.mpc import (
    DEFAULT_MARGIN,
    MPCRegulator,
    authority,
)

START = 1_800_000_000.0


def _judged(skill, count):
    return [{"lead": 6, "count": count, "skill": skill}]


def test_no_forecasts_earn_no_trust():
    assert trust_from(_judged(None, 0)) == 0.0


def test_trust_grows_with_skill_and_with_how_many_forecasts_show_it():
    assert trust_from(_judged(0.15, FULL_TRUST_COUNT)) == pytest.approx(0.5)
    assert trust_from(_judged(0.3, FULL_TRUST_COUNT // 2)) == pytest.approx(0.5)
    assert trust_from(_judged(0.6, 10 * FULL_TRUST_COUNT)) == 1.0
    # Worse than assuming nothing changes earns nothing.
    assert trust_from(_judged(-0.2, FULL_TRUST_COUNT)) == 0.0


def test_a_fit_in_use_earns_trust_by_its_confidence():
    skilled = {"skill": _judged(0.3, 4 * FULL_TRUST_COUNT)}

    assert fit_trust(skilled | {"confidence": "high"}, in_use=True) == 1.0
    assert fit_trust(skilled | {"confidence": "medium"}, in_use=True) == 0.5
    assert fit_trust(skilled | {"confidence": "low"}, in_use=True) == 0.0
    # A fit the plan does not use earns it nothing.
    assert fit_trust(skilled | {"confidence": "high"}, in_use=False) == 0.0
    assert fit_trust(None, in_use=True) == 0.0


def test_the_last_days_forecasts_cap_trust_at_what_their_skill_earns():
    assert recent_cap(_judged(0.15, RECENT_MINIMUM_COUNT)) == pytest.approx(0.5)
    assert recent_cap(_judged(0.6, RECENT_MINIMUM_COUNT)) == 1.0
    assert recent_cap(_judged(-0.2, RECENT_MINIMUM_COUNT)) == 0.0
    # Too few to say anything.
    assert recent_cap(_judged(-0.2, RECENT_MINIMUM_COUNT - 1)) is None
    assert recent_cap(_judged(None, 0)) is None


def test_a_fit_that_forecasts_badly_live_loses_its_trust(monkeypatch):
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(learning_module, "fit_trust", lambda *_: 0.8)
    monkeypatch.setattr(
        learning_module, "accuracy", lambda _rows: _judged(-0.2, FULL_TRUST_COUNT)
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
    assert progress["skill"] is None
    # The timers have not started, so no fit is due.
    assert progress["next_fit_at"] is None


def test_the_next_fit_is_shortly_after_a_start_and_then_every_six_hours():
    learning = HouseLearning(_steady_history(1), FakePlanning())
    learning._started = START

    assert learning.next_fit_at(START + 10) == START + 300
    learning.result = {"status": "not_enough_data"}
    assert learning.next_fit_at(START + 400) == START + 6 * 3600
    assert learning.next_fit_at(START + 7 * 3600) == START + 12 * 3600
