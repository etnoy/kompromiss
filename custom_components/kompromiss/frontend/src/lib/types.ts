// Shapes exchanged with the kompromiss/* websocket commands in websocket_api.py.
// Replies are decoded with these schemas, so a payload the panel does not
// understand fails with a readable error instead of breaking a component.

import * as Schema from "effect/Schema";

export const SettingKind = Schema.Literals([
  "number",
  "integer",
  "boolean",
  "text",
  // A sensor entity ID, or an empty string for none.
  "sensor",
  // Several sensor entity IDs. Only the panel's indoor sensors field uses it.
  "sensors",
  // Where prices come from: "nordpool:<area>", "tibber" or a price sensor's
  // entity ID, or an empty string until the user chooses.
  "price_source",
  // A number or input_number entity ID for the device that feeds the heat
  // pump, or an empty string for none.
  "output",
  // A weather entity with an hourly forecast, or an empty string for none.
  "weather",
  // A number shown as a slider between its minimum and maximum.
  "slider",
]);

export type SettingKind = typeof SettingKind.Type;

export const SettingGroup = Schema.Literals([
  // The outdoor and indoor sensors; the panel adds these fields itself.
  "sensors",
  "output",
  "comfort",
  "price",
  "weather",
  "heat_pump",
  "building",
  "optimizer",
]);

export type SettingGroup = typeof SettingGroup.Type;

export const SettingValue = Schema.Union([
  Schema.Number,
  Schema.Boolean,
  Schema.String,
]);

export type SettingValue = typeof SettingValue.Type;

export const Settings = Schema.Record(Schema.String, SettingValue);

export type Settings = typeof Settings.Type;

const NullableNumber = Schema.NullOr(Schema.Number);

const NullableString = Schema.NullOr(Schema.String);

// Somewhere prices can come from: a Nord Pool area, Tibber or a price sensor.
export const PriceSource = Schema.Struct({
  id: Schema.String,
  provider: Schema.Literals(["nordpool", "tibber", "sensor"]),
  name: Schema.String,
  // null when the provider does not say.
  currency: NullableString,
});

export type PriceSource = typeof PriceSource.Type;

export const SettingDefinition = Schema.Struct({
  key: Schema.String,
  group: SettingGroup,
  kind: SettingKind,
  default: SettingValue,
  minimum: NullableNumber,
  maximum: NullableNumber,
  step: NullableNumber,
  unit: NullableString,
});

export type SettingDefinition = typeof SettingDefinition.Type;

export const PlanStep = Schema.Struct({
  start: Schema.String,
  end: Schema.String,
  indoor: NullableNumber,
  heat: NullableNumber,
  simulated_outdoor: NullableNumber,
  offset: NullableNumber,
  // Forecast outdoor temperature. Absent unless a weather forecast is set up.
  outdoor: Schema.optional(NullableNumber),
  // The radiators' or the floor slab's temperature, as the filter estimates
  // it. Absent from older versions.
  emitter: Schema.optional(NullableNumber),
  // Supply water the plan expects: the learned supply curve for the
  // temperature sent, or the emitter's temperature while the heat pump idles.
  supply: Schema.optional(NullableNumber),
});

export type PlanStep = typeof PlanStep.Type;

export const PricePoint = Schema.Struct({
  start: Schema.String,
  end: NullableString,
  price: Schema.Number,
});

export type PricePoint = typeof PricePoint.Type;

export const ReadinessStatus = Schema.Literals(["done", "waiting", "failed"]);

export type ReadinessStatus = typeof ReadinessStatus.Type;

// One thing the first plan needs, in the order the integration checks them.
export const ReadinessStep = Schema.Struct({
  step: Schema.Literals(["outdoor_sensor", "indoor_sensor", "prices", "plan"]),
  status: ReadinessStatus,
  entity_id: NullableString,
  name: NullableString,
  state: NullableString,
  error: NullableString,
});

export type ReadinessStep = typeof ReadinessStep.Type;

