import copy
import math
import time
from dataclasses import dataclass, field
from datetime import UTC, datetime, timedelta
from functools import cache
from importlib.util import find_spec
from typing import Any

import pytest
from homeassistant.components.weather import WeatherEntityFeature
from homeassistant.const import ATTR_SUPPORTED_FEATURES
from homeassistant.core import HomeAssistant, ServiceCall, SupportsResponse
from homeassistant.helpers import issue_registry as ir
from homeassistant.setup import async_setup_component

from custom_components.kompromiss import const
from custom_components.kompromiss.const import DOMAIN
from custom_components.kompromiss.regulator.house import HouseModel, prior
from custom_components.kompromiss.regulator.identify import SupplyCurve, identify
from custom_components.kompromiss.status import Status
from tests.helpers import INDOOR, OUTDOOR, MockConfigEntry
from tests.simulated_house import HeatPump, SimulatedHouse, run, stepped

if find_spec("pytest_homeassistant"):
    from pytest_homeassistant.common import async_fire_time_changed
else:
    from pytest_homeassistant_custom_component.common import async_fire_time_changed

SHADED = "sensor.outdoor_shaded"
BEDROOM = "sensor.bedroom"
HALL = "sensor.hall"
DEVICE = "number.outdoor_simulator"
RELAY = "switch.outdoor_simulator_relay"
PRICE = "sensor.electricity_price"
WEATHER = "weather.home"
SUPPLY = "sensor.supply_water"
RETURN = "sensor.return_water"
SETPOINT = "sensor.heating_setpoint"
TANK = "sensor.hot_water_tank"
PHASES = ("sensor.phase_a", "sensor.phase_b", "sensor.phase_c")
HEATERS = ("switch.addon_stage_one", "binary_sensor.addon_stage_two")
COMPRESSOR = "sensor.compressor_frequency"
REPORTED = "sensor.heat_pump_outdoor"
STATUS = "sensor.kompromiss_status"

TARGET = const.DEFAULT_TARGET_TEMPERATURE
LOWEST = const.DEFAULT_MINIMUM_INDOOR_TEMPERATURE
HIGHEST = const.DEFAULT_MAXIMUM_INDOOR_TEMPERATURE
COLD = -2.0
QUARTER = 900
NUMBER = {"min": -40.0, "max": 40.0, "step": 0.1, "unit_of_measurement": "°C"}
CELSIUS = {"unit_of_measurement": "°C", "device_class": "temperature"}

STEPS = (
    ("indoor_and_outdoor", {}),
    ("device", {const.OUTPUT_ENTITY: DEVICE}),
    (
        "prices",
        {const.ELECTRICITY_PRICE_ENABLED: True, const.ELECTRICITY_PRICE_SOURCE: PRICE},
    ),
    ("weather", {const.WEATHER_ENTITY: WEATHER}),
    ("supply", {const.SUPPLY_TEMPERATURE_SENSOR: SUPPLY}),
    ("return", {const.RETURN_TEMPERATURE_SENSOR: RETURN}),
    ("setpoint", {const.HEATING_SETPOINT_SENSOR: SETPOINT}),
    ("tank", {const.HOT_WATER_TANK_SENSOR: TANK}),
    ("power", {const.POWER_SENSORS: ",".join(PHASES)}),
    ("addon", {const.ADDON_HEATERS: ",".join(HEATERS)}),
    ("compressor", {const.COMPRESSOR_SENSOR: COMPRESSOR}),
    ("reported", {const.REPORTED_TEMPERATURE_SENSOR: REPORTED}),
    ("relay", {const.OUTPUT_SWITCH: RELAY}),
)
EVERY_ROOM = "every_room"
FEWEST = "device"
LEVELS = [name for name, _ in STEPS] + [EVERY_ROOM]
RECORDED = {
    "prices": "price",
    "supply": "supply",
    "return": "return",
    "setpoint": "setpoint",
    "tank": "tank",
    "power": "power",
    "addon": "addon",
    "compressor": "compressor",
    "reported": "reported",
}
WATER = {"supply", "return", "tank"}


