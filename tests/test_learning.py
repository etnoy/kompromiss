from dataclasses import replace
from zoneinfo import ZoneInfo

import pytest

from custom_components.kompromiss import learning as learning_module
from custom_components.kompromiss.history import PlanHistory, Sample
from custom_components.kompromiss.learning import (
    CAP_RISE_PER_HOUR,
    FULL_CONFIDENCE_COUNT,
    MARGIN_MINIMUM_COUNT,
    RECENT_MINIMUM_COUNT,
    HouseLearning,
    confidence_from,
    fit_confidence,
    full_confidence_error,
    held_cap,
    margin_from,
    offset_swing,
    recent_cap,
)
from custom_components.kompromiss.models import RecordedPower
from custom_components.kompromiss.regulator.efficiency import Electricity
from custom_components.kompromiss.regulator.house import HouseParameters
from custom_components.kompromiss.regulator.identify import SupplyCurve
from custom_components.kompromiss.regulator.mpc import MPCRegulator
from custom_components.kompromiss.regulator.weights import DEFAULT_MARGIN, authority
from custom_components.kompromiss.services.sensors import Sensors

START = 1_800_000_000.0


MARGIN = 1.5
FULL = 0.375


def _judged(mean_abs, count, skill=None):
    return [{"lead": 6, "count": count, "mean_abs": mean_abs, "skill": skill}]


def test_no_forecasts_earn_no_confidence():
    assert confidence_from(_judged(None, 0), MARGIN) == 0.0


def test_full_confidence_is_a_quarter_of_the_way_to_the_lowest_allowed():
    assert full_confidence_error(MARGIN) == pytest.approx(FULL)
    assert full_confidence_error(3.0) == pytest.approx(0.75)
    assert full_confidence_error(-1.0) == 0.0


