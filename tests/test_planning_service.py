from datetime import UTC, datetime
from itertools import pairwise

import pytest

from custom_components.kompromiss import const
from custom_components.kompromiss.error import PriceError, WeatherError
from custom_components.kompromiss.models import (
    ElectricityPriceData,
    EntityReading,
    ForecastPoint,
    OutputCommand,
    OutputSource,
    PriceProvider,
    PriceSource,
)
from custom_components.kompromiss.regulator.efficiency import Electricity
from custom_components.kompromiss.services.planning import (
    TOLD_KEPT,
    PlanningService,
    kept_told,
)
from custom_components.kompromiss.services.price_feed import NO_PRICES
from custom_components.kompromiss.services.reported import PERSIST, ReportedStatus
from custom_components.kompromiss.services.sensors import Sensors
from custom_components.kompromiss.services.stuck import CURVE_FOR, WATER_AFTER
from custom_components.kompromiss.services.supply import SupplyStatus
from tests.helpers import FakeSources

OUTDOOR = "sensor.outdoor"
INDOOR = "sensor.indoor"
OPTIONS = {const.PREDICTION_HORIZON: 8, const.LEARNING_GATE: False}
PRICES = [ElectricityPriceData("", "", 1.0)] * 32


class FakeEntities:
    def __init__(self, **values: float | None) -> None:
        self.values = {f"sensor.{name}": value for name, value in values.items()}

    def value(self, entity_id: str | None) -> float | None:
        return self.values.get(entity_id) if entity_id else None

    def watts(self, entity_id: str | None) -> float | None:
        return self.value(entity_id)

    def reading(self, entity_id: str | None) -> EntityReading | None:
        if entity_id not in self.values:
            return None
        value = self.values[entity_id]
        state = "unknown" if value is None else str(value)
        return EntityReading(entity_id, entity_id.title(), state, value)

    def compressor_reading(self, entity_id: str | None) -> float | None:
        return self.value(entity_id)


class FakePrices:
    def __init__(
        self, prices: list[ElectricityPriceData], error: str | None = None
    ) -> None:
        self.prices = prices
        self.error = error
        self.calls = 0

    def sources(self) -> list[PriceSource]:
        return [PriceSource("nordpool:SE3", PriceProvider.NORD_POOL, "SE3", "SEK")]

    def source(self, source_id: str | None) -> PriceSource | None:
        return next((s for s in self.sources() if s.id == source_id), None)

    async def async_next_24h(
        self, source_id: str | None = None
    ) -> list[ElectricityPriceData]:
        self.calls += 1
        if self.error:
            raise PriceError(self.error)
        return self.prices


class FakeWeather:
    def __init__(self, points: list[ForecastPoint] | None = None) -> None:
        self.points = points or []
        self.calls = 0

    async def async_hourly(self, entity_id: str) -> list[ForecastPoint]:
        self.calls += 1
        if not self.points:
            raise WeatherError(f"{entity_id} has no hourly forecast")
        return self.points


class FakeLearnedModel:
    def __init__(self, saved: dict | None = None) -> None:
        self.saved = saved
        self.writes = 0

    async def async_load(self) -> dict | None:
        return self.saved

    async def async_save(self, learned: dict) -> None:
        self.saved = learned
        self.writes += 1


class Clock:
    def __init__(self) -> None:
        self.now = 1_000_000.0

    def __call__(self) -> float:
        return self.now


def _service(
    entities: FakeEntities,
    prices: FakePrices | None = None,
    indoor: list[str] | None = None,
    clock: Clock | None = None,
    weather: FakeWeather | None = None,
    learned_model: FakeLearnedModel | None = None,
    **options,
) -> PlanningService:
    sources = FakeSources(
        entities,
        prices or FakePrices(PRICES),
        weather or FakeWeather(),
        learned_model or FakeLearnedModel(),
    )
    sensors = Sensors(
        outdoor=(OUTDOOR,), indoor=(INDOOR,) if indoor is None else tuple(indoor)
    )
    service = PlanningService(sources, sensors, clock=clock or Clock())
    service.apply_options(OPTIONS | options)
    return service


def _steps(service: PlanningService, loaded: bool = True) -> dict[str, dict]:
    return {step["step"]: step for step in service.readiness(loaded)}


async def test_a_plan_is_sent_to_the_heat_pump():
    clock = Clock()
    service = _service(FakeEntities(outdoor=-2.0, indoor=20.5), clock=clock)

    command = await service.async_plan()

    first = service.plan.sent[0]
    assert command == OutputCommand(float(first), OutputSource.PLAN)
    assert service.planned == command.value
    assert service.solved_at == clock.now
    assert len(service.plan.indoor) == 8
    assert all(step["status"] == "done" for step in _steps(service).values())