def reached(level: str) -> set[str]:
    names = [name for name, _ in STEPS]
    if level == EVERY_ROOM:
        return {*names, EVERY_ROOM}
    return set(names[: names.index(level) + 1])


def options_at(level: str) -> dict:
    options: dict = {}
    for name, added in STEPS:
        options |= added
        if name == level:
            break
    return options


def sensors_at(level: str) -> dict:
    if level != EVERY_ROOM:
        return {
            const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: [OUTDOOR],
            const.INDOOR_TEMPERATURE_SENSOR: [INDOOR],
        }
    return {
        const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: [OUTDOOR, SHADED],
        const.INDOOR_TEMPERATURE_SENSOR: [INDOOR, BEDROOM, HALL],
    }


@cache
def settled_house() -> SimulatedHouse:
    parameters = prior("radiators")
    pump = HeatPump(
        response=60.0,
        capacity=1e3,
        hot_water_every=6.0,
        hot_water_for=0.5,
        addon_every=12.0,
        addon_for=1.0,
        addon_boost=3.0,
        stop_every=8.0,
        stop_for=0.5,
    )
    gain = HouseModel(parameters).disturbance_gain()
    extra = 0.0
    for _ in range(3):
        house = SimulatedHouse(
            parameters, pump=pump, outdoor_mean=COLD, outdoor_swing=3.0, extra=extra
        )
        rooms = []
        for _ in range(96 * 60):
            house.step(house.outdoor())
            rooms.append(house.room)
        extra += (TARGET - sum(rooms[-24 * 60 :]) / (24 * 60)) / gain
    house.room -= 1.0
    return house