def test_confidence_grows_as_the_error_shrinks_and_with_how_many_forecasts_show_it():
    assert confidence_from(_judged(FULL, FULL_CONFIDENCE_COUNT), MARGIN) == 1.0
    assert confidence_from(_judged(0.1, 10 * FULL_CONFIDENCE_COUNT), MARGIN) == 1.0
    assert confidence_from(_judged(1.5 * FULL, FULL_CONFIDENCE_COUNT), MARGIN) == (
        pytest.approx(0.5)
    )
    assert confidence_from(_judged(2 * FULL, FULL_CONFIDENCE_COUNT), MARGIN) == 0.0
    assert confidence_from(_judged(1.0, FULL_CONFIDENCE_COUNT), MARGIN) == 0.0
    assert confidence_from(_judged(0.2, FULL_CONFIDENCE_COUNT // 2), MARGIN) == (
        pytest.approx(0.5)
    )


def test_a_wider_comfort_band_forgives_a_larger_error():
    judged = _judged(0.5, FULL_CONFIDENCE_COUNT)

    assert confidence_from(judged, MARGIN) == pytest.approx(2.0 - 0.5 / FULL)
    assert confidence_from(judged, 2.0) == 1.0
    assert confidence_from(judged, 0.0) == 0.0


def test_a_steady_room_earns_confidence_though_no_change_forecasts_it_better():
    judged = _judged(0.25, FULL_CONFIDENCE_COUNT, skill=1.0 - 0.25 / 0.15)

    assert confidence_from(judged, MARGIN) == 1.0
    assert recent_cap(judged, MARGIN) == 1.0


def test_a_fit_in_use_earns_confidence_by_how_confident_it_is():
    close = {"skill": _judged(0.3, 4 * FULL_CONFIDENCE_COUNT, skill=-0.5)}

    assert fit_confidence(close | {"confidence": "high"}, True, MARGIN) == 1.0
    assert fit_confidence(close | {"confidence": "medium"}, True, MARGIN) == 0.5
    assert fit_confidence(close | {"confidence": "low"}, True, MARGIN) == 0.0
    assert fit_confidence(close | {"confidence": "high"}, False, MARGIN) == 0.0
    assert fit_confidence(None, True, MARGIN) == 0.0
    far = {"skill": _judged(1.0, 4 * FULL_CONFIDENCE_COUNT), "confidence": "high"}
    assert fit_confidence(far, True, MARGIN) == 0.0


def test_the_last_days_forecasts_cap_confidence_at_what_their_error_earns():
    count = RECENT_MINIMUM_COUNT
    assert recent_cap(_judged(1.5 * FULL, count), MARGIN) == pytest.approx(0.5)
    assert recent_cap(_judged(0.1, count), MARGIN) == 1.0
    assert recent_cap(_judged(1.0, count), MARGIN) == 0.0
    assert recent_cap(_judged(1.0, count - 1), MARGIN) is None
    assert recent_cap(_judged(None, 0), MARGIN) is None


def test_the_cap_falls_at_once_and_rises_slowly():
    assert held_cap(0.8, None, START) == 0.8
    assert held_cap(None, (0.2, START), START + 3600) is None
    assert held_cap(0.1, (0.9, START), START + 3600) == 0.1
    assert held_cap(1.0, (0.0, START), START + 3600) == pytest.approx(CAP_RISE_PER_HOUR)
    assert held_cap(1.0, (0.0, START), START + 6 * 3600) == pytest.approx(
        6 * CAP_RISE_PER_HOUR
    )
    assert held_cap(0.3, (0.25, START), START + 6 * 3600) == 0.3


def test_a_cap_hovering_around_the_line_does_not_flap(monkeypatch):
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(learning_module, "fit_confidence", lambda *_: 1.0)
    errors = iter([FULL, FULL, FULL, 2 * FULL, FULL, FULL])
    monkeypatch.setattr(
        learning_module,
        "accuracy",
        lambda _rows: _judged(next(errors), FULL_CONFIDENCE_COUNT),
    )
    confidences = []
    for hour in range(3):
        learning.update_confidence(START + (30 + hour) * 3600)
        confidences.append(planning.regulator.confidence[0])

    assert confidences == [1.0, 0.0, pytest.approx(CAP_RISE_PER_HOUR)]


def test_a_fit_that_forecasts_badly_live_loses_its_confidence(monkeypatch):
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(learning_module, "fit_confidence", lambda *_: 0.8)
    monkeypatch.setattr(
        learning_module, "accuracy", lambda _rows: _judged(1.0, FULL_CONFIDENCE_COUNT)
    )

    judged = learning.update_confidence(START + 30 * 3600)

    assert judged["fit_confidence"] == 0.8
    assert judged["recent_cap"] == 0.0
    assert planning.regulator.confidence[0] == 0.0


def _erred(mean_abs, count):
    return [
        {"lead": 1, "count": count, "mean_abs": None if mean_abs is None else 0.1},
        {"lead": 6, "count": count, "mean_abs": mean_abs},
    ]


def test_the_margin_is_the_forecast_error_six_hours_ahead():
    assert margin_from([]) == DEFAULT_MARGIN
    assert margin_from(_erred(None, 0)) == DEFAULT_MARGIN
    assert margin_from(_erred(0.4, MARGIN_MINIMUM_COUNT - 1)) == DEFAULT_MARGIN
    assert margin_from(_erred(0.1, MARGIN_MINIMUM_COUNT)) == pytest.approx(0.1)
    assert margin_from(_erred(0.4, MARGIN_MINIMUM_COUNT)) == pytest.approx(0.4)
    assert margin_from(_erred(2.0, MARGIN_MINIMUM_COUNT)) == pytest.approx(2.0)


def test_judging_the_forecasts_tells_the_plan_the_margin(monkeypatch):
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(
        learning_module, "accuracy", lambda _rows: _erred(0.3, FULL_CONFIDENCE_COUNT)
    )

    judged = learning.update_confidence(START + 30 * 3600)

    assert judged["margin"] == pytest.approx(0.3)
    assert planning.regulator.margin == pytest.approx(0.3)


def test_confidence_is_judged_against_the_configured_comfort_band(monkeypatch):
    planning = FakePlanning()
    planning.regulator.apply_options(
        {"target_temperature": 22.0, "minimum_indoor_temperature": 19.0}
    )
    learning = HouseLearning(_steady_history(30), planning)
    monkeypatch.setattr(
        learning_module, "accuracy", lambda _rows: _judged(0.6, FULL_CONFIDENCE_COUNT)
    )

    judged = learning.update_confidence(START + 30 * 3600)

    assert judged["comfort_margin"] == 3.0
    assert judged["live_confidence"] == 1.0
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


class RecordingRegulator(MPCRegulator):
    def __init__(self) -> None:
        super().__init__()
        self.confidence = None
        self.margin = None

    def set_confidence(self, confidence, probe):
        super().set_confidence(confidence, probe)
        self.confidence = (confidence, probe)

    def set_margin(self, margin):
        super().set_margin(margin)
        self.margin = margin


class FakePlanning:
    def __init__(self) -> None:
        self.regulator = RecordingRegulator()
        self.sensors = Sensors()
        self.addon_detection = True
        self.applied = []
        self.electricity = []

    async def async_apply_fit(self, result):
        self.applied.append(result)

    async def async_apply_electricity(self, electricity):
        self.electricity.append(electricity)


def _steady_history(hours, told=lambda _quarter: -2.0, error=None):
    history = PlanHistory()
    for quarter in range(int(hours * 4)):
        history.record(
            START + quarter * 900,
            Sample(
                indoor=21.0,
                outdoor=-2.0,
                told=told(quarter),
                heat=100.0,
                price=None,
                paused=False,
            ),
            plan=None if error is None else [21.0 + error(quarter)] * 30,
            time_step=900,
        )
    return history


def test_a_house_told_the_same_all_along_is_probed():
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(12), planning)

    judged = learning.update_confidence(START + 12 * 3600)

    assert judged["swing"] == 0.0
    assert planning.regulator.confidence == (0.0, True)