async def test_without_an_indoor_reading_the_heat_pump_gets_the_real_outdoor():
    service = _service(FakeEntities(outdoor=-2.0, indoor=None))

    command = await service.async_plan()

    assert command == OutputCommand(-2.0, OutputSource.FALLBACK)
    assert service.planned is None
    assert service.solved_at is None
    assert _steps(service)["indoor_sensor"]["status"] == "waiting"


async def test_a_sensor_that_never_appears_fails_once_everything_has_loaded():
    service = _service(FakeEntities(outdoor=-2.0))
    await service.async_plan()

    assert _steps(service, loaded=False)["indoor_sensor"]["status"] == "waiting"
    assert _steps(service, loaded=True)["indoor_sensor"]["status"] == "failed"


def test_with_one_sensor_missing_the_one_still_starting_is_waited_for():
    service = _service(
        FakeEntities(outdoor=-2.0, bed=None), indoor=["sensor.gone", "sensor.bed"]
    )

    step = _steps(service)["indoor_sensor"]

    assert (step["status"], step["entity_id"]) == ("waiting", "sensor.bed")


async def test_without_an_outdoor_reading_nothing_is_sent():
    service = _service(FakeEntities(indoor=20.5))

    assert await service.async_plan() == OutputCommand(None, OutputSource.FALLBACK)


async def test_paused_it_still_plans_but_hands_the_heat_pump_back():
    service = _service(FakeEntities(outdoor=-2.0, indoor=20.5))
    service.enabled = False

    command = await service.async_plan()

    assert command == OutputCommand(-2.0, OutputSource.FALLBACK)
    assert service.solved_at is not None
    assert not service.enabled
    assert service.handed_back


async def test_the_plan_follows_the_median_indoor_reading():
    entities = FakeEntities(outdoor=-2.0, hall=20.0, kitchen=21.0, sauna=25.0)
    service = _service(
        entities, indoor=["sensor.hall", "sensor.kitchen", "sensor.sauna"]
    )

    await service.async_plan()

    assert service.readings.indoor == 21.0
    assert {
        sensor["entity_id"]: sensor["outlier"]
        for sensor in service.thermometers.indoor_sensors()
    } == {
        "sensor.hall": None,
        "sensor.kitchen": None,
        "sensor.sauna": "warmer",
    }


async def test_without_prices_it_plans_for_comfort_until_they_come():
    prices = FakePrices(PRICES, error="Nord Pool is down")
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        prices,
        **{const.ELECTRICITY_PRICE_ENABLED: True},
    )

    assert (await service.async_plan()).source is OutputSource.PLAN
    assert service.plan.priced is False
    assert _steps(service)["prices"]["status"] == "failed"
    assert _steps(service)["prices"]["error"] == "Nord Pool is down"
    assert _steps(service)["plan"]["status"] == "done"
    assert prices.calls == 1

    prices.error = None
    assert (await service.async_plan()).source is OutputSource.PLAN
    assert prices.calls == 2
    assert service.plan.priced is True
    assert _steps(service)["prices"]["status"] == "done"


async def test_without_prices_the_plan_is_the_one_without_price_control():
    unpriced = _service(
        FakeEntities(outdoor=-2.0, indoor=20.0),
        FakePrices([]),
        **{const.ELECTRICITY_PRICE_ENABLED: True},
    )
    plain = _service(FakeEntities(outdoor=-2.0, indoor=20.0))

    assert await unpriced.async_plan() == await plain.async_plan()
    assert unpriced.plan.sent == plain.plan.sent


async def test_with_prices_the_plan_follows_them():
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        **{const.ELECTRICITY_PRICE_ENABLED: True},
    )

    assert (await service.async_plan()).source is OutputSource.PLAN
    assert service.plan.priced is True
    assert len(service.plan.indoor) == 8


async def test_prices_are_fetched_again_only_when_they_are_old():
    clock = Clock()
    prices = FakePrices(PRICES)
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        prices,
        clock=clock,
        **{const.ELECTRICITY_PRICE_ENABLED: True},
    )

    await service.async_plan()
    await service.async_plan()
    assert prices.calls == 1

    clock.now += const.ELECTRICITY_PRICE_UPDATE_INTERVAL
    await service.async_plan()
    assert prices.calls == 2


