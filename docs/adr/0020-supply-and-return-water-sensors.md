# 20. Supply and return water sensors

- Status: Accepted
- Date: 2026-12-10

## Context

Some heat pumps report the return water temperature and nothing on the supply side. Owners who want a supply reading often add their own sensor, so a house can have either sensor or both. Kompromiss used to take one water sensor and did not know which pipe it was on.

A simulated house with each choice of sensor was run through the closed-loop benchmark for three weeks. With floor heating, a return sensor made the forecasts six hours ahead about three times worse than a supply sensor, and the room spent several times as many hours below 20.5 °C. With radiators the two were close. In a replay of those runs, using the return reading as well as the supply, as a second view of the emitter, changed the forecasts by no more than they vary from day to day.

## Decision

There are two settings, a supply sensor and a return sensor. The water sensor is the supply sensor when one is set, and otherwise the return sensor.

The model's input, and so where each plan starts, is what the heat pump aims for, not what the water sensor reads: the heat pump setpoint sensor when one is set, and otherwise the supply curve at the temperature the heat pump was told. A heat pump that runs in cycles swings its supply water by ten degrees or more within an hour, while its own controller holds the average on its setpoint. The supply curve is fitted to the setpoint readings when there are enough of them, and otherwise to the water sensor's, so the plan's future supply comes from the same source as its past. On one house's 70 hours with both sensors, the curve fitted to the setpoint explained 116 quarter hours to within 0.63 °C, where the one fitted to the supply sensor explained 32 to within 2.90 °C. The forecasts 1, 3 and 6 hours ahead were as good as with the measured supply. The water sensor still tells hot water from heating and corrects the curve when there is no setpoint sensor. With both set, the return reading is used only to recognise hot water: a reading on either pipe more than 8 °C above what the heat pump aims for counts as a hot water run. A return sensor inside the heat pump sees the hot water even when the supply sensor is on the house side of the diverter valve and does not.

The history keeps the two sensors in separate columns. Choosing a different sensor in either setting forgets that column's history, and choosing a different input sensor drops the supply curve fitted to the old one, since return water runs several degrees colder than supply and a curve or a month of readings from one pipe would bias a fit to the other.

The details, by the code they apply to:

### `custom_components/kompromiss/services/planning.py`

- `water_input`: "supply", "return", or None without either sensor. The panel shows it, and names the right pipe in its notes and in the learned curve.
- `water_rows`: The history rows the fit reads, with the return column standing in for the supply column when the return sensor is the input.

### `custom_components/kompromiss/services/supply.py`

- `_hold_setpoint`: The setpoint is averaged over the time between plans that is not hot water, also without a water sensor.

### `custom_components/kompromiss/services/planning.py` (the input)

- In `_async_try_plan`: While the supply runs colder than the setpoint, the heat pump cannot reach its own target, at its capacity or its highest supply, and the measured supply is the input for that interval instead.

### `custom_components/kompromiss/regulator/identify.py`

- `fit_supply_curve`: The setpoint comes before the water sensor. It is what the heat pump computes from the temperature it is told, so it fits a line closely; the water sensor's quarter hours are mixed with compressor stops.
- `series`: The fit sees the same input as the live filter: the setpoint where it was read, otherwise the curve. The water reading only marks hot water.

### `custom_components/kompromiss/regulator/mpc.py`

- `_filter_reading`: The filter is driven by the setpoint averaged since the last plan, otherwise by the curve at the temperature told. The curve correction follows the same value, or the measured supply without a setpoint sensor.
- `use_water_sensor`: Drops the fitted supply curve and its correction when the input sensor changes. A saved model from before this setting has no sensor recorded, and keeps its curve.

### `custom_components/kompromiss/controller.py`

- In `update_parameters_from_options`: A changed supply or return sensor forgets that sensor's history column.

## Consequences

Owners with only a return sensor keep working as before if it stays in the supply setting. Moving it to the return setting, or adding a supply sensor, starts that sensor's history over: the fit falls back to the settings' heat curve until it has 16 steady quarter hours of the new readings, and forecasts may be worse for a few days.
