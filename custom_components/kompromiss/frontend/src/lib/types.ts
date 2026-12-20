import * as Schema from "effect/Schema";

export const SettingKind = Schema.Literals([
  "number",
  "integer",
  "boolean",
  "text",
  "sensor",
  "sensors",
  "names",
  "power_sensors",
  "addon_heaters",
  "compressor_sensor",
  "price_source",
  "output",
  "switch",
  "weather",
  "slider",
]);

export type SettingKind = typeof SettingKind.Type;

export const SettingGroup = Schema.Literals([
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

export const PriceSource = Schema.Struct({
  id: Schema.String,
  provider: Schema.Literals(["nordpool", "tibber", "sensor"]),
  name: Schema.String,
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
  outdoor: Schema.optional(NullableNumber),
  // The radiators' or the floor slab's temperature, as the filter estimates
  // it. Absent from older versions.
  emitter: Schema.optional(NullableNumber),
  supply: Schema.optional(NullableNumber),
  power: Schema.optional(NullableNumber),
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

export const ReadinessStep = Schema.Struct({
  step: Schema.Literals(["outdoor_sensor", "indoor_sensor", "prices", "plan"]),
  status: ReadinessStatus,
  entity_id: NullableString,
  name: NullableString,
  state: NullableString,
  error: NullableString,
});

export type ReadinessStep = typeof ReadinessStep.Type;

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
  measured: NullableNumber,
  expected: NullableNumber,
  expected_real: NullableNumber,
  setpoint_entity_id: Schema.optional(NullableString),
  setpoint: Schema.optional(NullableNumber),
  return_entity_id: Schema.optional(NullableString),
  return: Schema.optional(NullableNumber),
  input: Schema.optional(Schema.NullOr(Schema.Literals(["supply", "return"]))),
});

export type Supply = typeof Supply.Type;

export const Reported = Schema.Struct({
  entity_id: NullableString,
  status: Schema.Literals([
    "no_sensor",
    "unavailable",
    "waiting",
    "matching",
    "differs",
  ]),
  value: NullableNumber,
  expected: NullableNumber,
});

export type Reported = typeof Reported.Type;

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

export const HouseDescription = Schema.Struct({
  supply_gain: Schema.Number,
  fast_hours: Schema.Number,
  slow_hours: Schema.Number,
});

export type HouseDescription = typeof HouseDescription.Type;

export const Fit = Schema.Struct({
  status: Schema.String,
  fitted_at: Schema.optional(NullableNumber),
  hours: Schema.optional(Schema.Number),
  confidence: Schema.optional(Schema.String),
  model: Schema.optional(HouseDescription),
  skill: Schema.optional(Schema.Array(Accuracy)),
  prior_skill: Schema.optional(Schema.Array(Accuracy)),
  addon: Schema.optional(
    Schema.Struct({
      hours: Schema.Number,
      gain: Schema.Number,
      used: Schema.Boolean,
    }),
  ),
  compressor: Schema.optional(
    Schema.Struct({
      hours: Schema.Number,
      weight: Schema.Number,
      used: Schema.Boolean,
    }),
  ),
});

export type Fit = typeof Fit.Type;

export const LearningProgress = Schema.Struct({
  history_hours: Schema.Number,
  history_needed: Schema.Number,
  swing: NullableNumber,
  swing_needed: Schema.Number,
  forecasts: Schema.Number,
  forecasts_needed: Schema.Number,
  error: NullableNumber,
  error_needed: Schema.Number,
  next_fit_at: NullableNumber,
});

export type LearningProgress = typeof LearningProgress.Type;

export const Electricity = Schema.Struct({
  supply: Schema.Number,
  outdoor: Schema.Number,
  constant: Schema.Number,
  watts: NullableNumber,
  base: NullableNumber,
  source: Schema.Literals(["assumed", "scaled", "measured"]),
  count: Schema.Number,
  residual: NullableNumber,
  addon_source: Schema.optional(
    Schema.NullOr(Schema.Literals(["entity", "power"])),
  ),
  heater_watts: Schema.optional(Schema.Array(NullableNumber)),
  addon_levels: Schema.optional(Schema.Array(Schema.Number)),
  addon_knee: Schema.optional(NullableNumber),
  addon_rate: Schema.optional(Schema.Number),
  addon_kept: Schema.optional(Schema.Boolean),
});

export type Electricity = typeof Electricity.Type;

export const Learning = Schema.Struct({
  fitted: Schema.Boolean,
  heating: Schema.optional(
    Schema.NullOr(Schema.Literals(["radiators", "floor"])),
  ),
  model: HouseDescription,
  supply_curve: Schema.Struct({
    slope: Schema.Number,
    intercept: Schema.Number,
    source: Schema.Literals(["measured", "setpoint", "settings"]),
  }),
  electricity: Schema.optional(Electricity),
  addon: Schema.optional(Schema.Struct({ gain: Schema.Number })),
  compressor: Schema.optional(
    Schema.Struct({
      weight: Schema.Number,
      share: NullableNumber,
      planned: Schema.Number,
    }),
  ),
  confidence: Schema.Number,
  authority: NullableNumber,
  price_share: Schema.Number,
  probing: Schema.Boolean,
  filter: Schema.Struct({
    emitter: NullableNumber,
    disturbance: Schema.Number,
  }),
  fit: Schema.NullOr(Fit),
  accuracy: Schema.NullOr(Schema.Array(Accuracy)),
  progress: LearningProgress,
});

export type Learning = typeof Learning.Type;

export const IndoorSensor = Schema.Struct({
  entity_id: Schema.String,
  name: NullableString,
  value: NullableNumber,
  // Stayed below the lowest allowed long enough that the plan holds back no
  // heat. Older backends leave it out.
  too_cold: Schema.optional(Schema.Boolean),
});

export type IndoorSensor = typeof IndoorSensor.Type;

export const OutdoorSensor = Schema.Struct({
  entity_id: Schema.String,
  name: NullableString,
  value: NullableNumber,
});

export type OutdoorSensor = typeof OutdoorSensor.Type;

export const MeasuredSavings = Schema.Struct({
  hours: Schema.Number,
  energy: Schema.Number,
  cost: Schema.Number,
  average_price: Schema.Number,
  flat_cost: Schema.Number,
  saved: Schema.Number,
  share: NullableNumber,
});

export type MeasuredSavings = typeof MeasuredSavings.Type;

export const SpendDay = Schema.Struct({
  date: Schema.String,
  start: Schema.Number,
  end: Schema.Number,
  energy: Schema.Number,
  cost: Schema.Number,
  flat_cost: Schema.Number,
  hours: Schema.Number,
  mean: Schema.Number,
  low: Schema.Number,
  high: Schema.Number,
  stuck: Schema.optional(Schema.Number),
  quarters: Schema.NullOr(
    Schema.Array(Schema.Tuple([Schema.Number, Schema.Number, Schema.Number])),
  ),
  stuck_quarters: Schema.optional(
    Schema.NullOr(Schema.Array(Schema.Tuple([Schema.Number, Schema.Number]))),
  ),
});

export type SpendDay = typeof SpendDay.Type;

export const Spend = Schema.Struct({
  today: Schema.String,
  days: Schema.Array(SpendDay),
});

export type Spend = typeof Spend.Type;

export const Problem = Schema.Struct({
  key: Schema.String,
  severity: Schema.String,
  values: Schema.Record(Schema.String, Schema.String),
});

export type Problem = typeof Problem.Type;

export const Snapshot = Schema.Struct({
  panel_version: Schema.optional(NullableString),
  entry_id: Schema.String,
  title: Schema.String,
  // False while paused with the Enabled switch. Older backends leave it out.
  enabled: Schema.optional(Schema.Boolean),
  solved_at: NullableNumber,
  next_plan_at: NullableNumber,
  computation_ms: NullableNumber,
  problems: Schema.optional(Schema.Array(Problem)),
  sensors: Schema.Struct({
    outdoor: Schema.Array(Schema.String),
    indoor: Schema.Array(Schema.String),
    names: Schema.optional(Schema.Record(Schema.String, Schema.String)),
  }),
  outdoor_sensors: Schema.Array(OutdoorSensor),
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
  measured_savings: Schema.optional(Schema.NullOr(MeasuredSavings)),
  energy: Schema.optional(NullableNumber),
  power: Schema.optional(
    Schema.Struct({
      entity_ids: Schema.Array(Schema.String),
      watts: NullableNumber,
      scales: Schema.optional(Schema.Record(Schema.String, Schema.Number)),
    }),
  ),
  addon: Schema.optional(
    Schema.Struct({
      entity_ids: Schema.Array(Schema.String),
      heaters: Schema.Array(
        Schema.Struct({
          entity_id: Schema.String,
          name: NullableString,
          state: NullableString,
        }),
      ),
      stages: NullableNumber,
    }),
  ),
  compressor: Schema.optional(
    Schema.NullOr(
      Schema.Struct({
        entity_id: Schema.String,
        name: NullableString,
        state: NullableString,
        unit: NullableString,
        reading: NullableNumber,
        share: NullableNumber,
      }),
    ),
  ),
  tank: Schema.optional(
    Schema.Struct({
      entity_id: NullableString,
      temperature: NullableNumber,
      heating: Schema.NullOr(Schema.Boolean),
    }),
  ),
  readiness: Schema.Array(ReadinessStep),
  prices: Schema.Array(PricePoint),
  price: Schema.Struct({
    enabled: Schema.Boolean,
    source: Schema.NullOr(PriceSource),
    sources: Schema.Array(PriceSource),
    followed: Schema.NullOr(Schema.Boolean),
  }),
  weather: Schema.Struct({
    entity_id: NullableString,
    updated_at: NullableNumber,
    error: NullableString,
    now: Schema.optional(NullableNumber),
  }),
  output: Schema.Struct({
    entity_id: NullableString,
    value: NullableNumber,
    source: Schema.NullOr(Schema.Literals(["plan", "fallback"])),
    error: NullableString,
  }),
  settings: Settings,
  definitions: Schema.Array(SettingDefinition),
});

export type Snapshot = typeof Snapshot.Type;

export const HistoryRow = Schema.Struct({
  start: Schema.String,
  end: Schema.String,
  indoor: NullableNumber,
  outdoor: NullableNumber,
  told: NullableNumber,
  heat: NullableNumber,
  price: NullableNumber,
  paused: Schema.Boolean,
  supply: Schema.optional(NullableNumber),
  setpoint: Schema.optional(NullableNumber),
  return: Schema.optional(NullableNumber),
  power: Schema.optional(NullableNumber),
  tank: Schema.optional(NullableNumber),
  addon: Schema.optional(NullableNumber),
  compressor: Schema.optional(NullableNumber),
  hot_water: Schema.optional(NullableNumber),
  supply_expected: Schema.optional(NullableNumber),
  power_expected: Schema.optional(NullableNumber),
  predicted: Schema.Record(Schema.String, NullableNumber),
});

export type HistoryRow = typeof HistoryRow.Type;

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

export const TemperatureSensor = Schema.Struct({
  entity_id: Schema.String,
  name: Schema.String,
  state: Schema.String,
  unit: NullableString,
  area: NullableString,
});

export type TemperatureSensor = typeof TemperatureSensor.Type;

export const PowerSensor = TemperatureSensor;

export type PowerSensor = typeof PowerSensor.Type;

export const OnOffEntity = Schema.Struct({
  entity_id: Schema.String,
  name: Schema.String,
  state: Schema.String,
  area: NullableString,
});

export type OnOffEntity = typeof OnOffEntity.Type;

export const CompressorSensor = TemperatureSensor;

export type CompressorSensor = typeof CompressorSensor.Type;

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
  outdoor?: ReadonlyArray<string>;
  indoor?: ReadonlyArray<string>;
  names?: Readonly<Record<string, string>>;
  language?: string;
  hours?: number;
  history_hours?: number;
  start_time?: string;
  entity_ids?: ReadonlyArray<string>;
  minimal_response?: boolean;
  no_attributes?: boolean;
  significant_changes_only?: boolean;
}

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
  entities?: Readonly<Record<string, { device_id?: string | null }>>;
  language?: string;
  locale?: { language?: string; time_format?: string };
  themes?: { darkMode?: boolean };
}

export type View = "forecast" | "cost" | "settings";
