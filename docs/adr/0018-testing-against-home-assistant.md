# 18. Testing against Home Assistant

- Status: Accepted
- Date: 2026-12-09

## Context

The integration is tested inside a real Home Assistant across a matrix of versions, and the optimizer is slow at full size.

## Decision

Tests use Home Assistant's core test plugin, or the legacy plugin on older lanes. They use short horizons, a simulated house with known rates, times aligned to quarter hours, and real calendar edge cases such as daylight saving changes.

The details, by the code they apply to:

### `tests/conftest.py`

- `pytest_plugins`: The core plugin registers itself; the legacy plugin has to be named.
- In `custom_integrations`: The core plugin's hass fixture already does this.

### `tests/frontend/src/ha-components.test.ts`

- `PickerDetail`: What the entity picker puts in detail, including the wrong types a malformed event could carry.
- `haEvent`: Home Assistant's fireEvent: a plain Event with detail assigned afterwards.

### `tests/simulated_house.py`

- `HeatPump` › `capacity`: Most the water may warm the emitter, in K/h: the compressor's capacity.
- `HeatPump` › `response`: How fast the supply follows its setpoint, per hour.
- `HeatPump` › `hot_water_every`: Hours between hot water runs, and how long each takes.
- `SimulatedHouse` › `outdoor_mean`: Mean and daily swing of the outdoor temperature, in °C.
- `SimulatedHouse` › `sun`: Peak warming from the sun at midday, in K/h.
- `SimulatedHouse` › `extra`: A steady heat the model has to learn, in K/h.
- `step` › `target`: The radiators get nothing; the supply pipe cools with them.
- `step` › `most`: At capacity the water cannot warm the emitter faster.

### `tests/test_architecture.py`

- In `_imports`: `from . import name` may name a module.

### `tests/test_diagnostics.py`

- `OPTIONS`: A short horizon keeps the optimizer quick.
- In `diagnostics`: Home Assistant writes the file with its own encoder.

### `tests/test_heat_pump_check.py`

- In `test_heat_pump_that_ignores_kompromiss_is_reported`: Moving the clock this far would expire a websocket login, so read the controller the snapshot is built from.
- In `test_history_has_the_measured_and_expected_supply`: On a quarter hour, so the whole test falls in one history bucket.

### `tests/test_history.py`

- `START`: A quarter hour on the clock, so buckets line up with the test's times.

### `tests/test_identify.py`

- `test_hot_water_readings_do_not_tilt_the_supply_curve` › `rng`: Three weeks of quarters on a known curve, the told swinging slowly between -10 and 8 °C, with one quarter in sixteen at 55 °C: a supply sensor before the diverter valve while the heat pump makes hot water.

### `tests/test_learning.py`

- `MARGIN`: The default comfort margin: target 21 °C, lowest allowed 19.5 °C.
- `FULL`: Six-hour mean error that earns full confidence with it, in K.
- `test_a_steady_room_earns_confidence_though_no_change_forecasts_it_better` › `judged`: A held room: the model misses by 0.25 °C six hours ahead, assuming nothing changes by 0.15 °C, so skill is negative. Close enough anyway.

### `tests/test_mpc.py`

- `_regulator` › `learning_gate`: The whole range from the start; the gate has its own tests.
- `test_priced_plans_at_full_savings_settle_well_within_the_budget`: Guards the solver path at the highest price weight by what was built and counted, not by time, so a slow CI machine cannot fail it: the long OSQP is never needed, and IPOPT settles the priced plan in under half its iteration limit. Prices that swing every quarter hour stall OSQP on this plan, as they did in the benchmark's slow plans.

### `tests/test_output.py`

- In `device`: Kompromiss loads the number component for its own entities; load it first so the fake action below replaces the real one.

### `tests/test_panel.py`

- `OPTIONS`: A short horizon keeps the optimizer quick; the shape of the answer is the same.
- In `test_plan_is_retried_once_home_assistant_has_started`: During startup Nord Pool may not be loaded yet, so the first price fetch comes back empty and the first plan aims for comfort alone. The sensors then stay steady, so no state change would trigger another attempt.

### `tests/test_planning_service.py`

- `OPTIONS`: Without the learning gate, so the plan has the whole range from the start.

### `tests/test_price_data.py`

- In `_prices`: Øre is Danish and Norwegian, so the currency has to be given.
- `test_the_row_stops_at_a_gap_instead_of_making_up_prices` › `points`: 14:00 is missing. Without an end, each point lasts the usual hour, not until the next start.
- `test_the_repeated_hour_in_autumn_gets_its_own_price` › `items`: On 25 October 2026 Stockholm turns the clocks back at 03:00, so 02:00 to 03:00 local comes twice: first at +02:00, then at +01:00. Nord Pool sorts these by wall clock; the row goes by real time.

### `tests/test_supply.py`

- `_watch`: SENT = 5.0 # Kompromiss tells the heat pump it is warmer, so it heats less
- `_watch` › `START`: Where the supply starts when Kompromiss takes over: the heat for the real outdoor temperature, 10 °C away from the heat for the temperature sent.
- `test_a_new_command_is_given_time_to_take_effect` › `BOOST`: Kompromiss asks for a lot of heat on a cold night. The heat curve wants 56 °C.
- `test_without_readings_there_is_no_interval` › `OFFSET`: The heat pump's reported setpoint: its own heat curve, 2 °C above the heat curve setting, for the temperature it reads.

### `tests/test_forecast.py`

- `_register_forecast` › `get_forecasts`: Stands in for the weather integration's entity action, which answers per entity.

## Consequences

Test values are chosen so that the expected numbers can be worked out by hand.
