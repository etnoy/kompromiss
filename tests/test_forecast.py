import asyncio
from datetime import UTC, datetime

import numpy as np
import pytest
from homeassistant.components.weather import WeatherEntityFeature
from homeassistant.const import ATTR_SUPPORTED_FEATURES
from homeassistant.core import SupportsResponse

from custom_components.kompromiss import const
from custom_components.kompromiss.error import WeatherError
from custom_components.kompromiss.models import ForecastPoint
from custom_components.kompromiss.repositories import WeatherRepository
from custom_components.kompromiss.services.forecast import (
    FORECAST_BLEND_TIME,
    STALE_AFTER,
    WeatherForecast,
    outdoor_forecast,
)
from tests.helpers import INDOOR, OUTDOOR, mock_entry, next_plan

WEATHER = "weather.home"
NOW = datetime(2026, 1, 10, 12, tzinfo=UTC).timestamp()
HOUR = 3600.0


def _hourly(*temperatures: float, start: float = NOW) -> list[ForecastPoint]:
    return [
        ForecastPoint(start + index * HOUR, temperature)
        for index, temperature in enumerate(temperatures)
    ]


def test_steps_follow_the_forecast_between_hours():
    points = _hourly(0.0, -4.0, -8.0)

    steps = outdoor_forecast(points, NOW, 900.0, 8, measured=0.0)

    np.testing.assert_allclose(steps, -4.0 * (np.arange(8) + 0.5) / 4)


def test_the_forecast_holds_its_last_value():
    steps = outdoor_forecast(_hourly(0.0, -4.0), NOW, HOUR, 6, measured=0.0)

    assert steps[-1] == pytest.approx(-4.0)


def test_the_sensor_leads_and_the_forecast_takes_over():
    points = _hourly(*([0.0] * 49))

    steps = outdoor_forecast(points, NOW, 900.0, 4 * 48, measured=-3.0)

    assert steps[0] == pytest.approx(-3.0)
    assert steps[12] == pytest.approx(-3.0 * np.exp(-3 * HOUR / FORECAST_BLEND_TIME))
    assert steps[-1] == pytest.approx(0.0, abs=0.01)


def test_an_old_forecast_is_not_used():
    points = _hourly(1.0, 2.0, start=NOW - 5 * HOUR)

    assert outdoor_forecast(points, NOW, 900.0, 8, measured=0.0) is None
    assert outdoor_forecast([], NOW, 900.0, 8, measured=0.0) is None


async def test_the_forecast_for_now_lies_between_its_hours():
    forecast = WeatherForecast(None)
    assert forecast.at(NOW) is None

    forecast.points = _hourly(-4.0, -2.0)
    assert forecast.at(NOW + HOUR / 4) == pytest.approx(-3.5)
    assert forecast.at(NOW - 1) is None
    assert forecast.at(NOW + HOUR + 1) is None


class _Source:
    def __init__(self) -> None:
        self.points: list[ForecastPoint] | WeatherError = []

    async def async_hourly(self, _entity_id: str) -> list[ForecastPoint]:
        if isinstance(self.points, WeatherError):
            raise self.points
        return list(self.points)


def _watched() -> tuple[WeatherForecast, _Source]:
    source = _Source()
    forecast = WeatherForecast(source)
    forecast.set_entity(WEATHER)
    return forecast, source


async def test_a_forecast_that_never_changes_is_stale_after_a_day():
    forecast, source = _watched()
    source.points = _hourly(*range(48))

    for hour in range(25):
        await forecast.async_refresh(NOW + hour * HOUR)
        assert forecast.stale() is (hour * HOUR >= STALE_AFTER)
    assert forecast.points


async def test_a_stale_forecast_gives_no_current_temperature():
    forecast, source = _watched()
    source.points = _hourly(*range(48))
    await forecast.async_refresh(NOW)
    assert forecast.current(NOW + HOUR) == forecast.at(NOW + HOUR)

    await forecast.async_refresh(NOW + STALE_AFTER)
    assert forecast.at(NOW + STALE_AFTER) is not None
    assert forecast.current(NOW + STALE_AFTER) is None


async def test_dropping_the_hours_that_passed_is_no_new_forecast():
    forecast, source = _watched()
    first = _hourly(*range(48))

    for hour in range(25):
        source.points = first[hour:]
        await forecast.async_refresh(NOW + hour * HOUR)
    assert forecast.stale()


