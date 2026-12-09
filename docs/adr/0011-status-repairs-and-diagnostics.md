# 11. Status, Repairs and diagnostics

- Status: Accepted
- Date: 2026-12-09

## Context

Users need to know whether Kompromiss is acting, waiting or broken, and automations need a stable reason to key on.

## Decision

Status is one of a few fixed states with a reason, an optional note and an optional detail. Faults become Repairs issues only after they have lasted, and each issue is tied to the status reason behind it. Diagnostics carry settings, the learned model and a month of history in columns, with long attributes shortened.

The details, by the code they apply to:

### `custom_components/kompromiss/diagnostics.py`

- `_MAX_ATTRIBUTE_ITEMS`: Longer lists and dicts in entity attributes, such as a price sensor's prices, are replaced by their length. The plan and prices are already in the file.
- `ROWS_HOURS`: Hours of history in full rows; the month is in history.columns.
- `_derived` › `coldest_for_supply`: Where the heat curve setting reaches the maximum supply temperature; the learned supply curve may put it elsewhere.
- `_entities` › `price`: Nord Pool and Tibber are read through their services, not an entity.
- In `_panel`: The settings have their own section, with defaults.
- `_panel` › `learned`: In its own section, with the fit's details.

### `custom_components/kompromiss/issues.py`

- `Rule` › `delay`: Seconds the fault has to last before it is shown.
- `Rule` › `indoor_sensor_silent`: Battery sensors often drop out for a few minutes.
- `Rule` › `prices_failed`: Price outages at Nord Pool or Tibber are usually short.
- `Rule` › `_REASONS`: The status reason behind each issue, so the two cannot drift apart.
- `Rule` › `error_indoor_silent`: Only status.problems reports this, like error_prices.
- `Rule` › `error_prices`: Only status.problems reports this; the status itself just adds a note.
- In `active`: Both the outdoor and indoor sensors can be missing.

### `custom_components/kompromiss/status.py`

- `THRESHOLD`: Offsets this small do not change what the heat pump does. Matches the panel.
- `MAX_STATE_LENGTH`: Home Assistant caps a state at 255 characters.
- `Status` › `SETUP`: No temperature sensors chosen yet.
- `Status` › `WAITING`: Something the plan needs is not ready; the heat pump runs on its own.
- `Status` › `ACTIVE`: The plan reaches the heat pump.
- `Status` › `PLANNING_ONLY`: Kompromiss plans, but no device is chosen to send the plan to.
- `Status` › `PAUSED`: Turned off with the Enabled switch.
- `Report` › `reason`: Which message describes it, also exposed for automations.
- `Report` › `detail`: The error text behind an error status, when there is one.
- `Report` › `note`: Which message adds to the summary, such as that prices are missing.
- In `Report`: One sentence per line reads better than wrapped strings when comparing the languages.
- `Report` › `_TEMPERATURES`: Placeholders that hold a temperature, and the one that holds a difference.
- `report` › `note`: Price control is on but the plan had no prices to follow.
- `problems` › `silent`: Each room is checked against the lowest allowed on its own, so a sensor that stops reporting leaves its room unwatched, even while the others keep the plan going. Sensors that do not exist at all are reported above.
- In `problems`: Without prices the plan aims for comfort alone, so the status only adds a note. A price source that stays broken still needs fixing.
- In `problems`: A paused heat pump is meant to follow the real outdoor temperature.
- In `_unready`: Without prices the plan aims for comfort alone; the note says so.
- In `_unready`: With several indoor sensors, the plan waits for all of them.
- `_format` › `number`: Swedish writes a decimal comma and a real minus sign.

## Consequences

Short outages do not reach Repairs. Swedish and English status messages are kept side by side, one sentence per line.