def test_a_swing_that_ended_days_ago_does_not_stop_the_probe():
    planning = FakePlanning()
    history = _steady_history(
        5 * 24,
        told=lambda quarter: 8.0 if quarter < 2 * 96 and quarter % 2 else -2.0,
    )

    judged = HouseLearning(history, planning).update_confidence(START + 5 * 24 * 3600)

    assert judged["swing"] == 0.0
    assert planning.regulator.confidence[1] is True


def test_a_well_learned_house_is_not_probed():
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(12), planning)
    learning.result = {"confidence": "high"}

    judged = learning.update_confidence(START + 12 * 3600)

    assert judged["swing"] == 0.0
    assert planning.regulator.confidence[1] is False


def test_the_cap_reflects_only_the_last_days_forecasts():
    bad_from = 6 * 96 - 24
    history = _steady_history(
        7 * 24, error=lambda quarter: 2 * FULL if quarter >= bad_from else 0.0
    )

    judged = HouseLearning(history, FakePlanning()).update_confidence(
        START + 7 * 24 * 3600
    )

    assert judged["live_confidence"] == 1.0
    assert judged["recent_cap"] == pytest.approx(0.0)
    assert judged["confidence"] == pytest.approx(0.0)


@pytest.mark.parametrize(("live", "fitted"), [(0.2, 0.7), (0.7, 0.2)])
def test_the_larger_of_the_live_and_the_fitted_confidence_counts(
    monkeypatch, live, fitted
):
    planning = FakePlanning()
    monkeypatch.setattr(learning_module, "confidence_from", lambda *_: live)
    monkeypatch.setattr(learning_module, "fit_confidence", lambda *_: fitted)

    judged = HouseLearning(_steady_history(12), planning).update_confidence(
        START + 12 * 3600
    )

    assert judged["recent_cap"] is None
    assert planning.regulator.confidence[0] == 0.7


