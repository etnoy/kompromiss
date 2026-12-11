# 2. Settings, options versions and migrations

- Status: Accepted
- Date: 2026-12-09

## Context

Kompromiss keeps its settings in the config entry's options. The options have changed shape several times: one indoor sensor became a list, Nord Pool became one of several price sources, the learned house model replaced the thermal settings and the four optimizer weights, and the house model learned radiators from floor heating on its own.

## Decision

Every setting has one definition with its kind, bounds and default. Old options are migrated forward by minor version, and options and entities that a version removed are kept by name only so the migrations can delete them. Kompromiss never chooses a price source or a sensor for the user.

The details, by the code they apply to:

### `custom_components/kompromiss/__init__.py`

- In `async_migrate_entry`: The indoor sensor became a list of sensors.
- In `async_migrate_entry`: The outdoor sensor became a list of sensors too (see ADR 0022).
- In `async_migrate_entry`: Prices can come from other providers than Nord Pool, and the user chooses the source instead of Kompromiss taking the first Nord Pool area.
- In `async_migrate_entry`: The house model is learned and one savings slider replaces the optimizer's weights, so the thermal settings, the heat pump's power and the weights go. Whatever older versions changed about them goes too. Version 7 also drops the floor heating switch: the fit tells radiators from a slab itself.
- In `async_unload_entry`: Nothing updates the heat pump once Kompromiss is gone.
- In `async_unload_entry`: Kompromiss no longer watches for these faults, so nothing would delete them.

### `custom_components/kompromiss/config_flow.py`

- In `async_step_user`: Sensors are chosen in the Kompromiss panel, where the readings are visible. The success message links there.
- In `async_step_pricing`: No default: the user chooses the source.

### `custom_components/kompromiss/const.py`

- `ELECTRICITY_PRICE_SOURCE`: Where prices come from: "nordpool:<area>", "tibber" or a price sensor's entity ID. Empty until the user chooses; Kompromiss never picks one itself.
- `ELECTRICITY_PRICE_AREA`: Before options version 5 only Nord Pool was supported, and this held its area, with empty meaning the first. The migration turns it into a source.
- `SUPPLY_TEMPERATURE_SENSOR`: Optional sensor on the supply water, used to check that the heat pump follows the temperature Kompromiss sends. The model's input when set (see ADR 0020).
- `RETURN_TEMPERATURE_SENSOR`: Optional sensor on the return water. The model's input when no supply sensor is set; with both, it only helps recognise hot water (see ADR 0020).
- `POWER_SENSORS`: Optional sensors with the heat pump's electric power, comma separated and added together, such as one per phase of a three-phase meter (see ADR 0021).
- `HOT_WATER_TANK_SENSOR`: Optional temperature sensor in the hot water tank. While it warms, the heat pump makes hot water (see ADR 0021).
- `HEATING_SETPOINT_SENSOR`: Optional sensor with the supply temperature the heat pump reports it aims for, its own heat curve's value. The supply water is judged against it.
- `OUTPUT_ENTITY`: Number entity that feeds the heat pump's outdoor sensor input, such as an Ohmigo Ohm on WiFi. Empty leaves sending the temperature to the user.
- `REPORTED_TEMPERATURE_SENSOR`: A sensor with the outdoor temperature the heat pump says it reads, to check that what was sent arrived. Optional.
- `HEAT_CURVE_SLOPE`: The heat pump's heat curve: supply water temperature = intercept + slope * outdoor temperature. The supply check uses it, with the maximum supply temperature it sets the coldest temperature the plan sends, and with prices the plan uses it to count how much electricity each kWh of heat takes. With a supply or setpoint sensor the plan learns the curve the heat pump really follows, and these only stand in until it has.
- `MAXIMUM_SUPPLY_TEMPERATURE`: The warmest supply water the heat pump's compressor makes. Above it the electric add-on heater takes over or the heat is never delivered, so the plan sends nothing colder than where the heat curve reaches it, unless it is really colder outside: then it may send the real temperature, and never gives less heat than the heat pump would on its own. 55 °C is about where common air-to-water compressors stop; with the default curve it moves the coldest temperature sent in milder weather from -29 to about -28.6 °C.
- `WEATHER_ENTITY`: Optional weather entity whose hourly forecast tells the plan how the outdoor temperature will change. Empty plans as if it stays at today's reading.
- `WEATHER_UPDATE_INTERVAL`: Ask the weather entity for a new forecast this often, in seconds. A forecast is also refetched when the weather entity updates.
- `REPLAN_INTERVAL`: Plan again this often even when no sensor changes, in seconds
- `SENSOR_GRACE_PERIOD`: How long the plan keeps using a temperature sensor's last reading while the sensor is unavailable or unknown, in seconds. A short dropout then changes nothing; after this the heat pump is handed back, within the ramp limit.
- `DEFAULT_HIGHEST_SIMULATED_TEMPERATURE`: 20 degrees is often where summer mode kicks in, so let's put 19 as the max
- `SAVINGS`: One slider from comfort (0) to savings (100): how much distance from the target the plan accepts to move heat to cheaper hours. Replaces the four optimizer weights of options version 5.
- `LEARNING_GATE`: Let the plan move the heat pump only as far as its forecasts have earned. Off gives the plan the full range from the start.
- `REMOVED_OPTIONS`: Options that options version 6 replaced with the learned house model and the savings slider, and the floor heating switch that version 7 replaced with a learned kind of heating. Kept by name for the migrations that remove them.

### `custom_components/kompromiss/repositories/learned_model.py`

- In `async_remove`: What versions before the learned model kept.

### `custom_components/kompromiss/sensor.py`

- `_REMOVED_SENSOR_UNIQUE_IDS`: Sensors earlier versions created that the model no longer has data for.
- In `_sent_temperature`: While paused the heat pump gets the real outdoor temperature.

### `custom_components/kompromiss/api/settings.py`

- `Setting` › `kind`: "number", "integer", "boolean", "text", "sensor", "power_sensors" (a comma separated list of power sensors), "price_source" (a Nord Pool area, Tibber or a price sensor), "output" (a number entity), "switch" (a switch or input_boolean), "weather" (a weather entity with an hourly forecast) or "slider" (a number the panel shows as a slider between its bounds)
- In `validator`: An entity ID or another choice of this kind, or empty for none.
- `validator` › `price_source`: "nordpool:<area>", "tibber" or a price sensor.
- In `validator`: The user always chooses; empty plans without prices until they do.
- In `validate_settings`: The curve asks for more than the heat pump makes even at the warmest temperature the plan may send, so no temperature is left to send.

## Consequences

A new setting needs a definition, a default and, when it replaces an old one, a migration step. Removed names stay in the code until no supported version can still hold them.
