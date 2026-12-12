import pytest
import voluptuous as vol

from custom_components.kompromiss import const
from custom_components.kompromiss.api.settings import validate_settings
from custom_components.kompromiss.services.sensor_input import (
    InputMapping,
    SensorInput,
    input_mapping,
)

ROOM = InputMapping(SensorInput.ROOM, room_zero=20.0, room_ratio=5.0)


def test_the_outdoor_input_gets_the_simulated_temperature():
    mapping = InputMapping()

    assert mapping.to_device(-7.5, 2.0) == -7.5
    assert mapping.from_device(-7.5, None) == -7.5


def test_the_room_input_gets_the_zero_point_when_nothing_changes():
    assert ROOM.to_device(3.0, 3.0) == 20.0


def test_colder_outside_becomes_colder_in_the_room():
    assert ROOM.to_device(-7.0, 3.0) == pytest.approx(18.0)
    assert ROOM.to_device(8.0, 3.0) == pytest.approx(21.0)


def test_a_room_value_reads_back_as_the_simulated_temperature():
    for simulated in (-12.0, -1.5, 0.0, 4.25, 9.0):
        room = ROOM.to_device(simulated, 1.0)
        assert ROOM.from_device(room, 1.0) == pytest.approx(simulated)


def test_without_an_outdoor_temperature_the_room_input_stays_neutral():
    assert ROOM.to_device(-5.0, None) == 20.0
    assert ROOM.from_device(19.0, None) is None


def test_the_mapping_comes_from_the_options():
    assert input_mapping({}) == InputMapping()
    assert input_mapping({const.OUTPUT_INPUT: "nonsense"}) == InputMapping()
    assert input_mapping(
        {
            const.OUTPUT_INPUT: "room",
            const.ROOM_ZERO_POINT: 21.5,
            const.ROOM_INPUT_RATIO: 4,
        }
    ) == InputMapping(SensorInput.ROOM, 21.5, 4.0)


def test_only_known_inputs_and_sensible_ratios_are_saved():
    assert validate_settings({const.OUTPUT_INPUT: "room"}, {}) == {
        const.OUTPUT_INPUT: "room"
    }
    with pytest.raises(vol.Invalid):
        validate_settings({const.OUTPUT_INPUT: "supply"}, {})
    with pytest.raises(vol.Invalid):
        validate_settings({const.ROOM_INPUT_RATIO: 0}, {})
    with pytest.raises(vol.Invalid):
        validate_settings({const.ROOM_ZERO_POINT: 35}, {})
