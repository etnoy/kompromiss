// Generated from custom_components/kompromiss/frontend/src/lib/types.ts by pnpm run build. Do not edit.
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
export const SettingGroup = Schema.Literals([
  "comfort",
  "price",
  "heat_pump",
  "building",
  "optimizer",
]);
export const SettingValue = Schema.Union([
  Schema.Number,
  Schema.Boolean,
  Schema.String,
]);
export const Settings = Schema.Record(Schema.String, SettingValue);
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
export const PricePoint = Schema.Struct({
  start: Schema.String,
  end: NullableString,
  price: Schema.Number,
});
export const ReadinessStatus = Schema.Literals(["done", "waiting", "failed"]);
// One thing the first plan needs, in the order the integration checks them.
export const ReadinessStep = Schema.Struct({
  step: Schema.Literals(["outdoor_sensor", "indoor_sensor", "prices", "plan"]),
  status: ReadinessStatus,
  entity_id: NullableString,
  name: NullableString,
  state: NullableString,
  error: NullableString,
});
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
export const EntrySummary = Schema.Struct({
  entry_id: Schema.String,
  title: Schema.String,
});
export const SaveResult = Schema.Union([
  Schema.Struct({ saved: Schema.Literal(true), settings: Settings }),
  Schema.Struct({
    saved: Schema.Literal(false),
    field: NullableString,
    error: Schema.String,
  }),
]);
// A sensor that reports a temperature, offered when choosing sensors.
export const TemperatureSensor = Schema.Struct({
  entity_id: Schema.String,
  name: Schema.String,
  state: Schema.String,
  unit: NullableString,
  area: NullableString,
});
export const SaveSensorsResult = Schema.Union([
  Schema.Struct({ saved: Schema.Literal(true) }),
  Schema.Struct({
    saved: Schema.Literal(false),
    field: Schema.Literals(["outdoor", "indoor"]),
    error: Schema.String,
  }),
]);
