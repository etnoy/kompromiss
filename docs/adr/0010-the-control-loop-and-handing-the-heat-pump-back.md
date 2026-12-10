# 10. The control loop and handing the heat pump back

- Status: Accepted
- Date: 2026-12-09

## Context

Kompromiss runs inside Home Assistant, plans every quarter hour or on sensor changes, and sends a temperature to a device that feeds the heat pump.

## Decision

Sensor changes are debounced, attribute-only changes are ignored, and plans run under a lock. Short sensor dropouts are bridged with the last reading. Without a plan, while paused or on shutdown, the heat pump is handed back to the real outdoor temperature within the ramp limit. What it was told before that is written down, and a restart within `TOLD_KEPT` plans on from it, so restarting Home Assistant does not throw away the plan's course. The device is written repeatedly, well inside its safety timer. A device such as the Ohmigo Ohm on WiFi also has a relay: on (Active) the heat pump gets the simulated temperature, off (Bypass) it reads its own sensor. Its firmware drops to Bypass when it has had no Active command for 900 seconds, so that the heat pump is safe if Home Assistant dies, and a temperature written while it is in Bypass does not bring it back. The relay is an optional switch next to the number entity, not a whole device, so any device with a number and a switch works; the panel fills it in from the number entity's device when that device has exactly one switch. Kompromiss turns the relay on after every temperature it writes while enabled, and only then, so the device's own safety timer still takes it to Bypass when the writes stop. Pausing, unloading and shutdown turn the relay off, so the heat pump reads its own sensor directly.

The details, by the code they apply to:

### `custom_components/kompromiss/controller.py`

- `ISSUE_CHECK_INTERVAL`: How often to check whether a fault has lasted long enough for Repairs.
- `SENSOR_COOLDOWN`: Seconds between handling sensor changes. Indoor sensors tend to report in bursts, several rooms within seconds of each other. The first change is handled at once; the rest wait and are handled together at the end.
- `__init__` › `_noticed`: The rooms the notification names, empty while there is none.
- `__init__` › `_next_plan_at`: Unix time of the next plan if no sensor changes before then.
- `async_subscribe` › `_listen`: Shutdown jobs run before integrations such as MQTT stop, so the device still hears about it.
- In `async_subscribe`: During startup Nord Pool or a sensor's integration may still be loading. Plan again once Home Assistant has started instead of waiting for the next sensor change.
- `async_subscribe` › `_listen`: A fault has to last before it shows in Repairs, and nothing else happens when it has lasted long enough.
- `async_release` › `_stop_planning`: Otherwise a plan waiting on a sensor or the timer would send Kompromiss's temperature again after this.
- In `async_release`: The handed-back temperature is not saved over what the plan last told, so a restart moves on from the plan. A restart used to start from the real outdoor temperature: on one house the plan had held back to 7 °C at −4 °C outside and was easing down a little each quarter, and after the restart it sent −4 °C at once.
- In `update_parameters_from_options`: Hand the old device back before switching away from it. A new relay alone only turns the old relay off; the number entity keeps its value.
- In `_async_send`: The relay follows the Enabled switch: paused or handing back, it is turned off.
- In `_track_sensors`: The supply water changes every few seconds. It only feeds the check that the heat pump follows its input, so it does not trigger a plan.
- In `_track_sensors`: The heat pump's setpoint is what the supply is judged against.
- In `_track_sensors`: A weather entity changes state when its integration updates, which is when a new forecast may be out. The next plan fetches it.
- In `_track_sensors`: Only checks that the sent temperature arrived, so no plan either.
- In `_handle_sensor_change`: Planning reads only the state, so a change to the attributes alone, such as a battery level, gives the same plan.
- In `_plan_now`: Unloading or shutdown may have handed the heat pump back while this waited for the lock.
- `_record_history` › `told`: Without a plan, or while paused, the heat pump is handed back to the real outdoor temperature.
- `_record_history` › `history`: Planning reads the supply sensor too, so the first reading after a start counts before the sensor changes.
- In `_expected_report`: Without a device, whoever sends the temperature uses the plan.

### `custom_components/kompromiss/models.py`

- `ForecastPoint` › `time`: Unix time
- `ForecastPoint` › `temperature`: °C
- `EntityReading` › `state`: The raw state, such as "21.5" or "unavailable".
- `OutputSource` › `FALLBACK`: No plan, so the real outdoor temperature.
- `TrackedEntities` › `planning`: A change here makes a new plan.
- `TrackedEntities` › `supply`: These only update checks on the heat pump.
- `TrackedEntities` › `weather`: A new state may mean a new forecast, fetched on the next plan.
- `TrackedEntities` › `setpoint`: The heat pump's reported heating setpoint; feeds the supply check.

### `custom_components/kompromiss/output.py`

