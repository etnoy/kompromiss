// Shapes exchanged with the kompromiss/* websocket commands in websocket_api.py.
// Replies are decoded with these schemas, so a payload the panel does not
// understand fails with a readable error instead of breaking a component.

import * as Schema from "effect/Schema";

export const SettingKind = Schema.Literals([
  "number",
  "integer",
  "boolean",
  "text",
]);

export type SettingKind = typeof SettingKind.Type;

export const SettingGroup = Schema.Literals([
  "comfort",
  "price",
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
  power: NullableNumber,
  simulated_outdoor: NullableNumber,
  offset: NullableNumber,
  // Forecast outdoor temperature. Absent unless a weather forecast is set up.
  outdoor: Schema.optional(NullableNumber),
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

export const Snapshot = Schema.Struct({
  entry_id: Schema.String,
  title: Schema.String,
  solved_at: NullableNumber,
  computation_ms: NullableNumber,
  // Null until the sensors are chosen in the panel.
  sensors: Schema.Struct({ outdoor: NullableString, indoor: NullableString }),
  now: Schema.Struct({
    indoor: NullableNumber,
    outdoor: NullableNumber,
    simulated_outdoor: NullableNumber,
    offset: NullableNumber,
    power: NullableNumber,
  }),
  plan: Schema.Array(PlanStep),
  readiness: Schema.Array(ReadinessStep),
  prices: Schema.Array(PricePoint),
  price: Schema.Struct({ enabled: Schema.Boolean, currency: NullableString }),
  settings: Settings,
  definitions: Schema.Array(SettingDefinition),
});

export type Snapshot = typeof Snapshot.Type;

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
  indoor?: string;
}

// The parts of Home Assistant's websocket connection the panel uses. Replies
// arrive as parsed JSON and are decoded with the schemas above.
export interface Connection {
  sendMessagePromise(message: OutgoingMessage): Promise<Schema.Json>;
  subscribeMessage(
    callback: (message: Schema.Json) => void,
    message: OutgoingMessage,
  ): Promise<() => Promise<void>>;
}

export interface HomeAssistant {
  connection: Connection;
  language?: string;
  locale?: { language?: string; time_format?: string };
  themes?: { darkMode?: boolean };
}

export type View = "forecast" | "settings";