async def test_too_little_history_is_not_fitted(hass, monkeypatch):
    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(12), planning)

    result = await learning.async_refresh(hass)

    assert result["status"] == "not_enough_data"
    assert planning.applied == []
    assert learning.result is result


async def test_each_fit_looks_for_the_daily_pattern_in_local_time(hass, monkeypatch):
    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    monkeypatch.setattr(
        learning_module, "identify", lambda *_args, **_options: {"status": "ok"}
    )
    monkeypatch.setattr(
        learning_module,
        "with_daily",
        lambda result, rows, zone: result | {"daily": (len(rows), zone)},
    )
    planning = FakePlanning()
    planning.regulator.house.zone = ZoneInfo("Europe/Stockholm")
    learning = HouseLearning(_steady_history(12), planning)

    result = await learning.async_refresh(hass)

    assert result["daily"][0] > 0
    assert result["daily"][1] == ZoneInfo("Europe/Stockholm")
    assert planning.applied == [result]


async def test_with_a_meter_the_electricity_is_fitted_too(hass, monkeypatch):
    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    planning = FakePlanning()
    planning.sensors = Sensors(power=("sensor.meter",))
    learning = HouseLearning(_steady_history(12), planning)

    await learning.async_refresh(hass)

    (electricity,) = planning.electricity
    assert electricity.source == "assumed"


def _heating_history(hours):
    history = PlanHistory()
    recorded = {}
    for quarter in range(int(hours * 4)):
        at = START + quarter * 900
        supply = 28.0 + (quarter * 7) % 12
        history.record_supply(at, supply)
        history.record(
            at,
            Sample(
                indoor=21.0,
                outdoor=-2.0,
                told=-2.0,
                heat=100.0,
                price=None,
                paused=False,
                emitter=27.0,
            ),
            plan=None,
            time_step=900,
        )
        recorded[int(at)] = (300.0 + 250.0 * (supply - 27.0)) / 4000.0
    return history, recorded


async def test_power_the_recorder_kept_teaches_the_electricity(hass, monkeypatch):
    monkeypatch.setattr("time.time", lambda: START + 30 * 3600)
    planning = FakePlanning()
    planning.sensors = Sensors(power=("sensor.meter",))
    history, recorded = _heating_history(30)
    without = HouseLearning(history, planning)
    learning = HouseLearning(
        history, planning, recorded=lambda: RecordedPower(energy=recorded)
    )

    await without.async_refit_electricity(hass)
    await learning.async_refit_electricity(hass)

    unmetered, metered = planning.electricity
    assert unmetered.source == "assumed"
    assert metered.source == "scaled"
    assert metered.count >= 96


async def test_the_electricity_fit_is_told_of_the_heaters_and_the_search(
    hass, monkeypatch
):
    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    asked = []

    def fit(rows, water, curve, addon):
        asked.append((addon.heaters, addon.detect))
        assert addon.known is planning.regulator.house.electricity
        return Electricity()

    monkeypatch.setattr(learning_module, "fit_electricity", fit)
    planning = FakePlanning()
    planning.sensors = Sensors(power=("sensor.meter",))
    learning = HouseLearning(_steady_history(12), planning)

    await learning.async_refit_electricity(hass)
    planning.sensors = Sensors(
        power=("sensor.meter",), addon=("switch.one", "switch.two")
    )
    planning.addon_detection = False
    await learning.async_refit_electricity(hass)

    assert asked == [(0, True), (2, False)]


