import math
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from zoneinfo import ZoneInfo

import numpy as np
import pytest

from custom_components.kompromiss.models import PlanInputs
from custom_components.kompromiss.regulator import daily
from custom_components.kompromiss.regulator.daily import (
    COEFFICIENTS,
    PART_ROWS,
    DailyPattern,
    with_daily,
)
from custom_components.kompromiss.regulator.house import (
    HouseModel,
    HouseParameters,
    prior,
)
from custom_components.kompromiss.regulator.identify import (
    Inputs,
    SupplyCurve,
    run_filter,
    series,
    skill,
)
from custom_components.kompromiss.regulator.kalman import Heating, HouseFilter
from custom_components.kompromiss.regulator.mpc import MPCRegulator
from custom_components.kompromiss.regulator.problem import solve
from tests.simulated_house import HeatPump, SimulatedHouse, run

HOUSE = HouseParameters(
    water=1.0, emitter_room=0.9, room_emitter=0.1, room_outdoor=0.02
)
CURVE = SupplyCurve(-0.7, 35.0, "settings")
MONDAY = datetime(2026, 1, 5, tzinfo=UTC)
STOCKHOLM = ZoneInfo("Europe/Stockholm")
COOL_NIGHTS = DailyPattern((-0.08, 0.0, 0.0, 0.0, 0.0, 0.0))
HOURS = np.arange(24.0)
CHANGES_AT = 9 * 24


class PatternedHouse(SimulatedHouse):
    pattern = DailyPattern()
    later = DailyPattern()

    def disturbance(self) -> float:
        pattern = self.pattern if self.hours < CHANGES_AT else self.later
        return float(pattern.at_hours(np.array([self.hours % 24]))[0])


