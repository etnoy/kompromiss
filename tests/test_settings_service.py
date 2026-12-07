"""SettingsService, tested with fake repositories instead of Home Assistant."""

import pytest

from custom_components.kompromiss import const
from custom_components.kompromiss.error import EntryNotFoundError
from custom_components.kompromiss.models import EntryConfig, TemperatureSensor
from custom_components.kompromiss.services.settings import SettingsService

ENTRY = "entry"


class FakeEntries:
    def __init__(self) -> None:
        self.entry = EntryConfig(
            ENTRY,
            "Kompromiss",
            {
                const.ACTUAL_OUTDOOR_TEMPERATURE_SENSOR: "sensor.outdoor",
                const.INDOOR_TEMPERATURE_SENSOR: ["sensor.indoor"],
            },
            {const.TARGET_TEMPERATURE: 21.0},
        )

    def get(self, entry_id: str) -> EntryConfig | None:
        return self.entry if entry_id == ENTRY else None

    def save_options(self, entry_id: str, options: dict) -> None:
        self.entry = EntryConfig(entry_id, self.entry.title, self.entry.data, options)

    def save_data(self, entry_id: str, changes: dict) -> None:
        data = self.entry.data | changes
        self.entry = EntryConfig(entry_id, self.entry.title, data, self.entry.options)


class FakeEntities:
    def __init__(self, *temperatures: str, others: tuple[str, ...] = ()) -> None:
        self.temperatures = temperatures
        self.others = others

    def temperature_sensors(self) -> list[TemperatureSensor]:
        return [
            TemperatureSensor(entity_id, entity_id, "20.0", "°C", None)
            for entity_id in self.temperatures
        ]

    def exists(self, entity_id: str) -> bool:
        return entity_id in self.temperatures or entity_id in self.others


class FakeWeather:
    def __init__(self, *hourly: str) -> None:
        self.hourly = hourly

    def has_hourly_forecast(self, entity_id: str) -> bool:
        return entity_id in self.hourly


def _service(entries: FakeEntries, entities=None, weather=None) -> SettingsService:
    return SettingsService(
        entries,
        entities or FakeEntities("sensor.outdoor", "sensor.indoor", "sensor.attic"),
        weather or FakeWeather(),
    )


def test_valid_settings_are_merged_into_the_options():
    entries = FakeEntries()

    result = _service(entries).save_settings(
        ENTRY, {const.MINIMUM_INDOOR_TEMPERATURE: 19.0}
    )

    assert result.saved
    assert entries.entry.options == {
        const.TARGET_TEMPERATURE: 21.0,
        const.MINIMUM_INDOOR_TEMPERATURE: 19.0,
    }
    # Every setting comes back, with defaults filled in.
    assert result.settings[const.MINIMUM_INDOOR_TEMPERATURE] == 19.0
    assert const.PREDICTION_HORIZON in result.settings


def test_an_unusable_combination_names_the_field_and_saves_nothing():
    entries = FakeEntries()

    result = _service(entries).save_settings(
        ENTRY, {const.MINIMUM_INDOOR_TEMPERATURE: 23.0}
    )

    assert result.as_message() == {
        "saved": False,
        "field": const.MINIMUM_INDOOR_TEMPERATURE,
        "error": "minimum_above_target",
    }
    assert entries.entry.options == {const.TARGET_TEMPERATURE: 21.0}


@pytest.mark.parametrize(
    ("changes", "field", "error"),
    [
        (
            {const.SUPPLY_TEMPERATURE_SENSOR: "sensor.humidity"},
            "supply",
            "not_a_sensor",
        ),
        ({const.OUTPUT_ENTITY: "number.gone"}, "output", "no_such_entity"),
        ({const.WEATHER_ENTITY: "weather.gone"}, "weather", "no_such_entity"),
        ({const.WEATHER_ENTITY: "weather.daily"}, "weather", "no_hourly_forecast"),
    ],
)
def test_chosen_entities_must_exist_and_fit(changes, field, error):
    entities = FakeEntities(
        "sensor.outdoor", others=("sensor.humidity", "weather.daily")
    )
    result = _service(FakeEntries(), entities).save_settings(ENTRY, changes)

    assert not result.saved
    assert result.error == error
    assert (
        result.field
        == {
            "supply": const.SUPPLY_TEMPERATURE_SENSOR,
            "output": const.OUTPUT_ENTITY,
            "weather": const.WEATHER_ENTITY,
        }[field]
    )


def test_a_weather_entity_with_an_hourly_forecast_is_saved():
    entries = FakeEntries()
    service = _service(
        entries,
        FakeEntities(others=("weather.home",)),
        FakeWeather("weather.home"),
    )

    assert service.save_settings(ENTRY, {const.WEATHER_ENTITY: "weather.home"}).saved
    assert entries.entry.options[const.WEATHER_ENTITY] == "weather.home"


def test_sensors_are_saved_to_the_entry_data():
    entries = FakeEntries()

    result = _service(entries).save_sensors(
        ENTRY, "sensor.outdoor", ["sensor.indoor", "sensor.attic"]
    )

    assert result.as_message() == {"saved": True}
    assert entries.entry.data[const.INDOOR_TEMPERATURE_SENSOR] == [
        "sensor.indoor",
        "sensor.attic",
    ]


@pytest.mark.parametrize(
    ("outdoor", "indoor", "field", "error"),
    [
        ("sensor.outdoor", [], "indoor", "sensor_required"),
        ("sensor.humidity", ["sensor.indoor"], "outdoor", "not_a_sensor"),
        ("sensor.outdoor", ["sensor.humidity"], "indoor", "not_a_sensor"),
        ("sensor.outdoor", ["sensor.outdoor"], "indoor", "same_sensor"),
    ],
)
def test_sensors_that_cannot_be_used_are_refused(outdoor, indoor, field, error):
    entries = FakeEntries()
    before = entries.entry

    result = _service(entries).save_sensors(ENTRY, outdoor, indoor)

    assert (result.saved, result.field, result.error) == (False, field, error)
    assert entries.entry == before


def test_an_unknown_entry_is_an_error():
    service = _service(FakeEntries())

    with pytest.raises(EntryNotFoundError):
        service.save_settings("other", {})
    with pytest.raises(EntryNotFoundError):
        service.save_sensors("other", "sensor.outdoor", ["sensor.indoor"])