// Whether the heat pump follows the temperature Kompromiss sends, judged from
// its supply water against the heat curve.
export const SupplyStatus = Schema.Literals([
  "no_sensor",
  "waiting",
  "following",
  "catching_up",
  "real_outdoor",
  "warmer",
  "colder",
]);

export type SupplyStatus = typeof SupplyStatus.Type;

export const Supply = Schema.Struct({
  entity_id: NullableString,
  status: SupplyStatus,
  // Smoothed reading, what the heat pump aims for (its reported setpoint, or
  // the heat curve for the temperature sent) and what the heat curve gives
  // for the real outdoor temperature.
  measured: NullableNumber,
  expected: NullableNumber,
  expected_real: NullableNumber,
  // The heat pump's reported heating setpoint sensor and its latest reading.
  setpoint_entity_id: Schema.optional(NullableString),
  setpoint: Schema.optional(NullableNumber),
});

export type Supply = typeof Supply.Type;

// Whether the heat pump reads the outdoor temperature it was sent.
export const Reported = Schema.Struct({
  entity_id: NullableString,
  status: Schema.Literals([
    "no_sensor",
    "unavailable",
    "waiting",
    "matching",
    "differs",
  ]),
  // The heat pump's reading, and what it should be.
  value: NullableNumber,
  expected: NullableNumber,
});

export type Reported = typeof Reported.Type;

// How the plans' forecasts did at one lead, against assuming nothing changes.
// The error is measured minus predicted, so a positive bias means warmer than
// expected.
export const Accuracy = Schema.Struct({
  lead: Schema.Number,
  count: Schema.Number,
  bias: NullableNumber,
  mean_abs: NullableNumber,
  // The mean error of assuming the reading `lead` hours earlier holds, and
  // one minus the ratio of the two. Older backends leave them out.
  no_change_mean_abs: Schema.optional(NullableNumber),
  skill: Schema.optional(NullableNumber),
});

export type Accuracy = typeof Accuracy.Type;

// How the house model describes the house.
export const HouseDescription = Schema.Struct({
  // How far the room settles per degree of supply water, 0 to 1.
  supply_gain: Schema.Number,
  // The two time constants with the supply held, in hours.
  fast_hours: Schema.Number,
  slow_hours: Schema.Number,
});

export type HouseDescription = typeof HouseDescription.Type;

// One fit of the house to its history.
export const Fit = Schema.Struct({
  status: Schema.String,
  fitted_at: Schema.optional(NullableNumber),
  hours: Schema.optional(Schema.Number),
  confidence: Schema.optional(Schema.String),
  model: Schema.optional(HouseDescription),
  skill: Schema.optional(Schema.Array(Accuracy)),
  prior_skill: Schema.optional(Schema.Array(Accuracy)),
});

export type Fit = typeof Fit.Type;

// How far each thing trust needs has come, next to what it needs.
export const LearningProgress = Schema.Struct({
  // Hours with indoor and outdoor readings; a fit needs history_needed.
  history_hours: Schema.Number,
  history_needed: Schema.Number,
  // Spread of what the heat pump was told over two days, in K.
  swing: NullableNumber,
  swing_needed: Schema.Number,
  // Six-hour forecasts checked against what was measured, and their mean
  // absolute error in K, which earns full trust at error_needed.
  forecasts: Schema.Number,
  forecasts_needed: Schema.Number,
  error: NullableNumber,
  error_needed: Schema.Number,
  // When the house is fitted next; null before the timers start.
  next_fit_at: NullableNumber,
});

export type LearningProgress = typeof LearningProgress.Type;

