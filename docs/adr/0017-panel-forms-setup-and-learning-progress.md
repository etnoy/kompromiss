# 17. Panel forms, setup and learning progress

- Status: Accepted
- Date: 2026-12-09

## Context

Settings are edited in the panel, not in a config flow, and first-time setup chooses the sensors.

## Decision

The settings form holds text drafts and sends only changed fields; the sensors travel as two extra fields saved with their own command. Cross-field rules match the backend. Setup lists likely outdoor sensors first. The checklist and the learning steps show one step at a time.

The details, by the code they apply to:

### `custom_components/kompromiss/frontend/src/lib/components/LearnedModel.svelte`

- Module: The learned thermal model: the time constants Kompromiss found for the house, its confidence, and what confidence still waits for. It sits on the forecast page, below the indoor sensors, since it changes with every fit and is read, not set.
- `percent` › `detail`: The sentence under an unfinished step: where it stands and, where time alone settles it, how long is left.

### `custom_components/kompromiss/frontend/src/lib/components/ForgetLearned.svelte`

- Module: The button that forgets what was learned, under Settings, House model. Clearing asks first, then acts at once and is not part of the settings form's unsaved changes.
- `confirmed` › `backdrop`: A click on the backdrop lands on the dialog itself and cancels.
- In `clear`: Native, so it opens above Home Assistant and keeps the panel's styles. Cancel comes first and takes the focus.

### `custom_components/kompromiss/frontend/src/lib/components/SettingField.svelte`

- `sensors`: Choices for a sensor setting; null while they load.
- `hass`: Home Assistant, once its entity picker is loaded; null keeps the panel's own list.
- `price`: The price sources to choose from, for the price source field.
- `chosenSource` › `missingSource`: A chosen source that is gone, such as a sensor that has not loaded yet, stays visible instead of looking unset.
- `missingSource` › `required`: The outdoor and indoor sensors cannot be left empty; planning needs both.
- `help` › `ends`: The named ends of a slider, such as comfort and savings.
- `ends` › `share`: Where a slider stands, from 0 at the low end to 100 at the high end.
- `share` › `sliderText`: The slider's value in words, such as "45 % towards savings".
- In `fallback`: Only numbers have a default worth showing.
- `fallback` › `missing`: A saved sensor that no longer reports a temperature stays selectable, so the field still shows what is saved.
- In `sensorLabel`: One trade-off with two ends, so the ends are named and the number is secondary.
- In `sensorLabel`: Nothing is chosen for the user; prices wait until they pick.

### `custom_components/kompromiss/frontend/src/lib/components/SettingsView.svelte`

- `sensors`: Choices for sensor settings. A failed load leaves only "none" and the saved sensor to choose from.
- `picker`: Home Assistant's own entity picker replaces the sensor list once it loads.
- `draftNumber`: The heat curve preview follows the draft as the user types.
- `definitions` › `saved`: What is saved, with the outdoor and indoor sensors as two more fields.
- In `dirty`: Take new values from Home Assistant into fields the user has not touched.
- `save` › `rejected`: Show why Home Assistant refused a save next to the field it names.
- `rejected` › `jump`: Anchor links would change Home Assistant's URL, so scroll instead.
- `groupTitle` › `weatherNote`: Whether the saved weather entity is giving the plan a forecast.

### `custom_components/kompromiss/frontend/src/lib/components/SetupView.svelte`

- `SEARCH_FROM`: The search box only earns its place once the list gets long.
- `outdoor`: One outdoor sensor, and any number of indoor ones whose middle reading the plan follows.
- `ready` › `outdoorOpen`: The outdoor question closes once answered. The indoor one stays open, since there is no telling when someone has ticked their last room.
- `indoorOpen` › `preview`: What the plan would follow with the sensors ticked so far.
- `chooseOutdoor` › `indoor`: A sensor cannot count as both outside and inside.
- In `save`: On success the next snapshot carries the sensors and the panel moves on to the first-plan checklist by itself.

### `custom_components/kompromiss/frontend/src/lib/components/StartupChecklist.svelte`