async def test_a_failed_fetch_keeps_the_prices_and_tries_again_soon():
    clock = Clock()
    prices = FakePrices(PRICES)
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        prices,
        clock=clock,
        **{const.ELECTRICITY_PRICE_ENABLED: True},
    )
    await service.async_plan()
    started = clock.now

    prices.error = "Tibber did not answer"
    clock.now += const.ELECTRICITY_PRICE_UPDATE_INTERVAL
    failed = clock.now
    await service.async_plan()
    assert prices.calls == 2
    assert service.plan.priced is True
    assert service.prices.failing_since == failed
    assert service.prices.error == "Tibber did not answer"
    assert _steps(service)["prices"]["status"] == "done"

    clock.now += const.ELECTRICITY_PRICE_RETRY_INTERVAL - 1
    await service.async_plan()
    assert prices.calls == 2

    clock.now += 1
    await service.async_plan()
    assert prices.calls == 3
    assert service.prices.failing_since == failed

    prices.error = None
    clock.now += const.ELECTRICITY_PRICE_RETRY_INTERVAL
    await service.async_plan()
    assert prices.calls == 4
    assert service.prices.failing_since is None
    assert service.prices.error is None
    assert clock.now > started


async def test_an_empty_answer_is_a_failure_that_keeps_the_prices():
    clock = Clock()
    prices = FakePrices(PRICES)
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        prices,
        clock=clock,
        **{const.ELECTRICITY_PRICE_ENABLED: True},
    )
    await service.async_plan()

    prices.prices = []
    clock.now += const.ELECTRICITY_PRICE_UPDATE_INTERVAL
    await service.async_plan()
    assert service.plan.priced is True
    assert service.prices.failing_since == clock.now
    assert service.prices.error == NO_PRICES


def test_options_choose_which_entities_are_watched():
    service = _service(FakeEntities())

    service.apply_options(
        {
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.HEATING_SETPOINT_SENSOR: "sensor.setpoint",
            const.REPORTED_TEMPERATURE_SENSOR: "sensor.reported",
        }
    )

    assert service.sensors == Sensors(
        outdoor=(OUTDOOR,),
        indoor=(INDOOR,),
        supply="sensor.supply",
        reported="sensor.reported",
        setpoint="sensor.setpoint",
    )


async def test_the_supply_water_between_plans_reaches_the_regulator():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=36.0)
    service = _service(
        entities, clock=clock, **{const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply"}
    )
    await service.async_plan()
    assert service.inputs.delivery.supply is None
    for minute in range(15):
        clock.now += 60.0
        entities.values["sensor.supply"] = 36.0 + (minute % 2)
        service.update_supply()

    await service.async_plan()

    assert service.inputs.delivery.supply == pytest.approx(36.0 + 7 / 15, abs=0.05)
    assert service.inputs.delivery.trusted


async def test_the_heat_pump_setpoint_between_plans_reaches_the_regulator():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=36.0)
    entities.values["sensor.setpoint"] = 38.0
    service = _service(
        entities,
        clock=clock,
        **{
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.HEATING_SETPOINT_SENSOR: "sensor.setpoint",
        },
    )
    await service.async_plan()
    for minute in range(15):
        clock.now += 60.0
        entities.values["sensor.supply"] = 30.0 if minute % 3 else 44.0
        service.update_supply()

    await service.async_plan()

    assert service.inputs.delivery.setpoint == pytest.approx(38.0)


async def test_hot_water_is_not_taken_for_space_heating():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=36.0)
    service = _service(
        entities, clock=clock, **{const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply"}
    )
    await service.async_plan()
    for minute in range(15):
        clock.now += 60.0
        entities.values["sensor.supply"] = 60.0 if minute < 5 else 36.0
        service.update_supply()

    await service.async_plan()

    assert not service.inputs.delivery.trusted
    assert service.inputs.delivery.supply == pytest.approx(36.0)
    assert service.inputs.delivery.hot_water == pytest.approx(5 / 15)


async def test_until_confident_the_plan_stays_near_the_real_outdoor_temperature():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=17.0)
    service = _service(entities, clock=clock, **{const.LEARNING_GATE: True})
    await service.async_plan()
    commands = await _plan_every_quarter(service, clock, 8)

    assert all(-2.0 - 6.0 - 1e-6 <= c.value <= -2.0 + 6.0 + 1e-6 for c in commands)
    assert service.regulator.learning()["authority"] == pytest.approx(6.0)

    service.regulator.set_confidence(1.0, probe=False)
    commands = await _plan_every_quarter(service, clock, 4)
    assert commands[-1].value < -2.0 - 6.0 - 1e-6
    assert service.regulator.learning()["authority"] is None


async def test_the_supply_is_judged_against_the_reported_setpoint():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=50.0, setpoint=51.0)
    service = _service(
        entities,
        clock=clock,
        **{
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.HEATING_SETPOINT_SENSOR: "sensor.setpoint",
        },
    )
    await service.async_plan()

    assert service.instruments.setpoint == 51.0
    assert service.water.supply.expected == pytest.approx(51.0)

    service.apply_options({const.HEATING_SETPOINT_SENSOR: ""})
    assert service.instruments.setpoint is None
    assert service.water.supply.expected is None


