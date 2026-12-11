# 22. Several outdoor sensors

- Status: Accepted
- Date: 2026-12-11

## Context

An outdoor sensor on a wall can read several degrees too warm in the sun, and a single sensor that drops out hands the heat pump back. Indoors the same problems were already solved with several sensors and their median (ADR 0009).

## Decision

The outdoor temperature is the median of one or more outdoor sensors, with the same rules as indoors: sensors without a reading are left out, the median is held through a short dropout, and a sensor far from the median is shown as warmer or colder than the rest. There is no lowest allowed outdoors, so nothing like the cold room check applies. A sensor cannot be both an outdoor and an indoor sensor.

The details, by the code they apply to:

### `custom_components/kompromiss/__init__.py`

- In `async_migrate_entry`: Version 8 turns the one outdoor sensor into a list, as version 4 did for the indoor sensor.

### `custom_components/kompromiss/sensor.py`

- `ActualOutdoorTemperatureSensor`: Shows the median the plan uses, no longer the one configured sensor's state, with each sensor and the outliers as attributes like the indoor temperature.

### `custom_components/kompromiss/status.py`

- In `problems`: An outdoor sensor that stops reporting while others still do is a warning of its own, as indoors; the plan goes on with the rest.

### `custom_components/kompromiss/services/forecast.py`

- `at`: The forecast for now, interpolated between its hours, so the panel can show how far the sensors are from the grid cell's forecast. None outside the forecast.

### `custom_components/kompromiss/frontend/src/lib/indoor.ts`

- `OUTLIER_DISTANCE`: Matches OUTLIER_DISTANCE in indoor.py, so the setup preview marks the same sensors the backend does.

### `custom_components/kompromiss/frontend/src/lib/components/OutdoorVote.svelte`

- Module: Each outdoor sensor on one shared axis, sorted warmest first, with a dashed line through the middle reading the plan follows. With a weather entity, a dotted line marks the forecast for now and the gap to the middle reading is shaded, since that gap is what the plan carries into the forecast and lets fade (ADR 0013).

### `custom_components/kompromiss/frontend/src/lib/components/SetupView.svelte`

- In `toggleOutdoor`: Several outdoor sensors can be ticked, so the step needs a Next button to move on instead of closing on the first choice.

### `custom_components/kompromiss/frontend/src/lib/components/ForecastChart.svelte`

- `outdoor`: Before now, the median of every outdoor sensor as Home Assistant recorded them, as for the indoor sensors.

## Consequences

One sensor in the sun cannot move the plan once there are three. Entries saved before version 8 hold a string and are migrated; `entity_ids` also reads a string, so an entry that has not been migrated yet still loads.
