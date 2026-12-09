# 9. Indoor sensors: the median and cold rooms

- Status: Accepted
- Date: 2026-12-09

## Context

Houses have several indoor sensors that report in bursts and drop out, and one cold room matters even when the median is fine.

## Decision

The plan follows the median of the indoor sensors. Each room is also checked on its own against the lowest allowed temperature, with a delay and a recovery margin. While any room is too cold the plan holds back no heat. The panel uses the same rules as the backend.

The details, by the code they apply to:

### `custom_components/kompromiss/frontend/src/lib/components/IndoorSensorsField.svelte`

- Module: The indoor sensors as a list: each chosen sensor with its reading and a remove button, and a picker that adds one more.
- `value`: Entity IDs joined with commas, as the settings form holds them.
- In `remove`: A new picker after each change, so it starts empty again.

### `custom_components/kompromiss/frontend/src/lib/components/IndoorVote.svelte`

- Module: Each indoor sensor on one shared axis, with a line through the middle reading the plan follows. Sorted warmest first, so the middle reading is also the middle row. The highest allowed is a quiet line; the lowest allowed shows, in red, once a room comes close to it, since every room is kept above it on its own.
- `minimum`: The comfort band. The setup preview has none yet.
- In `note`: On the side away from the middle line, so it does not cross it.

### `custom_components/kompromiss/frontend/src/lib/indoor.ts`

- Module: Several indoor sensors, and the middle reading Kompromiss plans from. The same rules as indoor.py, so the setup preview matches what the plan uses.
- `NEAR_MINIMUM`: A room this close to the lowest allowed draws the line at it, so the limit shows before a room crosses it.
- `COLD_ROOM_RECOVERY`: A room that was too cold counts as warm again this far above the lowest allowed. Matches COLD_ROOM_RECOVERY in indoor.py.
- `too_cold`: Stayed below the lowest allowed for so long that the plan holds back no heat. Only the backend knows; the setup preview leaves it out.
- `median` › `vote`: The middle reading of sensors the panel only has readings for, such as while choosing them.
- `vote` › `nearMinimum`: Whether any room is close enough to the lowest allowed to show it.
- `nearMinimum` › `at`: Where a temperature sits, from 0 at low to 100 at high.
- `nearMinimum` › `scale`: One axis for every row, wide enough for each reading, the middle and any limits drawn on it, with some room at the ends.
- `scale` › `joinSensors`: The settings form holds every field as text, so the indoor sensors travel through it as one comma-separated string. Entity IDs never contain commas.

### `custom_components/kompromiss/services/indoor.py`

- `OUTLIER_DISTANCE`: A sensor this far from the median is shown as warmer or colder than the rest. The median leaves its exact value out either way; this only explains why.
- `COLD_ROOM_DELAY`: Seconds a room has to stay below the lowest allowed before it counts as too cold, so airing it for a few minutes does not.
- `COLD_ROOM_RECOVERY`: A room that was too cold counts as warm again only this far above the lowest allowed, so a reading that wavers around it does not switch back and forth.
- `__init__` › `_below_since`: When each sensor that is below the lowest allowed first read so.

## Consequences

One bad sensor cannot move the plan. A sensor that stops reporting leaves its own room unwatched, which is reported separately.