def _history(  # pylint: disable=too-many-arguments
    pattern, days=10, seed=1, *, rhythm=0.0, later=None, follows=1.0, varies=3.0
):
    house = PatternedHouse(HOUSE, pump=HeatPump(response=60.0), seed=seed)
    house.pattern = pattern
    house.later = pattern if later is None else later
    house.settle(1.0, 24)
    house.hours = 0.0
    rng = np.random.default_rng(seed)
    steps = rng.choice([-varies, 0.0, varies], size=days * 4 + 1)

    def told_at(at):
        daily = rhythm * math.cos(2 * math.pi * (at.hours - 15) / 24)
        asked = follows * (at.room - 21.0) + steps[int(at.hours // 6)]
        return 1.0 + asked + daily

    rows = run(house, told_at, days * 96)
    return [
        row | {"start": (MONDAY + timedelta(minutes=15 * index)).isoformat()}
        for index, row in enumerate(rows)
    ]


def _fit(rows, parameters=HOUSE):
    data = series(rows, CURVE)
    model = HouseModel(parameters)
    return {
        "status": "ok",
        "heating": "radiators",
        "chosen": "refined",
        "confidence": "high",
        "parameters": parameters.as_dict(),
        "supply_curve": CURVE.as_dict(),
        "addon": {"gain": 0.0},
        "compressor": {"weight": 0.0},
        "skill": skill(model, data, run_filter(model, data)),
        "prior_skill": [{"lead": 6, "mean_abs": 9.0}],
        "emitter": 25.0,
        "disturbance": 0.0,
    }


def _searched(result):
    return np.array(result["daily"]["searched_by_hour"])


@pytest.fixture(scope="module")
def cool_nights():
    return _history(COOL_NIGHTS)


@pytest.fixture(scope="module")
def patterned(cool_nights):
    return _fit(cool_nights), with_daily(_fit(cool_nights), cool_nights, UTC)


def test_it_finds_how_the_house_cools_at_night(patterned):
    before, result = patterned

    assert result["daily"]["used"]
    np.testing.assert_allclose(
        _searched(result), COOL_NIGHTS.at_hours(HOURS), atol=0.03
    )
    for lead in (1, 2):
        assert result["skill"][lead]["mean_abs"] < before["skill"][lead]["mean_abs"]
    assert result["skill"][2]["mean_abs"] == result["daily"]["left_out"][2]["mean_abs"]


def test_the_live_filter_is_handed_what_the_pattern_leaves_unexplained(
    cool_nights, patterned
):
    result = patterned[1]
    ends = np.arange(1, len(cool_nights) + 1) / 4
    pattern = DailyPattern(tuple(result["daily"]["coefficients"])).at_hours(ends)
    data = replace(series(cool_nights, CURVE), daily=pattern)

    _, emitter, disturbance = run_filter(HouseModel(HOUSE), data).states[-1]

    assert result["emitter"] == pytest.approx(emitter)
    assert result["disturbance"] == pytest.approx(disturbance)


def _evidence_of(waves_by_day):
    days = len(waves_by_day)
    size = COEFFICIENTS + 1
    clear = np.tile(1e9 * np.eye(size), (days, 1, 1))
    found = np.zeros((days, size))
    found[:, 0] = 1e9 * np.array(waves_by_day)
    nothing_sent = np.zeros((days, size))
    return daily._Evidence(
        clear, found, clear, nothing_sent, np.ones(3), np.arange(days)
    )


@pytest.mark.parametrize(
    "waves_by_day", [[0.1, 0.12, 0.08, 0.11, 0.09], [0.4, -0.1, 0.3, 0.0, 0.2]]
)
def test_a_pattern_counts_as_far_as_the_days_agree_on_it(waves_by_day):
    estimate = daily._estimate(_evidence_of(waves_by_day))

    mean = np.mean(waves_by_day)
    doubt = np.std(waves_by_day, ddof=1) / math.sqrt(len(waves_by_day))
    assert estimate.sizes[0] == pytest.approx(mean)
    assert estimate.doubts[0] == pytest.approx(doubt)
    assert estimate.pattern[0] == pytest.approx(mean * (1 - (doubt / mean) ** 2))


def test_a_pattern_the_days_do_not_agree_on_is_dropped():
    estimate = daily._estimate(_evidence_of([0.4, -0.3, 0.3, -0.2, 0.0]))

    assert estimate.sizes[0] > 0.0
    assert estimate.pattern[0] == 0.0


def test_the_pattern_that_judges_a_day_has_not_seen_it(monkeypatch):
    data = series(_history(COOL_NIGHTS, days=3), CURVE)
    parts = np.arange(data.length // PART_ROWS)
    evidence = replace(_evidence_of([0.1] * len(parts)), day=parts // daily.DAY_PARTS)
    seen = []
    estimate = daily._estimate

    def spy(given):
        seen.append(set(given.day.tolist()))
        return estimate(given)

    monkeypatch.setattr(daily, "_estimate", spy)
    shape = daily.waves(np.arange(data.length) / 4)

    list(daily._left_out_days(HouseModel(HOUSE), data, Inputs(), shape, evidence))

    assert seen == [{1, 2}, {0, 2}, {0, 1}]


@pytest.mark.parametrize(
    ("gains", "better"),
    [
        ([0.05, 0.03, 0.05, 0.03, 0.05, 0.03], True),
        ([0.3, -0.2, -0.2, 0.3, -0.2, 0.3], False),
        ([-0.05, -0.03, -0.05, -0.03, -0.05, -0.03], False),
    ],
    ids=["steady", "within its doubt", "worse"],
)
def test_a_pattern_is_better_only_when_it_gains_more_than_its_doubt(gains, better):
    errors = np.ones(daily.DAY_FORECASTS)
    days = [({3: (errors,)}, {3: (errors * (1 - gain),)}) for gain in gains]

    judged = daily._judge_lead(3, days)

    assert judged["gain"] == pytest.approx(np.mean(gains))
    assert judged["gain_doubt"] == pytest.approx(
        np.std(gains, ddof=1) / math.sqrt(len(gains))
    )
    assert judged["better"] is better


def test_the_search_knows_the_add_on_and_the_compressor_of_the_fit():
    fit = {"addon": {"gain": 2.0}, "compressor": {"weight": 0.5}}

    assert daily._known(fit) == Inputs(addon_gain=2.0, compressor_weight=0.5)


@pytest.mark.parametrize("seed", [1, 2, 3])
def test_a_house_without_a_pattern_keeps_its_fit(seed):
    rows = _history(DailyPattern(), seed=seed)
    before = _fit(rows)

    result = with_daily(before, rows, UTC)

    assert np.abs(_searched(result)).max() < 0.015
    assert result["daily"]["reason"] in ("no_better", "unclear")
    assert {key: result[key] for key in before} == before


@pytest.mark.parametrize("rhythm", [0.0, 5.0])
def test_a_daily_rhythm_in_the_heat_is_not_taken_for_a_pattern(rhythm):
    rows = _history(DailyPattern(), rhythm=rhythm)
    weak = HouseParameters.from_dict(HOUSE.as_dict() | {"water": 0.4})

    result = with_daily(_fit(rows, weak), rows, UTC)

    assert np.abs(_searched(result)).max() < 0.015
    assert result["daily"]["heat_effect"] > 1.3


@pytest.mark.parametrize("wrong", [0.7, 1.4])
def test_the_rhythm_of_the_control_is_not_learned(wrong):
    rows = _history(DailyPattern(), rhythm=8.0, follows=0.0, varies=0.5)
    slip = {"room_emitter": HOUSE.room_emitter * wrong}
    close = HouseParameters.from_dict(HOUSE.as_dict() | slip)

    result = with_daily(_fit(rows, close), rows, UTC)

    assert not result["daily"]["used"]
    assert result["daily"]["reason"] == "unclear"
    assert _searched(result).tolist() == [0.0] * 24
    slowest = result["daily"]["waves"][0]
    assert slowest["doubt"] < slowest["size"] < slowest["heat"]


def test_a_pattern_the_heat_already_cancels_is_unclear():
    rows = _history(COOL_NIGHTS, follows=8.0)

    result = with_daily(_fit(rows), rows, UTC)

    assert result["daily"]["reason"] == "unclear"


def test_hours_with_the_heat_pump_stopped_are_left_out(monkeypatch):
    rows = [row | {"power": 1000.0} for row in _history(DailyPattern(), days=7)]
    for day in range(7):
        for index in range(day * 96 + 80, day * 96 + 96):
            rows[index] |= {"power": 20.0, "supply": 22.0}
            rows[index]["indoor"] -= 0.05 * (index - day * 96 - 79)
    curve = SupplyCurve(-0.7, 35.0, "measured")
    fit = _fit(rows) | {"supply_curve": curve.as_dict()}

    without = with_daily(fit, rows, UTC)
    monkeypatch.setattr(daily, "find_stops", lambda *_: [])
    included = with_daily(fit, rows, UTC)

    assert np.abs(_searched(without)).max() < 0.25 * np.abs(_searched(included)).max()


def test_a_pattern_that_has_changed_is_dropped():
    warm_nights = DailyPattern(tuple(-value for value in COOL_NIGHTS.coefficients))
    rows = _history(COOL_NIGHTS, days=12, later=warm_nights)

    changed = with_daily(_fit(rows), rows, UTC)
    before = with_daily(_fit(rows[: 9 * 96]), rows[: 9 * 96], UTC)

    assert before["daily"]["used"]
    assert not changed["daily"]["used"]
    assert changed["daily"]["left_out"][2]["recent_gain"] < 0


def test_a_few_days_are_not_enough():
    rows = _history(COOL_NIGHTS, days=4)

    result = with_daily(_fit(rows), rows, UTC)

    assert result["daily"]["reason"] == "days"
    assert not result["daily"]["used"]


def test_a_history_without_times_has_no_pattern():
    rows = [row | {"start": None} for row in _history(COOL_NIGHTS, days=2)]

    assert with_daily(_fit(rows), rows, UTC)["daily"]["reason"] == "times"


def test_a_fit_that_failed_is_left_alone():
    failed = {"status": "not_enough_data"}

    assert with_daily(failed, [], UTC) is failed


def test_the_pattern_follows_the_clock_when_daylight_saving_starts():
    winter = datetime(2026, 3, 28, 22, tzinfo=STOCKHOLM).timestamp()
    summer = datetime(2026, 3, 29, 22, tzinfo=STOCKHOLM).timestamp()

    assert summer - winter == 23 * 3600
    assert COOL_NIGHTS.at(winter, STOCKHOLM) == COOL_NIGHTS.at(summer, STOCKHOLM)


def test_the_filter_keeps_only_what_the_pattern_does_not_explain():
    rows = _history(COOL_NIGHTS, days=6)
    data = series(rows, CURVE)
    model = HouseModel(HOUSE)
    left = {}
    for pattern in (DailyPattern(), COOL_NIGHTS):
        house_filter = HouseFilter()
        house_filter.start(model, rows[0]["indoor"], data.supply[0])
        disturbances = []
        for index in range(1, len(rows)):
            house_filter.predict(
                model,
                0.25,
                Heating(
                    data.supply[index - 1],
                    data.outdoor[index - 1],
                    daily=pattern.at((MONDAY.timestamp() + index * 900), UTC),
                ),
            )
            house_filter.update(rows[index]["indoor"])
            disturbances.append(house_filter.disturbance)
        left[pattern.used] = np.std(disturbances[192:])

    assert left[True] < 0.5 * left[False]


def _regulator(at=MONDAY, **options):
    now = at.timestamp()
    regulator = MPCRegulator(clock=lambda: now)
    regulator.apply_options({"target_temperature": 21.0, "learning_gate": False})
    regulator.house.fitted = HOUSE
    regulator.house.observe(
        now, PlanInputs(outdoor=0.0, indoor=21.0), regulator.settings
    )
    return regulator, now


def _plan(regulator, now):
    problem = regulator.problem(PlanInputs(outdoor=0.0, indoor=21.0), now)
    return problem, solve(problem)


def test_a_flat_pattern_leaves_the_plan_as_it_was():
    regulator, now = _regulator()
    problem, plan = _plan(regulator, now)

    regulator.house.daily = DailyPattern((0.0,) * COEFFICIENTS)

    assert problem.daily is None
    assert _plan(regulator, now)[1] == plan


def test_the_plan_heats_before_the_house_cools():
    regulator, now = _regulator(MONDAY + timedelta(hours=16))
    _, plain = _plan(regulator, now)
    regulator.house.daily = COOL_NIGHTS

    problem, plan = _plan(regulator, now)

    assert problem.daily[0] == pytest.approx(COOL_NIGHTS.at(now + 450, UTC), abs=1e-9)
    assert np.mean(plan.supply[8:24]) > np.mean(plain.supply[8:24]) + 0.5
    assert problem.disturbance == regulator.house.filter.disturbance


def test_the_end_of_the_plan_leaves_out_the_pattern():
    regulator, now = _regulator()
    plain, _ = _plan(regulator, now)
    regulator.house.daily = COOL_NIGHTS
    shaped, _ = _plan(regulator, now)

    assert shaped.holds_target(0.0) == plain.holds_target(0.0)
    np.testing.assert_array_equal(
        shaped.comfort().settles_at, plain.comfort().settles_at
    )


def test_a_new_pattern_leaves_the_total_disturbance_alone(patterned):
    regulator, now = _regulator()
    house = regulator.house
    before = house.filter.disturbance

    house.apply_fit(patterned[1] | {"emitter": None})

    assert house.daily.used
    assert house.filter.disturbance + house.daily.at(now, UTC) == pytest.approx(before)

    house.apply_fit(patterned[1] | {"prior_skill": [{"lead": 6, "mean_abs": 0.0}]})

    assert not house.daily.used
    assert house.filter.disturbance == pytest.approx(before)


def test_a_filter_that_starts_again_leaves_out_the_pattern():
    plain, now = _regulator()
    house = _regulator()[0].house
    house.daily = COOL_NIGHTS
    house.filtered_at = None

    house.observe(now, PlanInputs(outdoor=0.0, indoor=21.0), plain.settings)

    total = house.filter.disturbance + COOL_NIGHTS.at(now, UTC)
    assert total == pytest.approx(plain.house.filter.disturbance)


def test_the_pattern_is_kept_over_a_restart_and_forgotten_on_reset(patterned):
    regulator, _ = _regulator()
    regulator.house.apply_fit(patterned[1])
    saved = regulator.house.saved()

    restored = MPCRegulator()
    restored.house.restore(saved)

    assert restored.house.daily == regulator.house.daily
    assert restored.learning()["daily"]["used"]
    assert len(restored.learning()["daily"]["by_hour"]) == 24

    restored.house.clear()

    assert not restored.house.daily.used
    assert restored.house.saved()["daily"] == []


def test_a_save_from_before_the_pattern_still_loads(patterned):
    regulator, _ = _regulator()
    regulator.house.apply_fit(patterned[1])
    saved = regulator.house.saved()
    del saved["daily"]

    restored = MPCRegulator()
    restored.house.restore(saved)

    assert restored.house.fitted == HOUSE
    assert not restored.house.daily.used


@pytest.mark.parametrize("broken", [[0.1], [math.nan] * COEFFICIENTS])
def test_a_broken_pattern_is_not_used(broken):
    regulator, _ = _regulator()

    regulator.house.restore(regulator.house.saved() | {"daily": broken})

    assert not regulator.house.daily.used


def test_the_house_with_the_prior_uses_the_pattern_found_with_it(patterned):
    regulator, _ = _regulator()

    regulator.house.apply_fit(patterned[1] | {"chosen": "prior"})

    assert regulator.house.parameters == prior("radiators")
    assert regulator.house.daily.used