// What the plan knows about the house and how far it may act on it.
export const Learning = Schema.Struct({
  // Whether the plan uses rates fitted to this house, or still the prior.
  fitted: Schema.Boolean,
  model: HouseDescription,
  supply_curve: Schema.Struct({
    slope: Schema.Number,
    intercept: Schema.Number,
    // What it was fitted to.
    source: Schema.Literals(["measured", "setpoint", "settings"]),
  }),
  // 0 to 1, earned by how close the plans' forecasts come.
  trust: Schema.Number,
  // How far the plan may move from the real outdoor temperature, in °C;
  // null when unlimited.
  authority: NullableNumber,
  // How much of the savings slider's weight on prices trust lets count, 0
  // to 1; at 0 the plan aims for comfort alone.
  price_share: Schema.Number,
  // Whether the plan adds a slow square wave so the fit has data.
  probing: Schema.Boolean,
  filter: Schema.Struct({
    emitter: NullableNumber,
    // K/h the room warms from what the model does not explain.
    disturbance: Schema.Number,
  }),
  fit: Schema.NullOr(Fit),
  // The plans' own forecasts over the last week.
  accuracy: Schema.NullOr(Schema.Array(Accuracy)),
  progress: LearningProgress,
});

export type Learning = typeof Learning.Type;

export const IndoorSensor = Schema.Struct({
  entity_id: Schema.String,
  // Null when Home Assistant has no such entity.
  name: NullableString,
  value: NullableNumber,
  // Stayed below the lowest allowed long enough that the plan holds back no
  // heat. Older backends leave it out.
  too_cold: Schema.optional(Schema.Boolean),
});

export type IndoorSensor = typeof IndoorSensor.Type;

export const Snapshot = Schema.Struct({
  // Hash of the panel bundle Home Assistant serves.
  panel_version: Schema.optional(NullableString),
  entry_id: Schema.String,
  title: Schema.String,
  // False while paused with the Enabled switch. Older backends leave it out.
  enabled: Schema.optional(Schema.Boolean),
  solved_at: NullableNumber,
  // When the next plan is due if no sensor changes first.
  next_plan_at: NullableNumber,
  computation_ms: NullableNumber,
  // Null and empty until the sensors are chosen in the panel. The plan follows
  // the median of the indoor sensors.
  sensors: Schema.Struct({
    outdoor: NullableString,
    indoor: Schema.Array(Schema.String),
  }),
  // Each indoor sensor's reading at the last plan.
  indoor_sensors: Schema.Array(IndoorSensor),
  now: Schema.Struct({
    indoor: NullableNumber,
    outdoor: NullableNumber,
    simulated_outdoor: NullableNumber,
    offset: NullableNumber,
    heat: NullableNumber,
  }),
  plan: Schema.Array(PlanStep),
  supply: Supply,
  reported: Reported,
  learning: Learning,
  // How much cheaper the plan is than one for comfort alone, as a share;
  // null without prices.
  savings: Schema.optional(NullableNumber),
  readiness: Schema.Array(ReadinessStep),
  prices: Schema.Array(PricePoint),
  price: Schema.Struct({
    enabled: Schema.Boolean,
    // The chosen source; null until the user chooses one, or when it is gone.
    source: Schema.NullOr(PriceSource),
    // Every source there is to choose from.
    sources: Schema.Array(PriceSource),
    // Whether the last plan followed the prices: false when they were
    // missing, null before the first plan.
    followed: Schema.NullOr(Schema.Boolean),
  }),
  // The weather entity whose hourly forecast the plan follows.
  weather: Schema.Struct({
    entity_id: NullableString,
    // When the forecast the plan uses was fetched; null without one.
    updated_at: NullableNumber,
    // Why the last fetch failed; the plan then holds the outdoor reading.
    error: NullableString,
  }),
  // What was last set on the device that feeds the heat pump.
  output: Schema.Struct({
    entity_id: NullableString,
    value: NullableNumber,
    // "fallback" is the real outdoor temperature, sent when there is no plan.
    source: Schema.NullOr(Schema.Literals(["plan", "fallback"])),
    // "unavailable", or why Home Assistant refused the value.
    error: NullableString,
  }),
  settings: Settings,
  definitions: Schema.Array(SettingDefinition),
});

export type Snapshot = typeof Snapshot.Type;