async def test_while_paused_the_supply_is_judged_against_the_real_outdoor():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=17.0)
    service = _service(
        entities,
        clock=clock,
        **{
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.OUTDOOR_RAMP_LIMIT: 50.0,
        },
    )
    curve = service.regulator.base_curve
    entities.values["sensor.supply"] = float(curve(-2.0))
    service.enabled = False
    await service.async_plan()
    assert float(curve(service.plan.sent[0])) > float(curve(-2.0)) + 5.0

    for _ in range(60):
        clock.now += 60.0
        service.update_supply()

    assert service.water.supply_status(clock.now) is SupplyStatus.FOLLOWING


async def test_the_setpoint_is_checked_against_what_the_heat_pump_reports():
    clock = Clock()
    entities = FakeEntities(outdoor=-20.0, indoor=20.5)
    service = _service(
        entities,
        clock=clock,
        **{
            const.HEATING_SETPOINT_SENSOR: "sensor.setpoint",
            const.REPORTED_TEMPERATURE_SENSOR: "sensor.reported",
        },
    )
    service.regulator.house.apply_fit(
        {"supply_curve": {"slope": -0.5, "intercept": 30.0, "source": "setpoint"}}
    )
    await service.async_plan()
    assert service.told < -10.0

    for reported, setpoint in ((-2.0, 31.0), (6.0, 27.0), (-2.0, 27.0)):
        clock.now += 60.0
        entities.values["sensor.reported"] = reported
        entities.values["sensor.setpoint"] = setpoint
        service.update_checks()
    assert service.stuck.found(clock.now, service.sensors) == []

    clock.now += CURVE_FOR
    assert service.stuck.found(clock.now, service.sensors) == ["sensor.setpoint"]


def test_another_compressor_sensor_restarts_the_check_for_stuck_sensors():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=40.0)
    service = _service(
        entities,
        clock=clock,
        **{
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.COMPRESSOR_SENSOR: "sensor.first",
        },
    )
    service.take_readings()
    for step in range(7):
        entities.values["sensor.first"] = float(step % 2)
        service.update_checks()
        clock.now += WATER_AFTER / 6
    assert service.stuck.found(clock.now, service.sensors) == ["sensor.supply"]

    service.apply_options({const.COMPRESSOR_SENSOR: "sensor.second"})

    assert service.stuck.found(clock.now, service.sensors) == []


async def test_another_compressor_sensor_forgets_what_the_old_one_taught():
    learned = FakeLearnedModel()
    speed = {const.COMPRESSOR_SENSOR: "sensor.speed"}
    first = _service(FakeEntities(), learned_model=learned, **speed)
    first.regulator.house.compressor.apply(
        {"used": True, "weight": 1.0, "scale": 3200.0, "share": 0.5}, used=True
    )
    learned.saved = first.regulator.house.saved()
    service = _service(FakeEntities(), learned_model=learned, **speed)
    await service.async_restore()
    compressor = service.regulator.house.compressor
    assert (compressor.weight, compressor.scale) == (1.0, 3200.0)

    service.apply_options({const.COMPRESSOR_SENSOR: "sensor.switch"})

    assert (compressor.weight, compressor.scale) == (0.0, 1.0)


def test_a_heat_pump_that_reports_another_temperature_is_noticed():
    clock = Clock()
    entities = FakeEntities(reported=5.0)
    service = _service(
        entities, clock=clock, **{const.REPORTED_TEMPERATURE_SENSOR: "sensor.reported"}
    )

    assert service.update_reported(expected=-3.0)
    assert not service.update_reported(expected=-3.0)
    assert service.reported.status(clock.now) is ReportedStatus.WAITING

    clock.now += PERSIST
    assert service.reported.status(clock.now) is ReportedStatus.DIFFERS


async def test_the_plan_follows_the_weather_forecast_when_there_is_one():
    clock = Clock()
    points = [
        ForecastPoint(clock.now + hour * 3600, -2.0 - 4 * hour) for hour in range(6)
    ]
    weather = FakeWeather(points)
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        clock=clock,
        weather=weather,
        **{const.WEATHER_ENTITY: "weather.home"},
    )

    await service.async_plan()
    await service.async_plan()

    assert weather.calls == 1
    assert service.inputs.forecast == tuple(points)
    outdoor = service.plan.outdoor
    assert outdoor[-1] < outdoor[0]
    assert service.sensors.weather == "weather.home"

    service.weather.invalidate()
    await service.async_plan()
    assert weather.calls == 2


async def test_a_missing_forecast_does_not_stop_the_plan():
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        **{const.WEATHER_ENTITY: "weather.home"},
    )

    assert (await service.async_plan()).source is OutputSource.PLAN
    assert service.inputs.forecast == ()
    assert service.weather.status()["error"] == "weather.home has no hourly forecast"