- `REPEAT_INTERVAL`: Well inside the device's safety timer, so a few lost commands do not trip it.
- `fit` › `value`: Keep 0.1 steps from turning into 21.400000000000002.
- `__init__` › `_wanted`: What Kompromiss wants the device to show, before fitting.
- `__init__` › `sent`: The value last set on the device, after fitting.
- `__init__` › `on_error_change`: Called when the device stops or starts taking values outside a plan, so the status can follow it.
- `_apply` › `error`: Sent again by _handle_change once the device is back.
- `__init__` › `_switch_id`: The relay that puts the device in control (Active), such as the Ohmigo's. None without one.
- `__init__` › `_active`: Whether the relay should be on: while enabled. Off when paused or handing the heat pump back.
- `__init__` › `_switched`: What the relay was last told, None when unknown. Set before the call returns, since the relay's own state change runs `_apply` again meanwhile.
- In `_apply`: The relay is turned on only once the temperature is in place, so the heat pump never gets Active with a stale value. Without a temperature it is not renewed, and the device's safety timer takes it to Bypass. Turning it off needs no temperature.
- `_apply_number`: Returns None when no value is in place, False when the device already had it, True when it was written.
- `_apply_switch` › `renew`: Every write, the repeat included, sends Active again, since the device's safety timer counts Active commands, not the relay's state. Otherwise the relay is only turned on when it reports off, such as after the safety timer took it to Bypass.
- In `_apply_switch`: Turned off once while paused. A relay someone turns on by hand while paused is left alone.
- `_apply_switch` › `error`: An unavailable relay gets no command; the status shows it.

### `custom_components/kompromiss/services/planning.py`

- `_SUPPLY_NEWS`: Supply water readings closer than this to the last one shown are not news.
- `TOLD_KEPT`: Seconds a saved told temperature stays good for a restart. A restart takes minutes; after a longer stop the heat pump has run on the real outdoor temperature for so long that the plan should start from that.
- `STORE_INTERVAL`: Seconds between writes of what was learned. A restart loses at most this much of the filter's progress; the fit is written as soon as it is applied.
- `__init__` › `_stored_at`: When what was learned was last written. The filter moves with every reading, so it is written at most every STORE_INTERVAL.
- `__init__` › `_indoor_entity_ids`: The plan follows the median of these.
- `__init__` › `_indoor_readings`: Each indoor sensor's reading at the last plan.
- `__init__` › `_minimum_indoor`: No room should be colder than this, median or not.
- `__init__` › `_held`: The last reading of the outdoor sensor and of the indoor median, with when it was read, to plan through a short dropout.
- `__init__` › `_told`: When the heat pump was last told a temperature, and which.
- `__init__` › `_enabled`: Off pauses Kompromiss: it keeps planning, but the heat pump gets the real outdoor temperature.
- `__init__` › `_price_source`: The chosen price source's ID; empty until the user chooses one.
- `__init__` › `_planned`: The temperature of the current plan, or None without one.
- `__init__` › `_supply_notified`: Status and reading the panel last heard about.
- `__init__` › `reported`: The heat pump's outdoor reading and what it should be.
- `set_sensors` › `_held`: Readings from other sensors do not carry over.
- `async_plan` › `_planned`: Without a fresh plan, or while paused, the heat pump runs on its own heat curve.
- In `async_plan`: Paused on purpose, so it is handed back at once.
- `take_readings` › `_state`: The median hides one sensor's dropout; holding it covers the rest.
- `_async_try_plan` › `moment`: The plan's first step is now, so prices for quarter hours that are over since the last fetch would shift every price by that much.
- In `_async_try_plan`: Without prices the regulator plans for comfort alone, and the fetch above is tried again on the next run.
- `_async_try_plan` › `_update_supply`: Judge the heat pump on the interval that just ended, before the estimator learns from it.
- `_async_try_plan` › `_regulator`: The plan moves from what the heat pump was last told.
- `_async_try_plan` › `_update_supply`: From now on the heat pump is expected to follow the new plan.

### `custom_components/kompromiss/models.py` (`ControllerState`)

- `__init__` › `cold_rooms`: Indoor sensors that have stayed below the lowest allowed (see indoor.ColdRooms). While there are any, the plan holds back no heat.
- `__init__` › `projected_heat`: The heat the plan expects from the heat pump in each step, in percent of what holds the target at today's outdoor temperature.
- `__init__` › `projected_emitter_temperature`: The emitter's temperature in each step: the radiators, or the floor slab with floor heating. No sensor measures it; the filter does.
- `__init__` › `projected_supply_temperature`: The supply water the plan expects in each step.
- `__init__` › `supply_status`: Whether the heat pump follows its input, from the supply water.
- `__init__` › `delivered_supply`: The mean measured supply water since the last plan while the heat pump heated the house, whether it looked like space heating throughout, and the share of that time that went to hot water instead. None without a supply sensor or readings.
- `__init__` › `learning`: What the filter and the fit know about the house now; see MPCRegulator.learning.
- `__init__` › `plan_savings`: How much cheaper the plan is than one for comfort alone, as a share of that plan's electricity cost; None without prices.
- `__init__` › `priced`: Whether the last plan followed electricity prices. False when price control is off or prices were missing; None before the first plan.
- `__init__` › `paused`: Paused with the Enabled switch: Kompromiss still plans, but the heat pump gets the real outdoor temperature.
- `__init__` › `handed_back`: Whether the heat pump has had the real outdoor temperature since the last plan because Kompromiss was paused. Lags `paused` by one plan, so the estimator judges each interval by what was really sent.
- `__init__` › `outdoor_forecast`: Hourly outdoor forecast from the weather entity; empty without one.
- `__init__` › `projected_outdoor_temperature`: Outdoor temperature the plan expected for each step. None when the plan had no forecast and held today's reading.

## Consequences

The heat pump always ends up on its own heat curve when Kompromiss cannot plan. The state the panel shows is what the plan used.
