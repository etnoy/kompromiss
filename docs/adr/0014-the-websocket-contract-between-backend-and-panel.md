# 14. The websocket contract between backend and panel

- Status: Accepted
- Date: 2026-12-09

## Context

The panel and the dashboard card talk to the integration over kompromiss/* websocket commands. A page can run an older bundle than the backend serves, and Home Assistant restarts drop the socket.

## Decision

Every reply is decoded with Effect schemas, so an unknown payload fails with a readable error. Optional fields are optional in the schema. The panel version is sent with every snapshot so an outdated page reloads. Transient rejections during a restart are retried with backoff. The card uses one read-only command any user may call.

The details, by the code they apply to:

### `custom_components/kompromiss/frontend/src/lib/card.ts`

- Module: What the dashboard card reads from Home Assistant. The card subscribes to kompromiss/overview, the one websocket command every user may use: it is read-only and holds nothing the integration's entities do not already show.
- `THRESHOLD`: Offsets this small do not change what the heat pump does. Matches the panel and status.py.
- `CardHass`: The parts of Home Assistant's hass object the card uses.
- `reason`: Names the message, for example error_output_unavailable.
- `summary`: The status as a sentence, in the language the card asked for.
- `outdoor`: Forecast outdoor temperature; absent without a weather forecast.
- `prices`: Empty unless prices steer the plan.
- `followOverview`: Follows the overview until the returned function is called. A reply the card cannot read, or a refused subscription, arrives as null.
- In `followOverview`: Home Assistant subscribes again after the socket reconnects.
- In `followOverview`: The socket may already be closed, leaving nothing to release.
- `followOverview` › `Direction`: Which way the plan pushes the heat pump. "less" means it is told it is warmer outside than it is, so it holds back.
- `direction` › `series`: One quantity from the plan or the history, skipping steps without it.
- `series` › `upcoming`: The steps that end after now and start within the next hours.
- `upcoming` › `recent`: The steps that end within the last hours and start before now.
- `recent` › `gapScale`: Where the real and the sent outdoor temperature sit on the card's scale, as percentages of its width. The scale widens with the gap, so a large adjustment looks large, and leaves room beside each mark for its label.

### `custom_components/kompromiss/frontend/src/lib/session.ts`

- Module: Talks to the kompromiss/* websocket commands and keeps the latest snapshot. The websocket work runs as Effect programs. Loading the entries and following an entry's snapshots run in one fiber at a time: starting a new one interrupts the last, which closes its subscription before the next one opens.
- Module: Effect modules are imported one by one; the "effect" barrel defeats tree shaking and would add most of the library to the panel bundle.
- `SessionStatus`: "outdated" means Home Assistant serves a newer panel than this page runs.
- `outdated`: The panel version Home Assistant serves, once it differs from this one.
- `HomeAssistantError`: Home Assistant rejected a websocket command. Transient rejections come from a restart: the socket dropped, or Kompromiss is not set up again yet.
- `NotConnected` › `OutdatedPanel`: Home Assistant serves a newer panel, usually after an update and restart. This page's code may not read the new snapshots, so it has to reload.
- `OutdatedPanel` › `RejectionReason`: Home Assistant rejects a command with { code, message }. The websocket library rejects with a whole result message when the socket drops.
- `OutdatedPanel` › `TRANSIENT_CODES`: 3 is the websocket library's "connection lost". The other two are what Home Assistant answers while it is still setting Kompromiss up.
- `request` › `checkVersion`: Checked before the snapshot is decoded, since a newer snapshot may not match this version's schemas.
- `checkVersion` › `snapshots`: Snapshots for one entry. The subscription lives as long as the stream runs. Only the newest snapshot matters, so a slow consumer skips stale ones.
- In `snapshots`: The session subscribes again itself once the socket is back.
- In `snapshots`: The socket may already be closed, leaving nothing to release.
- `load` › `QUIET_FAILURES`: How many transient failures in a row pass before the panel says so. With the backoff below that is about half a minute, longer than a normal restart.
- `load` › `backoff`: 1, 2, 4, 8 … seconds between attempts, never more than 30.
- In `PanelSession`: The hash in this bundle's URL; null when it is not known, as in tests.
- In `PanelSession`: Home Assistant keeps the same connection object across a restart and fires "ready" once the socket is open again. The old subscription died with the socket, so load everything again.
- In `temperatureSensors`: What was measured, told the heat pump and forecast over the last hours.
- In `history`: What Home Assistant recorded for these entities since `start`, every change, without attributes.
- In `recorded`: On success the subscription sends a snapshot with the new sensors.
- In `saveSensors`: Forget what was learned about the house. The subscription then sends a snapshot planned from the prior.
- In `clearLearned`: Replace the running program. The previous one is interrupted first, so its subscription is released even when it was still being opened. Transient failures are retried. The panel keeps what it showed and only reports the failure once it has lasted a while.

### `custom_components/kompromiss/frontend/src/lib/types.ts`

- Module: Shapes exchanged with the kompromiss/* websocket commands in websocket_api.py. Replies are decoded with these schemas, so a payload the panel does not understand fails with a readable error instead of breaking a component.
- `sensor`: A sensor entity ID, or an empty string for none.
- `sensors`: Several sensor entity IDs. Only the panel's indoor sensors field uses it.
- `price_source`: Where prices come from: "nordpool:<area>", "tibber" or a price sensor's entity ID, or an empty string until the user chooses.
- `output`: A number or input_number entity ID for the device that feeds the heat pump, or an empty string for none.
- `weather`: A weather entity with an hourly forecast, or an empty string for none.
- `slider`: A number shown as a slider between its minimum and maximum.
- `sensors`: The outdoor and indoor sensors; the panel adds these fields itself.
- `PriceSource`: Somewhere prices can come from: a Nord Pool area, Tibber or a price sensor.
- `currency`: null when the provider does not say.
- `outdoor`: Forecast outdoor temperature. Absent unless a weather forecast is set up.
- `supply`: Supply water the plan expects: the learned supply curve for the temperature sent, or the emitter's temperature while the heat pump idles.
- `ReadinessStep`: One thing the first plan needs, in the order the integration checks them.
- `SupplyStatus`: Whether the heat pump follows the temperature Kompromiss sends, judged from its supply water against the heat curve.
- `measured`: Smoothed reading, what the heat pump aims for (its reported setpoint, or the heat curve for the temperature sent) and what the heat curve gives for the real outdoor temperature.
- `setpoint_entity_id`: The heat pump's reported heating setpoint sensor and its latest reading.
- `Reported`: Whether the heat pump reads the outdoor temperature it was sent.
- `value`: The heat pump's reading, and what it should be.
- `Accuracy`: How the plans' forecasts did at one lead, against assuming nothing changes. The error is measured minus predicted, so a positive bias means warmer than expected.
- `supply_gain`: How far the room settles per degree of supply water, 0 to 1.
- `fast_hours`: The two time constants with the supply held, in hours.
- `LearningProgress`: How far each thing confidence needs has come, next to what it needs.
- `history_hours`: Hours with indoor and outdoor readings; a fit needs history_needed.
- `swing`: Spread of what the heat pump was told over two days, in K.
- `forecasts`: Six-hour forecasts checked against what was measured, and their mean absolute error in K, which earns full confidence at error_needed.
- `next_fit_at`: When the house is fitted next; null before the timers start.
- `Learning`: What the plan knows about the house and how far it may act on it.
- `fitted`: Whether the plan uses rates fitted to this house, or still the prior.
- `source`: What it was fitted to.
- `confidence`: 0 to 1, earned by how close the plans' forecasts come.
- `authority`: How far the plan may move from the real outdoor temperature, in °C; null when unlimited.
- `price_share`: How much of the savings slider's weight on prices confidence lets count, 0 to 1; at 0 the plan aims for comfort alone.
- `probing`: Whether the plan adds a slow square wave so the fit has data.
- `disturbance`: K/h the room warms from what the model does not explain.
- `accuracy`: The plans' own forecasts over the last week.
- `name`: Null when Home Assistant has no such entity.
- `panel_version`: Hash of the panel bundle Home Assistant serves.
- `next_plan_at`: When the next plan is due if no sensor changes first.
- `problems`: What is wrong now, each with the same `key` and `values` as the Repairs issue it raises. The panel shows them at once; Repairs waits until each has lasted its delay. Older backends leave it out.
- `sensors`: Null and empty until the sensors are chosen in the panel. The plan follows the median of the indoor sensors.
- `indoor_sensors`: Each indoor sensor's reading at the last plan.
- `measured_savings`: What the heat pump's electricity cost over the complete quarter hours of the last 7 days that have both a power reading and a price, against the mean of those prices times the same energy. `saved` is in the price's currency, `share` is `saved` over that flat cost, and `quarters` holds each quarter's price and kWh. Null without power sensors, without followed prices or with no energy used.
- `source`: The chosen source; null until the user chooses one, or when it is gone.
- `followed`: Whether the last plan followed the prices: false when they were missing, null before the first plan.
- `weather`: The weather entity whose hourly forecast the plan follows.
- `updated_at`: When the forecast the plan uses was fetched; null without one.
- `error`: Why the last fetch failed; the plan then holds the outdoor reading.
- `output`: What was last set on the device that feeds the heat pump.
- `source`: "fallback" is the real outdoor temperature, sent when there is no plan.
- `error`: "unavailable", or why Home Assistant refused the value.
- `HistoryRow`: One quarter hour of history from kompromiss/history: the means of what each plan saw, and what plans made 1, 3 and 6 hours earlier expected indoors.
- `told`: The temperature the heat pump was told: the plan's, or the real outdoor temperature without a plan or while paused.
- `heat`: The heat the model expects for that, in percent of what holds the target at the outdoor temperature then. There is no heat meter.
- `price`: Null unless prices steered the plan.
- `supply`: The measured supply water temperature, averaged over time. Null without a supply sensor.
- `setpoint`: The heat pump's reported heating setpoint, averaged over time. Null without a setpoint sensor.
- `supply_expected`: What the supply curve gives for `told`, only from kompromiss/history.
- `predicted`: Keyed by lead in hours, as a string.
- `RecordedStates`: Home Assistant's recorded states, as history/history_during_period sends them with minimal_response: the state and when it began, in Unix seconds. The panel draws what was measured and sent from these at 1 minute steps, since the quarter-hour history hides how a heat pump cycles. A line falls back to the quarter hours when the recorder lacks any of its sensors.
- `power` › `scales`: Watts per unit of each power sensor's reading. The recorded states carry no unit.
- `TemperatureSensor`: A sensor that reports a temperature, offered when choosing sensors.
- `language`: For kompromiss/overview's summary sentence.
- `hours`: How far back kompromiss/history reaches.
- `history_hours`: Hours of history kompromiss/overview sends with the plan.
- `start_time`: For Home Assistant's history/history_during_period.
- `Connection`: The parts of Home Assistant's websocket connection the panel uses. Replies arrive as parsed JSON and are decoded with the schemas above.

### `custom_components/kompromiss/api/websocket_api.py`

- `_CARD_LEAD`: The 3-hour forecast is the one the card shows against the measurement.
- `_CARD_HISTORY_HOURS`: How far back the card may ask to look.
- `_plan` › `outdoor`: Only when the plan followed a weather forecast.
- `learning` › `live_confidence`: Confidence from the plans' own forecasts, and from the fit's.
- `learning` › `recent_cap`: The most confidence the last day's forecasts allow, None with too few: it falls at once to what they earn and rises slowly towards it.
- `learning` › `comfort_margin`: Target less the lowest allowed indoor temperature, in K, which the forecasts' error is judged against.
- `snapshot` › `panel_version`: Hash of the panel bundle Home Assistant serves now.
- `snapshot` › `enabled`: Off while paused with the Enabled switch.
- `snapshot` › `indoor`: The plan follows the median of these.
- `snapshot` › `savings`: How much the plan saves against one for comfort alone; None without prices.
- `snapshot` › `setpoint_entity_id`: The supply temperature the heat pump reports it aims for.
- `snapshot` › `learning`: What is known about the house and how far the plan may act; see learning.py.
- `_price` › `source`: None until the user chooses one.
- `_price` › `followed`: False when the last plan had no prices to follow.
- `overview` › `offset`: Positive when the heat pump is told it is warmer than it is.
- `overview` › `outdoor`: Only when the plan followed a weather forecast.
- `overview` › `history`: For the hours before now: the measured indoor temperature, the forecast made three hours earlier and how far the temperature told the heat pump was from the real one.
- `overview` › `entry_id`: The first loaded entry when left out; the card does not know the IDs.
- `overview` › `language`: For the summary sentence; Home Assistant's language when left out.
- `overview` › `history_hours`: Hours of history before now; none when left out.
- `history` › `told`: What the supply curve gives for what the heat pump was told, to set the measured supply water against.
- In `_ws_save_settings`: Validation failures are an expected answer, so they are a result the panel can attach to the offending field rather than a command error.
- `_ws_temperature_sensors` › `indoor`: One or more sensors; the plan follows their median.

## Consequences

Changing a field means changing websocket_api.py and types.ts together.