async def test_what_was_learned_is_restored_saved_now_and_then_and_cleared():
    entities = FakeEntities(outdoor=-2.0, indoor=20.5)
    clock = Clock()
    first = FakeLearnedModel()
    service = _service(entities, learned_model=first, clock=clock)
    await service.async_plan()
    clock.now += 60
    await service.async_plan()
    assert first.writes == 1
    assert first.saved["version"] == 3
    assert first.saved["filter"] is not None

    fitted = {
        "water": 0.1,
        "emitter_room": 0.2,
        "room_emitter": 0.5,
        "room_outdoor": 0.06,
    }
    store = FakeLearnedModel(
        first.saved
        | {
            "parameters": fitted,
            "supply_curve": {
                "slope": -0.5,
                "intercept": 33.0,
                "source": "measured",
                "count": 40,
                "residual": 0.4,
            },
        }
    )
    service = _service(entities, learned_model=store, clock=clock)
    await service.async_restore()
    assert service.water.supply.curve == (-0.5, 33.0)
    await service.async_plan()
    learning = service.regulator.learning()
    assert learning["fitted"]
    assert learning["parameters"] == fitted
    assert learning["supply_curve"]["source"] == "measured"

    await service.async_clear_learned()
    assert not service.regulator.learning()["fitted"]
    assert store.saved["parameters"] is None
    assert store.saved["supply_curve"] is None


@pytest.mark.parametrize(
    ("saved", "kept"),
    [
        ([999_400.0, 7.5], (999_400.0, 7.5)),
        ([1_000_000.0 - TOLD_KEPT, 7.5], (1_000_000.0 - TOLD_KEPT, 7.5)),
        ([1_000_000.0 - TOLD_KEPT - 1, 7.5], None),
        ([1_000_060.0, 7.5], None),
        ([999_400.0, float("nan")], None),
        ([999_400.0], None),
        (["soon", 7.5], None),
        (None, None),
    ],
)
def test_only_a_recent_told_temperature_is_kept(saved, kept):
    assert kept_told(saved, 1_000_000.0) == kept


async def test_the_told_temperature_is_restored_with_what_was_learned():
    entities = FakeEntities(outdoor=-2.0, indoor=20.5)
    clock = Clock()
    store = FakeLearnedModel()
    first = _service(entities, learned_model=store, clock=clock)
    await first.async_plan()
    await first.async_store_told()

    clock.now += 120
    second = _service(entities, learned_model=store, clock=clock)
    await second.async_restore()

    assert store.saved["told"] == [clock.now - 120, first.told]
    assert second.told == first.told


async def test_prices_for_quarters_that_are_over_are_dropped_before_planning():
    clock = Clock()
    start = clock.now - clock.now % 900

    def iso(moment: float) -> str:
        return datetime.fromtimestamp(moment, UTC).isoformat()

    prices = FakePrices(
        [
            ElectricityPriceData(
                iso(start + 900 * step), iso(start + 900 * (step + 1)), float(step)
            )
            for step in range(40)
        ]
    )
    service = _service(
        FakeEntities(outdoor=-2.0, indoor=20.5),
        prices,
        clock=clock,
        **{const.ELECTRICITY_PRICE_ENABLED: True},
    )

    await service.async_plan()
    assert service.inputs.prices[0].price == 0.0

    clock.now += 3 * 900
    await service.async_plan()
    assert prices.calls == 1
    assert service.inputs.prices[0].price == 3.0


async def test_a_short_outdoor_dropout_plans_on_with_the_last_reading():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5)
    service = _service(entities, clock=clock)
    await service.async_plan()

    entities.values[OUTDOOR] = None
    clock.now += const.SENSOR_GRACE_PERIOD / 2

    assert (await service.async_plan()).source is OutputSource.PLAN
    assert service.readings.outdoor == -2.0
    assert service.fallback() == OutputCommand(-2.0, OutputSource.FALLBACK)


async def test_a_short_dropout_of_a_lone_indoor_sensor_plans_on():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5)
    service = _service(entities, clock=clock)
    await service.async_plan()

    entities.values[INDOOR] = None
    clock.now += const.SENSOR_GRACE_PERIOD / 2

    assert (await service.async_plan()).source is OutputSource.PLAN
    assert service.readings.indoor == 20.5


async def _plan_every_quarter(service: PlanningService, clock: Clock, quarters: int):
    commands = []
    for _ in range(quarters):
        clock.now += 900
        commands.append(await service.async_plan())
    return commands