// One quarter hour of history from kompromiss/history: the means of what each
// plan saw, and what plans made 1, 3 and 6 hours earlier expected indoors.
export const HistoryRow = Schema.Struct({
  start: Schema.String,
  end: Schema.String,
  indoor: NullableNumber,
  outdoor: NullableNumber,
  // The temperature the heat pump was told: the plan's, or the real outdoor
  // temperature without a plan or while paused.
  told: NullableNumber,
  // The heat the model expects for that, in percent of what holds the target
  // at the outdoor temperature then. There is no heat meter.
  heat: NullableNumber,
  // Null unless prices steered the plan.
  price: NullableNumber,
  paused: Schema.Boolean,
  // The measured supply water temperature, averaged over time. Null without
  // a supply sensor.
  supply: Schema.optional(NullableNumber),
  // The heat pump's reported heating setpoint, averaged over time. Null
  // without a setpoint sensor.
  setpoint: Schema.optional(NullableNumber),
  // What the supply curve gives for `told`, only from kompromiss/history.
  supply_expected: Schema.optional(NullableNumber),
  // Keyed by lead in hours, as a string.
  predicted: Schema.Record(Schema.String, NullableNumber),
});

export type HistoryRow = typeof HistoryRow.Type;

// Home Assistant's recorded states, as history/history_during_period sends
// them with minimal_response: the state and when it began, in Unix seconds.
export const RecordedStates = Schema.Record(
  Schema.String,
  Schema.Array(Schema.Struct({ s: Schema.String, lu: Schema.Number })),
);

export type RecordedStates = typeof RecordedStates.Type;

export const History = Schema.Struct({
  leads: Schema.Array(Schema.Number),
  rows: Schema.Array(HistoryRow),
  accuracy: Schema.Array(Accuracy),
});

export type History = typeof History.Type;

export const EntrySummary = Schema.Struct({
  entry_id: Schema.String,
  title: Schema.String,
});

export type EntrySummary = typeof EntrySummary.Type;

export const SaveResult = Schema.Union([
  Schema.Struct({ saved: Schema.Literal(true), settings: Settings }),
  Schema.Struct({
    saved: Schema.Literal(false),
    field: NullableString,
    error: Schema.String,
  }),
]);

export type SaveResult = typeof SaveResult.Type;

// A sensor that reports a temperature, offered when choosing sensors.
export const TemperatureSensor = Schema.Struct({
  entity_id: Schema.String,
  name: Schema.String,
  state: Schema.String,
  unit: NullableString,
  area: NullableString,
});

export type TemperatureSensor = typeof TemperatureSensor.Type;

export const SaveSensorsResult = Schema.Union([
  Schema.Struct({ saved: Schema.Literal(true) }),
  Schema.Struct({
    saved: Schema.Literal(false),
    field: Schema.Literals(["outdoor", "indoor"]),
    error: Schema.String,
  }),
]);

export type SaveSensorsResult = typeof SaveSensorsResult.Type;

export interface OutgoingMessage {
  type: string;
  entry_id?: string;
  settings?: Settings;
  outdoor?: string;
  indoor?: readonly string[];
  // For kompromiss/overview's summary sentence.
  language?: string;
  // How far back kompromiss/history reaches.
  hours?: number;
  // Hours of history kompromiss/overview sends with the plan.
  history_hours?: number;
  // For Home Assistant's history/history_during_period.
  start_time?: string;
  entity_ids?: readonly string[];
  minimal_response?: boolean;
  no_attributes?: boolean;
  significant_changes_only?: boolean;
}

// The parts of Home Assistant's websocket connection the panel uses. Replies
// arrive as parsed JSON and are decoded with the schemas above.
export interface Connection {
  sendMessagePromise(message: OutgoingMessage): Promise<Schema.Json>;
  subscribeMessage(
    callback: (message: Schema.Json) => void,
    message: OutgoingMessage,
    options?: { resubscribe?: boolean },
  ): Promise<() => Promise<void>>;
  addEventListener(event: "ready", listener: () => void): void;
  removeEventListener(event: "ready", listener: () => void): void;
}

export interface HomeAssistant {
  connection: Connection;
  language?: string;
  locale?: { language?: string; time_format?: string };
  themes?: { darkMode?: boolean };
}

export type View = "forecast" | "settings";