async def test_a_new_hour_or_a_new_temperature_is_a_new_forecast():
    forecast, source = _watched()
    source.points = _hourly(*range(48))
    await forecast.async_refresh(NOW)

    source.points = _hourly(*range(48), start=NOW + HOUR)
    await forecast.async_refresh(NOW + 20 * HOUR)
    assert forecast.renewed_at == NOW + 20 * HOUR

    source.points = _hourly(*range(47), 0.0, start=NOW + HOUR)
    await forecast.async_refresh(NOW + 40 * HOUR)
    assert forecast.renewed_at == NOW + 40 * HOUR
    assert not forecast.stale()


async def test_a_forecast_that_was_not_fetched_again_is_not_stale():
    forecast, source = _watched()
    source.points = _hourly(*range(48))
    await forecast.async_refresh(NOW)

    assert not forecast.stale()


async def test_asking_for_a_new_forecast_keeps_what_is_known_of_the_old():
    forecast, source = _watched()
    source.points = _hourly(*range(48))
    await forecast.async_refresh(NOW)
    await forecast.async_refresh(NOW + STALE_AFTER)
    assert not forecast.due(NOW + STALE_AFTER)

    forecast.invalidate()

    assert forecast.due(NOW + STALE_AFTER)
    assert forecast.stale()
    assert forecast.current(NOW + STALE_AFTER) is None
    assert forecast.status()["updated_at"] == NOW + STALE_AFTER

    await forecast.async_refresh(NOW + STALE_AFTER + 1)
    assert not forecast.due(NOW + STALE_AFTER + 1)


async def test_a_failed_fetch_keeps_the_age_of_the_forecast():
    forecast, source = _watched()
    source.points = _hourly(*range(48))
    await forecast.async_refresh(NOW)

    source.points = WeatherError("service down")
    await forecast.async_refresh(NOW + 20 * HOUR)
    assert not forecast.stale()
    assert forecast.error == "service down"

    source.points = _hourly(*range(48))
    await forecast.async_refresh(NOW + STALE_AFTER)
    assert forecast.renewed_at == NOW
    assert forecast.stale()

    forecast.set_entity("weather.other")
    assert forecast.renewed_at is None
    assert not forecast.stale()


def _register_forecast(hass, forecast, calls=None):
    async def get_forecasts(call):
        if calls is not None:
            calls.append(dict(call.data))
        if isinstance(forecast, Exception):
            raise forecast
        return {call.data["entity_id"]: {"forecast": forecast}}

    hass.services.async_register(
        "weather",
        "get_forecasts",
        get_forecasts,
        supports_response=SupportsResponse.ONLY,
    )


def _weather_state(
    hass,
    unit="°C",
    features=WeatherEntityFeature.FORECAST_HOURLY,
    condition="cloudy",
):
    hass.states.async_set(
        WEATHER,
        condition,
        {ATTR_SUPPORTED_FEATURES: features, "temperature_unit": unit},
    )


def _iso(timestamp: float) -> str:
    return datetime.fromtimestamp(timestamp, tz=UTC).isoformat()


async def test_forecast_is_read_in_celsius(hass):
    _weather_state(hass, unit="°F")
    _register_forecast(
        hass,
        [
            {"datetime": _iso(NOW + HOUR), "temperature": 14.0},
            {"datetime": _iso(NOW), "temperature": 32.0},
            {"datetime": "not a time", "temperature": 50.0},
            {"datetime": _iso(NOW + 2 * HOUR), "temperature": None},
        ],
    )

    points = await WeatherRepository(hass).async_hourly(WEATHER)

    assert points == [ForecastPoint(NOW, 0.0), ForecastPoint(NOW + HOUR, -10.0)]


async def test_an_empty_forecast_is_an_error(hass):
    _weather_state(hass)
    _register_forecast(hass, [])

    with pytest.raises(WeatherError, match="no hourly forecast"):
        await WeatherRepository(hass).async_hourly(WEATHER)


async def test_an_entity_without_hourly_forecasts_is_refused(hass):
    _weather_state(hass, features=WeatherEntityFeature.FORECAST_DAILY)

    with pytest.raises(WeatherError, match="no hourly forecast"):
        await WeatherRepository(hass).async_hourly(WEATHER)
    with pytest.raises(WeatherError, match="does not exist"):
        await WeatherRepository(hass).async_hourly("weather.missing")