async def test_a_long_indoor_outage_hands_back_within_the_ramp_limit():
    clock = Clock()
    entities = FakeEntities(outdoor=-15.0, indoor=23.0)
    service = _service(entities, clock=clock)
    await service.async_plan()
    planned = (await _plan_every_quarter(service, clock, 4))[-1].value
    assert planned - -15.0 > 2 * const.DEFAULT_OUTDOOR_RAMP_LIMIT

    entities.values[INDOOR] = None
    commands = await _plan_every_quarter(service, clock, 12)

    held = const.SENSOR_GRACE_PERIOD // 900
    assert all(c.source is OutputSource.PLAN for c in commands[:held])
    assert all(c.source is OutputSource.FALLBACK for c in commands[held:])
    told = [planned, *(c.value for c in commands)]
    moves = [later - earlier for earlier, later in pairwise(told)]
    assert all(abs(move) <= const.DEFAULT_OUTDOOR_RAMP_LIMIT + 1e-6 for move in moves)
    assert commands[held].value == pytest.approx(
        told[held] - const.DEFAULT_OUTDOOR_RAMP_LIMIT
    )
    assert commands[-1] == OutputCommand(-15.0, OutputSource.FALLBACK)
    assert service.told == -15.0


async def test_a_long_outdoor_outage_leaves_the_device_to_its_safety_timer():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5)
    service = _service(entities, clock=clock)
    await service.async_plan()

    entities.values[OUTDOOR] = None
    clock.now += const.SENSOR_GRACE_PERIOD + 1

    assert await service.async_plan() == OutputCommand(None, OutputSource.FALLBACK)
    assert service.fallback() == OutputCommand(None, OutputSource.FALLBACK)
    assert service.told is None


async def test_pausing_hands_the_heat_pump_back_at_once():
    entities = FakeEntities(outdoor=-15.0, indoor=23.0)
    service = _service(entities)
    await service.async_plan()

    service.enabled = False

    assert await service.async_plan() == OutputCommand(-15.0, OutputSource.FALLBACK)


async def test_one_of_several_indoor_sensors_dropping_out_moves_the_median():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, hall=20.0, kitchen=21.0, sauna=25.0)
    service = _service(
        entities, indoor=["sensor.hall", "sensor.kitchen", "sensor.sauna"], clock=clock
    )
    await service.async_plan()
    assert service.readings.indoor == 21.0

    entities.values["sensor.kitchen"] = None
    clock.now += 60
    await service.async_plan()
    assert service.readings.indoor == 22.5
    assert {
        s["entity_id"]: s["value"] for s in service.thermometers.indoor_sensors()
    } == {
        "sensor.hall": 20.0,
        "sensor.kitchen": None,
        "sensor.sauna": 25.0,
    }


async def test_replans_within_a_step_move_no_faster_than_the_ramp_limit():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=18.0)
    service = _service(entities, clock=clock)
    limit = const.DEFAULT_OUTDOOR_RAMP_LIMIT

    told = [(await service.async_plan()).value]
    assert told[0] == pytest.approx(-2.0 - limit, abs=1e-4)
    for minute in range(15):
        clock.now += 60
        entities.values[INDOOR] = 18.0 - minute * 0.01
        command = await service.async_plan()
        assert command.source is OutputSource.PLAN
        told.append(command.value)

    moves = [later - earlier for earlier, later in pairwise(told)]
    assert all(abs(move) <= limit * 60 / 900 + 1e-4 for move in moves)
    assert told[-1] == pytest.approx(told[0] - limit, abs=1e-3)


async def test_resuming_after_a_pause_ramps_from_the_real_outdoor_temperature():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=18.0)
    service = _service(entities, clock=clock)
    await service.async_plan()

    service.enabled = False
    assert (await service.async_plan()).value == -2.0

    clock.now += 300
    service.enabled = True
    command = await service.async_plan()

    assert command.source is OutputSource.PLAN
    reach = const.DEFAULT_OUTDOOR_RAMP_LIMIT * 300 / 900
    assert command.value == pytest.approx(-2.0 - reach, abs=1e-4)


async def test_a_room_below_the_lowest_allowed_for_half_an_hour_gets_heat_back():
    clock = Clock()
    rooms = ["sensor.living", "sensor.bed", "sensor.laundry"]
    entities = FakeEntities(outdoor=2.0, living=23.5, bed=23.4, laundry=19.6)
    service = _service(
        entities,
        indoor=rooms,
        clock=clock,
        **{
            const.MINIMUM_INDOOR_TEMPERATURE: 20.0,
            const.MAXIMUM_INDOOR_TEMPERATURE: 23.0,
            const.OUTDOOR_RAMP_LIMIT: 50.0,
        },
    )

    held_back = await service.async_plan()
    assert held_back.value > 2.0 + 1
    assert service.readings.cold_rooms == ()

    clock.now += 30 * 60
    command = await service.async_plan()

    assert service.readings.cold_rooms == ("sensor.laundry",)
    assert command.value <= 2.0 + 1e-6
    assert service.thermometers.cold_room_names() == ["Sensor.Laundry"]
    assert [sensor["too_cold"] for sensor in service.thermometers.indoor_sensors()] == [
        False,
        False,
        True,
    ]