class Swap:
    def __init__(self, monkeypatch, sensors, during):
        self.planning = FakePlanning()
        self.planning.sensors = Sensors(power=("sensor.old_meter",))
        self.recorded = RecordedPower(energy={int(START): 3.0})
        self.learning = HouseLearning(
            _steady_history(12), self.planning, recorded=lambda: self.recorded
        )
        self.fitted = []
        self._sensors = sensors
        monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
        for name in ("identify", "fit_electricity"):
            monkeypatch.setattr(learning_module, name, self._step(name, name == during))

    def _step(self, name, swaps):
        def step(rows, *_args, **_options):
            if name == "fit_electricity":
                self.fitted.append(max(row["power"] or 0.0 for row in rows))
            if swaps and self.recorded.energy:
                self.planning.sensors = self._sensors
                self.recorded = RecordedPower()
            if name == "identify":
                return {"status": "failed"}
            return Electricity(source="measured", watts=self.fitted[-1])

        return step


@pytest.mark.parametrize(
    ("during", "fitted"),
    [("identify", [0.0]), ("fit_electricity", [12000.0, 0.0])],
)
async def test_a_meter_changed_during_a_fit_is_fitted_on_its_own_power(
    hass, monkeypatch, during, fitted
):
    swap = Swap(monkeypatch, Sensors(power=("sensor.new_meter",)), during)

    await swap.learning.async_refresh(hass)

    assert swap.fitted == fitted
    assert [found.watts for found in swap.planning.electricity] == [0.0]


@pytest.mark.parametrize("during", ["identify", "fit_electricity"])
@pytest.mark.parametrize(
    "change",
    [
        {"supply": "sensor.new_supply"},
        {"return_water": "sensor.new_return"},
        {"setpoint": "sensor.new_setpoint"},
        {"tank": "sensor.new_tank"},
        {"compressor": "sensor.new_compressor"},
        {"addon": ("switch.new_addon",)},
        {"addon_detection": False},
    ],
)
async def test_a_setup_changed_during_a_fit_is_fitted_again(
    hass, monkeypatch, during, change
):
    planning = FakePlanning()
    planning.sensors = Sensors(power=("sensor.meter",))
    calls = []

    def step(name, found):
        def run(*_args, **_options):
            calls.append(name)
            if name == during and calls.count(name) == 1:
                sensors = {k: v for k, v in change.items() if k != "addon_detection"}
                planning.sensors = replace(planning.sensors, **sensors)
                planning.addon_detection = change.get("addon_detection", True)
            return found(calls.count(name))

        return run

    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    monkeypatch.setattr(
        learning_module,
        "identify",
        step("identify", lambda count: {"status": "ok", "fit": count}),
    )
    monkeypatch.setattr(learning_module, "with_daily", lambda found, *_args: found)
    monkeypatch.setattr(
        learning_module,
        "fit_electricity",
        step(
            "fit_electricity",
            lambda count: Electricity(source="measured", watts=float(count)),
        ),
    )
    learning = HouseLearning(_steady_history(12), planning)

    result = await learning.async_refresh(hass)

    last = {"identify": 1, "fit_electricity": 1} | {during: 2}
    assert [calls.count(name) for name in last] == list(last.values())
    assert [found["fit"] for found in planning.applied] == [last["identify"]]
    assert learning.result is result
    assert result["fit"] == last["identify"]
    assert [found.watts for found in planning.electricity] == [last["fit_electricity"]]


async def test_other_sensors_changed_during_a_fit_do_not_repeat_it(hass, monkeypatch):
    planning = FakePlanning()
    calls = []

    def identified(*_args, **_options):
        calls.append(planning.sensors)
        planning.sensors = replace(
            planning.sensors, indoor=("sensor.room",), weather="weather.home"
        )
        return {"status": "failed"}

    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    monkeypatch.setattr(learning_module, "identify", identified)

    await HouseLearning(_steady_history(12), planning).async_refresh(hass)

    assert len(calls) == 1


@pytest.mark.parametrize("during", ["identify", "fit_electricity"])
async def test_a_meter_removed_during_a_fit_leaves_no_electricity(
    hass, monkeypatch, during
):
    swap = Swap(monkeypatch, Sensors(), during)

    await swap.learning.async_refresh(hass)

    assert swap.planning.electricity == []