@dataclass
class Home:
    hass: HomeAssistant
    freezer: Any
    options: dict
    tick: int = 300
    house: SimulatedHouse = field(
        default_factory=lambda: copy.deepcopy(settled_house())
    )
    tank: float = 46.0
    sent: list[float] = field(default_factory=list)
    relayed: list[str] = field(default_factory=list)
    rooms: list[float] = field(default_factory=list)
    statuses: list[str] = field(default_factory=list)

    async def install(self) -> None:
        hass = self.hass
        assert await async_setup_component(hass, "number", {})
        assert await async_setup_component(hass, "switch", {})

        async def set_value(call: ServiceCall) -> None:
            value = float(call.data["value"])
            self.sent.append(value)
            hass.states.async_set(call.data["entity_id"], str(value), NUMBER)

        async def switch(call: ServiceCall) -> None:
            self.relayed.append(call.service)
            hass.states.async_set(
                call.data["entity_id"], "on" if call.service == "turn_on" else "off"
            )

        async def get_forecasts(call: ServiceCall) -> dict:
            return {call.data["entity_id"]: {"forecast": self.forecast()}}

        hass.services.async_register("number", "set_value", set_value)
        hass.services.async_register("switch", "turn_on", switch)
        hass.services.async_register("switch", "turn_off", switch)
        hass.services.async_register(
            "weather",
            "get_forecasts",
            get_forecasts,
            supports_response=SupportsResponse.ONLY,
        )
        hass.states.async_set(DEVICE, "10.0", NUMBER)
        hass.states.async_set(RELAY, "off")
        hass.states.async_set(
            WEATHER,
            "cloudy",
            {
                ATTR_SUPPORTED_FEATURES: WeatherEntityFeature.FORECAST_HOURLY,
                "temperature_unit": "°C",
            },
        )
        hass.states.async_set(
            PRICE,
            "1.0",
            {
                "unit_of_measurement": "SEK/kWh",
                "raw_today": self.prices(),
            },
        )
        self.publish()

    def forecast(self) -> list[dict]:
        now = datetime.now(UTC)
        return [
            {
                "datetime": (now + timedelta(hours=hour)).isoformat(),
                "temperature": self.house.outdoor(self.house.hours + hour),
            }
            for hour in range(24)
        ]

    def prices(self) -> list[dict]:
        start = datetime.now(UTC).replace(minute=0, second=0, microsecond=0)
        return [
            {
                "start": (start + timedelta(hours=hour)).isoformat(),
                "end": (start + timedelta(hours=hour + 1)).isoformat(),
                "value": 1.0 + 0.8 * math.sin(2 * math.pi * hour / 12),
            }
            for hour in range(72)
        ]

    def told(self) -> float:
        if const.OUTPUT_ENTITY not in self.options:
            return self.house.outdoor()
        bypassed = (
            const.OUTPUT_SWITCH in self.options
            and self.hass.states.get(RELAY).state != "on"
        )
        if bypassed:
            return self.house.outdoor()
        return float(self.hass.states.get(DEVICE).state)

    def watts(self) -> float:
        house = self.house
        if house.hot_water():
            compressor = 1800.0
        else:
            compressor = house.compressor() * (
                300.0 + 40.0 * max(house.measured_supply() - 25.0, 0.0)
            )
        return 60.0 + compressor + 3000.0 * house.addon()

    def publish(self) -> None:
        hass, house = self.hass, self.house
        supply = house.measured_supply()
        running = house.hot_water() or house.compressor() > 0
        self.tank += (0.5 if house.hot_water() else -0.01) * self.tick / 60
        temperatures = {
            OUTDOOR: house.outdoor(),
            SHADED: house.outdoor() - 0.4,
            INDOOR: house.reading(),
            BEDROOM: house.reading() - 0.6,
            HALL: house.reading() + 0.3,
            SUPPLY: supply,
            RETURN: supply - 4.0,
            SETPOINT: house.pump.setpoint(self.told()),
            TANK: self.tank,
            REPORTED: self.told(),
        }
        for entity_id, value in temperatures.items():
            hass.states.async_set(entity_id, f"{value:.1f}", CELSIUS)
        for phase in PHASES:
            hass.states.async_set(
                phase, f"{self.watts() / 3:.0f}", {"unit_of_measurement": "W"}
            )
        hass.states.async_set(HEATERS[0], "on" if house.addon() else "off")
        hass.states.async_set(HEATERS[1], "off")
        hass.states.async_set(
            COMPRESSOR,
            f"{(30.0 + supply) if running else 0.0:.0f}",
            {"unit_of_measurement": "Hz"},
        )

    async def quarter(self) -> None:
        for _ in range(QUARTER // self.tick):
            for _ in range(self.tick // 60):
                self.house.step(self.told())
            self.freezer.tick(timedelta(seconds=self.tick))
            self.publish()
            async_fire_time_changed(self.hass)
            await self.hass.async_block_till_done(wait_background_tasks=True)
        self.rooms.append(self.house.room)
        self.statuses.append(self.hass.states.get(STATUS).state)


async def start(hass, freezer, level: str, tick: int = 300):
    freezer.move_to("2027-01-15T06:00:00+00:00")
    options = options_at(level)
    home = Home(hass, freezer, options, tick)
    await home.install()
    entry = MockConfigEntry(
        domain=DOMAIN, title="Kompromiss", data=sensors_at(level), options=options
    )
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return home, hass.data[DOMAIN][entry.entry_id]


def issues(hass) -> list[str]:
    return [
        issue.issue_id
        for issue in ir.async_get(hass).issues.values()
        if issue.domain == DOMAIN
    ]


@pytest.mark.parametrize("level", LEVELS)
async def test_each_set_of_sensors_plans_and_is_recorded(hass, freezer, level):
    home, controller = await start(hass, freezer, level)
    planning = controller.planning
    has = reached(level)
    plans = {planning.solved_at}

    for _ in range(7):
        await home.quarter()
        plans.add(planning.solved_at)

    assert len(plans) == 8
    assert all(step["status"] == "done" for step in controller.readiness())
    assert issues(hass) == []
    assert LOWEST < min(home.rooms)
    assert max(home.rooms) < HIGHEST

    row = controller.history.rows(time.time(), 1)[-1]
    assert row["indoor"] is not None
    assert row["outdoor"] is not None
    assert row["told"] is not None
    assert {name for name in RECORDED.values() if row[name] is not None} == {
        column for name, column in RECORDED.items() if name in has
    }
    assert row["heaters"] == ([0.0, 0.0] if "addon" in has else [])
    assert row["supply_status"] == (
        ["following"] if has & {"supply", "return"} else ["no_sensor"]
    )
    assert row["reported_status"] == (
        ["matching"] if "reported" in has else ["no_sensor"]
    )

    assert planning.plan.priced is ("prices" in has)
    assert bool(planning.inputs.forecast) is ("weather" in has)
    assert (planning.regulator.learning()["hot_water"]["share"] > 0) is bool(
        has & WATER
    )
    assert len(planning.thermometers.indoor_sensors()) == (
        3 if EVERY_ROOM in has else 1
    )

    if "device" not in has:
        assert set(home.statuses) == {Status.PLANNING_ONLY}
        assert home.sent == []
    else:
        assert set(home.statuses) == {Status.ACTIVE}
        assert home.sent[-1] == pytest.approx(planning.planned, abs=0.05)
    assert set(home.relayed) == ({"turn_on"} if "relay" in has else set())


@pytest.mark.parametrize("level", [FEWEST, EVERY_ROOM])
async def test_a_cold_house_is_back_at_the_target_within_a_day(hass, freezer, level):
    home, controller = await start(hass, freezer, level, tick=QUARTER)
    planning = controller.planning

    for _ in range(4 * 25):
        await home.quarter()
    fit = controller.learning.result

    assert home.rooms[0] < TARGET - 0.8
    assert LOWEST < min(home.rooms)
    assert max(home.rooms) < HIGHEST
    assert sum(home.rooms[-24:]) / 24 == pytest.approx(TARGET, abs=0.4)
    assert set(home.statuses) == {Status.ACTIVE}
    assert issues(hass) == []
    assert planning.solved_at == pytest.approx(time.time(), abs=QUARTER)

    assert fit["status"] == "ok"
    assert fit["hours"] >= 24
    curve = fit["supply_curve"]
    learned = planning.regulator.learning()
    if level == FEWEST:
        assert curve["source"] == "settings"
        assert learned["hot_water"]["share"] == 0
        assert learned["electricity"]["count"] == 0
    else:
        assert curve["source"] == "setpoint"
        assert curve["slope"] == pytest.approx(home.house.pump.slope, abs=0.05)
        assert curve["intercept"] == pytest.approx(home.house.pump.intercept, abs=1.0)
        assert learned["hot_water"]["share"] > 0
        assert learned["electricity"]["count"] > 0


def test_the_fit_forecasts_from_the_fewest_sensors_and_better_from_all_of_them():
    pump = HeatPump(
        hot_water_every=6.0,
        hot_water_for=0.5,
        addon_every=12.0,
        addon_for=2.0,
        addon_boost=6.0,
        stop_every=8.0,
        stop_for=1.5,
    )
    house = SimulatedHouse(prior("radiators"), pump=pump, outdoor_mean=COLD, sun=0.05)
    house.settle(house.outdoor(), 72)
    every = run(house, stepped(4.0, 6.0), 4 * 96, setpoint_sensor=True)
    fewest = [
        {name: row[name] for name in ("indoor", "outdoor", "told", "paused")}
        | {"supply": None, "setpoint": None}
        for row in every
    ]
    settings = SupplyCurve(pump.slope, pump.intercept, "settings")

    bare = identify(fewest, settings, budget=200)
    full = identify(every, settings, budget=200)

    assert bare["status"] == full["status"] == "ok"
    assert bare["heating"] == full["heating"] == "radiators"
    assert bare["supply_curve"]["source"] == "settings"
    assert not bare["addon"]["used"]
    assert not bare["compressor"]["used"]
    assert full["supply_curve"]["source"] == "setpoint"
    assert full["addon"]["used"]
    assert full["addon"]["gain"] == pytest.approx(pump.addon_boost, abs=1.5)
    assert full["compressor"]["used"]
    assert bare["skill"][-1]["skill"] > 0.3
    assert full["skill"][-1]["mean_abs"] < bare["skill"][-1]["mean_abs"]