async def test_a_room_within_the_margin_above_the_lowest_allowed_is_not_cold():
    clock = Clock()
    rooms = ["sensor.living", "sensor.bed", "sensor.laundry"]
    entities = FakeEntities(outdoor=2.0, living=21.0, bed=21.0, laundry=20.2)
    service = _service(
        entities,
        indoor=rooms,
        clock=clock,
        **{const.MINIMUM_INDOOR_TEMPERATURE: 20.0},
    )
    service.regulator.set_margin(0.4)
    await service.async_plan()

    clock.now += 30 * 60
    await service.async_plan()

    assert service.regulator.learning()["margin"] == pytest.approx(0.4)
    assert service.readings.cold_rooms == ()


async def test_readings_say_when_they_change_what_to_do():
    clock = Clock()
    rooms = ["sensor.living", "sensor.bed", "sensor.laundry"]
    entities = FakeEntities(outdoor=2.0, living=21.0, bed=21.0, laundry=21.0)
    service = _service(
        entities,
        indoor=rooms,
        clock=clock,
        **{const.MINIMUM_INDOOR_TEMPERATURE: 20.0},
    )
    await service.async_plan()

    entities.values["sensor.living"] = 21.2
    assert not service.take_readings()
    assert service.readings.indoor == 21.0

    entities.values["sensor.laundry"] = 19.6
    assert not service.take_readings()
    clock.now += 30 * 60
    assert service.take_readings()
    assert service.readings.cold_rooms == ("sensor.laundry",)

    entities.values["sensor.outdoor"] = None
    clock.now += const.SENSOR_GRACE_PERIOD + 1
    assert service.take_readings()
    assert not service.readings.valid


def test_indoor_sensors_without_a_reading_are_listed():
    service = _service(
        FakeEntities(outdoor=2.0, living=21.0, bed=None),
        indoor=["sensor.living", "sensor.bed", "sensor.gone"],
    )

    assert service.thermometers.silent("indoor") == ["Sensor.Bed", "sensor.gone"]


async def test_a_return_sensor_alone_is_the_input():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, back=33.0)
    service = _service(
        entities, clock=clock, **{const.RETURN_TEMPERATURE_SENSOR: "sensor.back"}
    )
    await service.async_plan()
    clock.now += 900.0

    await service.async_plan()

    assert service.sensors.water_input == "return"
    assert service.inputs.delivery.supply == pytest.approx(33.0)
    assert service.water.supply_status(clock.now) != "no_sensor"
    assert service.sensors.return_water == "sensor.back"
    assert service.sensors.water_rows([{"supply": 40.0, "return": 33.0}]) == [
        {"supply": 33.0, "return": 33.0}
    ]


async def test_with_both_sensors_the_supply_is_the_input():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=38.0, back=33.0)
    service = _service(
        entities,
        clock=clock,
        **{
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.RETURN_TEMPERATURE_SENSOR: "sensor.back",
        },
    )
    await service.async_plan()
    clock.now += 900.0

    await service.async_plan()

    assert service.sensors.water_input == "supply"
    assert service.inputs.delivery.supply == pytest.approx(38.0)
    assert service.instruments.supply == 38.0
    assert service.instruments.return_water == 33.0
    rows = [{"supply": 38.0, "return": 33.0}]
    assert service.sensors.water_rows(rows) == rows


async def test_hot_water_seen_only_on_the_return_pipe_counts():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=36.0, back=32.0)
    service = _service(
        entities,
        clock=clock,
        **{
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.RETURN_TEMPERATURE_SENSOR: "sensor.back",
        },
    )
    await service.async_plan()
    for minute in range(15):
        clock.now += 60.0
        entities.values["sensor.back"] = 55.0 if minute < 5 else 32.0
        service.update_supply()

    await service.async_plan()

    assert not service.inputs.delivery.trusted
    assert service.inputs.delivery.hot_water == pytest.approx(5 / 15)