async def _setup(hass, **options):
    hass.states.async_set(OUTDOOR, "-2.0")
    hass.states.async_set(INDOOR, "21.0")
    entry = mock_entry(**({const.PREDICTION_HORIZON: 16} | options))
    entry.add_to_hass(hass)
    assert await hass.config_entries.async_setup(entry.entry_id)
    await hass.async_block_till_done(wait_background_tasks=True)
    return entry


def _cooling_forecast() -> list[dict]:
    now = datetime.now(UTC).replace(minute=0, second=0, microsecond=0).timestamp()
    return [
        {"datetime": _iso(now + hour * HOUR), "temperature": -2.0 - 3.0 * hour}
        for hour in range(12)
    ]


async def test_the_plan_follows_the_weather_entity(hass, hass_ws_client):
    calls = []
    _weather_state(hass)
    _register_forecast(hass, _cooling_forecast(), calls)
    entry = await _setup(hass, **{const.WEATHER_ENTITY: WEATHER})
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await client.receive_json())["success"]
    async with asyncio.timeout(30):
        snapshot = (await client.receive_json())["event"]

    assert calls == [{"entity_id": WEATHER, "type": "hourly"}]
    assert snapshot["weather"]["entity_id"] == WEATHER
    assert snapshot["weather"]["error"] is None
    assert snapshot["weather"]["updated_at"] is not None
    outdoor = [row["outdoor"] for row in snapshot["plan"]]
    assert outdoor[0] == pytest.approx(-2.0, abs=0.5)
    assert outdoor[-1] < -10.0
    for row in snapshot["plan"]:
        assert row["offset"] == pytest.approx(row["simulated_outdoor"] - row["outdoor"])

    await client.send_json(
        {"id": 2, "type": "kompromiss/overview", "entry_id": entry.entry_id}
    )
    assert (await client.receive_json())["success"]
    async with asyncio.timeout(30):
        overview = (await client.receive_json())["event"]
    assert [row["outdoor"] for row in overview["plan"]] == outdoor

    await next_plan(hass)
    assert len(calls) == 1
    _weather_state(hass, condition="snowy")
    # Older Home Assistant hands the change to listeners on a later pass.
    await hass.async_block_till_done()
    await next_plan(hass)
    assert len(calls) == 2


async def test_without_a_forecast_the_plan_holds_the_reading(hass, hass_ws_client):
    _weather_state(hass)
    _register_forecast(hass, ValueError("service down"))
    entry = await _setup(hass, **{const.WEATHER_ENTITY: WEATHER})
    client = await hass_ws_client(hass)

    await client.send_json(
        {"id": 1, "type": "kompromiss/subscribe", "entry_id": entry.entry_id}
    )
    assert (await client.receive_json())["success"]
    async with asyncio.timeout(30):
        snapshot = (await client.receive_json())["event"]

    assert snapshot["solved_at"] is not None
    assert snapshot["weather"]["error"] == "service down"
    assert snapshot["weather"]["updated_at"] is None
    assert all(row["outdoor"] is None for row in snapshot["plan"])


async def test_saving_a_weather_entity_checks_its_forecast(hass, hass_ws_client):
    _weather_state(hass, features=WeatherEntityFeature.FORECAST_DAILY)
    entry = await _setup(hass)
    client = await hass_ws_client(hass)

    for message_id, (entity_id, error) in enumerate(
        [("weather.missing", "no_such_entity"), (WEATHER, "no_hourly_forecast")],
        start=1,
    ):
        await client.send_json(
            {
                "id": message_id,
                "type": "kompromiss/save_settings",
                "entry_id": entry.entry_id,
                "settings": {const.WEATHER_ENTITY: entity_id},
            }
        )
        response = await client.receive_json()
        assert response["result"] == {
            "saved": False,
            "field": const.WEATHER_ENTITY,
            "error": error,
        }

    _weather_state(hass)
    _register_forecast(hass, _cooling_forecast())
    await client.send_json(
        {
            "id": 10,
            "type": "kompromiss/save_settings",
            "entry_id": entry.entry_id,
            "settings": {const.WEATHER_ENTITY: WEATHER},
        }
    )
    assert (await client.receive_json())["result"]["saved"]
    await hass.async_block_till_done(wait_background_tasks=True)
    controller = hass.data[const.DOMAIN][entry.entry_id]
    assert controller.planning.weather.entity_id == WEATHER
    assert controller.planning.plan.outdoor