- `label` › `reading`: A finished sensor shows its reading with the mark it has in the forecast.

### `custom_components/kompromiss/frontend/src/lib/i18n/translations.ts`

- Module: Panel text lives in en.json and sv.json next to this file. English is the source of truth: every key in sv.json must exist in en.json, and a missing Swedish key falls back to English. Placeholders look like {name}.

### `custom_components/kompromiss/frontend/src/lib/learning.ts`

- `phase`: Current while it moves, or while it is the first unfinished step; pending while it waits for an earlier one.
- `share`: How far towards its goal, 0 to 1; null for the fit, which is done or not.
- `CHECKS_PER_HOUR`: Six-hour forecasts are made, and so checked, every quarter hour.
- `clamp` › `learningSteps`: What confidence still waits for, in the order it usually arrives: enough history, enough variation in what the heat pump was told, a fit that beats the typical house, and forecasts that, checked often enough, come close enough to what was measured. The forecasts are checked whether or not the house is fitted, so a later step can move while an earlier one is unfinished.
- `learningSteps` › `done`: A confident fit has seen enough variation, wherever it was.
- `learningSteps` › `share`: As confidence earns it: full at error_needed, nothing at twice that.
- `learningSteps` › `checksHoursLeft`: Whole hours until enough forecasts have been checked, rounded up.
- `checksHoursLeft` › `historyHoursLeft`: Whole hours until there is enough history to fit, rounded up.

### `custom_components/kompromiss/frontend/src/lib/readiness.ts`

- Module: The checklist shown until the first plan exists. The integration reports each step as done, waiting or failed; the panel works on the first step that is not done and leaves the ones after it for later.
- `checklist` › `sensorMessage`: The sensor's name and ID are shown above this line, so it does not repeat them.
- `sensorMessage` › `explain`: What the current or failed step is waiting for, and what happens next.
- `explain` › `priceHours`: Whole hours of prices from the first start to the last end.

### `custom_components/kompromiss/frontend/src/lib/settings.ts`

- Module: Draft handling for the settings form. Inputs hold text until saved, so a half-typed number never reaches Home Assistant.
- `OUTDOOR_SENSOR`: The outdoor and indoor sensors belong to the integration's setup rather than its options and are saved with their own command. The form shows them as two more fields so they share the save bar with everything else. The indoor field holds one or more sensors, joined with commas.
- `withSensors` › `splitChanges`: Separate the sensor fields from the options. Sensors is null when neither changed, otherwise both, since they are saved together.
- `splitChanges` › `Draft`: Text or checkbox state for each setting key, as the form holds it.
- `parseField` › `value`: Accept a decimal comma, which most of the Nordic locales type.
- `parseField` › `reviewDraft`: Compare the draft with saved settings. Only fields that differ are sent.
- `reviewDraft` › `crossFieldErrors`: The same combination rules as validate_settings in settings.py, so the form flags them before saving.
- In `crossFieldErrors`: Planning needs an outdoor sensor and at least one indoor sensor, and the outdoor one cannot also count as indoors.
- `crossFieldErrors` › `coldestForSupply`: The coldest outdoor temperature whose heat curve stays within the warmest supply water, as coldest_for_supply in supply.py. Null when the curve does not get warmer with colder weather, or a value is missing.

### `custom_components/kompromiss/frontend/src/lib/setup.ts`

- Module: Choosing the two temperature sensors in the panel. Sensors whose name, ID or area sound like outdoors are listed first for the outdoor question and last for the indoor one, so the likely answer is near the top of each list.
- `OUTDOOR_WORDS`: Word starts, so "ute" finds "utetemperatur" but not "computer".
- `soundsOutdoor` › `candidates`: Sensors for one question: the other question's choice is left out, likely matches come first, and the search narrows the list by name, ID or area.
- `candidates` › `reading`: A reading the picker can show as a temperature, or null for states such as "unavailable".

## Consequences

A half-typed number never reaches Home Assistant. Validation errors from the backend attach to the field they name.