def test_a_curve_learned_from_another_sensor_is_dropped():
    service = _service(
        FakeEntities(), **{const.RETURN_TEMPERATURE_SENSOR: "sensor.back"}
    )
    service.regulator.house.apply_fit(
        {"supply_curve": {"slope": -0.5, "intercept": 30.0, "source": "measured"}}
    )
    assert service.regulator.base_curve.source == "measured"

    service.apply_options({const.RETURN_TEMPERATURE_SENSOR: "sensor.back"})
    assert service.regulator.base_curve.source == "measured"

    service.apply_options({const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply"})
    assert service.regulator.base_curve.source == "settings"


async def test_a_restored_curve_from_another_sensor_is_dropped():
    learned = FakeLearnedModel()
    first = _service(
        FakeEntities(),
        learned_model=learned,
        **{const.RETURN_TEMPERATURE_SENSOR: "sensor.back"},
    )
    first.regulator.house.apply_fit(
        {"supply_curve": {"slope": -0.5, "intercept": 30.0, "source": "measured"}}
    )
    learned.saved = first.regulator.house.saved()

    same = _service(
        FakeEntities(),
        learned_model=learned,
        **{const.RETURN_TEMPERATURE_SENSOR: "sensor.back"},
    )
    await same.async_restore()
    moved = _service(
        FakeEntities(),
        learned_model=learned,
        **{const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply"},
    )
    await moved.async_restore()

    assert same.regulator.base_curve.source == "measured"
    assert moved.regulator.base_curve.source == "settings"


def test_power_is_the_sum_of_the_power_sensors():
    entities = FakeEntities(phase_a=400.0, phase_b=350.0, phase_c=None)
    service = _service(
        entities,
        **{const.POWER_SENSORS: "sensor.phase_a, sensor.phase_b,sensor.phase_a"},
    )

    assert service.sensors.power == ("sensor.phase_a", "sensor.phase_b")
    assert service.instruments.power == pytest.approx(750.0)
    assert service.sensors.power == ("sensor.phase_a", "sensor.phase_b")

    service.apply_options({const.POWER_SENSORS: "sensor.phase_a,sensor.phase_c"})
    assert service.instruments.power is None

    service.apply_options({const.POWER_SENSORS: ""})
    assert service.instruments.power is None
    assert service.sensors.power == ()


def test_new_power_sensors_forget_the_learned_electricity():
    service = _service(FakeEntities(), **{const.POWER_SENSORS: "sensor.meter"})
    learned = Electricity(watts=150.0, base=40.0, source="scaled", count=200)
    service.regulator.house.electricity = learned

    service.apply_options({const.POWER_SENSORS: "sensor.meter"})
    assert service.regulator.house.electricity == learned

    service.apply_options({const.POWER_SENSORS: "sensor.other"})
    assert service.regulator.house.electricity == Electricity()


async def test_restored_electricity_is_kept_for_the_same_meter():
    learned = FakeLearnedModel()
    first = _service(
        FakeEntities(), learned_model=learned, **{const.POWER_SENSORS: "sensor.meter"}
    )
    electricity = Electricity(watts=150.0, base=40.0, source="scaled", count=200)
    await first.async_apply_electricity(electricity)
    learned.saved = first.regulator.house.saved()

    same = _service(
        FakeEntities(), learned_model=learned, **{const.POWER_SENSORS: "sensor.meter"}
    )
    await same.async_restore()
    other = _service(
        FakeEntities(), learned_model=learned, **{const.POWER_SENSORS: "sensor.other"}
    )
    await other.async_restore()

    assert same.regulator.house.electricity == electricity
    assert same.regulator.learning()["electricity"]["watts"] == 150.0
    assert other.regulator.house.electricity == Electricity()


async def test_a_warming_tank_is_hot_water_without_a_water_sensor():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, tank=45.0)
    service = _service(
        entities, clock=clock, **{const.HOT_WATER_TANK_SENSOR: "sensor.tank"}
    )
    await service.async_plan()
    assert service.water.tank_heating(clock.now) is False
    for minute in range(15):
        clock.now += 60.0
        entities.values["sensor.tank"] = 45.0 + min(minute, 4) * 1.0
        service.update_tank()
    assert service.water.tank_heating(clock.now) is True

    await service.async_plan()

    assert service.sensors.tank == "sensor.tank"
    assert service.instruments.tank == 49.0
    assert not service.inputs.delivery.trusted
    assert service.inputs.delivery.hot_water == pytest.approx(5 / 15, abs=0.08)


async def test_a_warming_tank_keeps_its_water_out_of_the_supply():
    clock = Clock()
    entities = FakeEntities(outdoor=-2.0, indoor=20.5, supply=36.0, tank=45.0)
    service = _service(
        entities,
        clock=clock,
        **{
            const.SUPPLY_TEMPERATURE_SENSOR: "sensor.supply",
            const.HOT_WATER_TANK_SENSOR: "sensor.tank",
        },
    )
    await service.async_plan()
    for minute in range(15):
        clock.now += 60.0
        warming = minute < 5
        entities.values["sensor.tank"] = 45.0 + min(minute, 5) * 1.5
        entities.values["sensor.supply"] = 50.0 if warming else 36.0
        service.update_tank()
        service.update_supply()

    await service.async_plan()

    assert service.inputs.delivery.hot_water > 0.2
    assert service.inputs.delivery.supply == pytest.approx(36.0)


def test_without_a_tank_sensor_the_tank_says_nothing():
    service = _service(FakeEntities(tank=45.0))

    assert service.water.tank_heating(0.0) is None
    assert not service.update_tank()