def _stopped_history(hours, stopped):
    history = PlanHistory()
    for quarter in range(int(hours * 4)):
        at = START + quarter * 900
        stands = quarter in stopped
        history.record_return(at, 22.0 if stands else 38.0)
        history.record_power(at, 10.0 if stands else 2000.0 + quarter)
        history.record(
            at,
            Sample(
                indoor=21.0,
                outdoor=-2.0,
                told=-2.0,
                heat=100.0,
                price=None,
                paused=False,
            ),
        )
    return history


async def test_the_fits_get_the_chosen_water_their_curves_and_no_stops(
    hass, monkeypatch
):
    monkeypatch.setattr("time.time", lambda: START + 30 * 3600)
    asked = {}

    def identify(rows, curve, *, start):
        asked["house"] = (rows, curve, start)
        return {"status": "failed"}

    def fit(rows, water, curve, _addon):
        asked["electricity"] = (rows, water, curve)
        return Electricity()

    monkeypatch.setattr(learning_module, "identify", identify)
    monkeypatch.setattr(learning_module, "fit_electricity", fit)
    planning = FakePlanning()
    planning.sensors = Sensors(return_water="sensor.return", power=("sensor.meter",))
    regulator = planning.regulator
    house = regulator.house
    house.fitted = HouseParameters(0.1, 0.2, 0.5, 0.06)
    house.fitted_curve = SupplyCurve(-0.5, 37.0, "measured")
    house.curve_correction = 1.0
    stopped = range(60, 76)

    await HouseLearning(_stopped_history(30, stopped), planning).async_refresh(hass)

    rows, curve, start = asked["house"]
    assert curve == regulator.settings.curve
    assert start == house.fitted
    measured = [row for row in rows if row["return"] is not None]
    assert len(measured) == 30 * 4
    assert all(row["supply"] == row["return"] for row in measured)
    assert [row["power"] for row in measured[60:76]] == [10.0] * 16

    rows, water, curve = asked["electricity"]
    assert water == house.fitted.water
    assert curve == SupplyCurve(-0.5, 38.0, "measured")
    measured = [row for row in rows if row["return"] is not None]
    assert [index for index, row in enumerate(measured) if row["power"] is None] == (
        list(stopped)
    )
    assert all(row["supply"] == row["return"] for row in measured)


async def test_without_a_meter_no_electricity_is_fitted(hass, monkeypatch):
    monkeypatch.setattr("time.time", lambda: START + 12 * 3600)
    planning = FakePlanning()
    learning = HouseLearning(_steady_history(12), planning)

    await learning.async_refresh(hass)

    assert planning.electricity == []


def test_progress_counts_the_history_and_the_forecasts_against_their_goals():
    learning = HouseLearning(_steady_history(12), FakePlanning())

    learning.update_confidence(START + 12 * 3600)
    progress = learning.progress(START + 12 * 3600)

    assert progress["history_hours"] == pytest.approx(12.0)
    assert progress["history_needed"] == 24.0
    assert progress["swing"] == 0.0
    assert progress["forecasts"] == 0
    assert progress["forecasts_needed"] == FULL_CONFIDENCE_COUNT
    assert progress["error"] is None
    assert progress["error_needed"] == pytest.approx(FULL)
    assert progress["next_fit_at"] is None


def test_the_next_fit_is_shortly_after_a_start_and_then_every_six_hours():
    learning = HouseLearning(_steady_history(1), FakePlanning())
    learning._started = START

    assert learning.next_fit_at(START + 10) == START + 300
    learning.result = {"status": "not_enough_data"}
    assert learning.next_fit_at(START + 400) == START + 6 * 3600
    assert learning.next_fit_at(START + 7 * 3600) == START + 12 * 3600
