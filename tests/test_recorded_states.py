from custom_components.kompromiss.repositories.recorded_states import state_columns

START = 1_800_000_000.0


def test_each_change_becomes_seconds_after_the_start_and_a_value():
    columns = state_columns(
        {
            "sensor.indoor": [
                {"s": "21.4", "lu": START - 30.0},
                {"s": "21.5", "lu": START + 59.6},
                {"s": "unavailable", "lu": START + 120.0},
            ],
            "switch.relay": [{"s": "on", "lu": START + 5.0}],
        },
        START,
    )

    assert columns == {
        "sensor.indoor": {"t": [0, 60, 120], "v": [21.4, 21.5, "unavailable"]},
        "switch.relay": {"t": [5], "v": ["on"]},
    }


def test_rows_without_a_time_and_values_that_are_not_finite_are_dropped():
    columns = state_columns(
        {
            "sensor.a": [{"s": "nan", "lu": START}, {"s": "1.0"}],
            "sensor.b": [{"s": "2.0"}],
        },
        START,
    )

    assert columns == {"sensor.a": {"t": [0], "v": [None]}}
