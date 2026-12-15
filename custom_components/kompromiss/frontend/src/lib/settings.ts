import * as Option from "effect/Option";
import * as Result from "effect/Result";
import * as Schema from "effect/Schema";
import { joinSensors, splitSensors } from "./indoor.js";
import type { SettingDefinition, SettingGroup, SettingValue } from "./types.js";

export const GROUPS: ReadonlyArray<SettingGroup> = [
  "sensors",
  "output",
  "comfort",
  "price",
  "weather",
  "heat_pump",
  "building",
  "optimizer",
];

export const OUTDOOR_SENSOR = "outdoor_temperature_sensor";

export const INDOOR_SENSOR = "indoor_temperature_sensor";

export const SENSOR_NAMES = "sensor_names";

export const NAME_LENGTH = 40;

export const OUTPUT_ENTITY = "output_entity";

export const OUTPUT_SWITCH = "output_switch";

export function deviceSwitch(
  entities: Readonly<Record<string, { device_id?: string | null }>> | undefined,
  entityId: string,
) {
  const device = entities?.[entityId]?.device_id;

  if (!entities || !device) {
    return null;
  }

  const switches = Object.entries(entities)
    .filter(
      ([id, entry]) => entry.device_id === device && id.startsWith("switch."),
    )
    .map(([id]) => id);

  return switches.length === 1 ? (switches[0] ?? null) : null;
}

export const SENSOR_DEFINITIONS: ReadonlyArray<SettingDefinition> = (
  [
    [OUTDOOR_SENSOR, "sensors"],
    [INDOOR_SENSOR, "sensors"],
    [SENSOR_NAMES, "names"],
  ] as const
).map(([key, kind]) => ({
  key,
  group: "sensors",
  kind,
  default: "",
  minimum: null,
  maximum: null,
  step: null,
  unit: null,
}));

export type SensorNames = Readonly<Record<string, string>>;

const decodeNameRecord = Schema.decodeUnknownOption(
  Schema.fromJsonString(Schema.Record(Schema.String, Schema.String)),
);

export function cleanNames(names: SensorNames) {
  const clean: Record<string, string> = {};

  const sorted = Object.entries(names).toSorted(([a], [b]) =>
    a.localeCompare(b),
  );

  for (const [entityId, name] of sorted) {
    const shown = name.trim().slice(0, NAME_LENGTH);

    if (shown !== "") {
      clean[entityId] = shown;
    }
  }

  return clean;
}

export function encodeNames(names: SensorNames) {
  return JSON.stringify(cleanNames(names));
}

export function decodeNames(text: string) {
  return cleanNames(Option.getOrElse(decodeNameRecord(text), () => ({})));
}

export function withSensors(
  settings: Readonly<Record<string, SettingValue>>,
  sensors: {
    outdoor: ReadonlyArray<string>;
    indoor: ReadonlyArray<string>;
    names?: SensorNames | undefined;
  },
) {
  return {
    ...settings,
    [OUTDOOR_SENSOR]: joinSensors(sensors.outdoor),
    [INDOOR_SENSOR]: joinSensors(sensors.indoor),
    [SENSOR_NAMES]: encodeNames(sensors.names ?? {}),
  };
}

export function splitChanges(
  changes: Readonly<Record<string, SettingValue>>,
  saved: Readonly<Record<string, SettingValue>>,
) {
  const {
    [OUTDOOR_SENSOR]: outdoor,
    [INDOOR_SENSOR]: indoor,
    [SENSOR_NAMES]: names,
    ...options
  } = changes;

  const sensors =
    outdoor === undefined && indoor === undefined && names === undefined
      ? null
      : {
          outdoor: splitSensors(String(outdoor ?? saved[OUTDOOR_SENSOR] ?? "")),
          indoor: splitSensors(String(indoor ?? saved[INDOOR_SENSOR] ?? "")),
          names: decodeNames(String(names ?? saved[SENSOR_NAMES] ?? "{}")),
        };

  return { sensors, options };
}

export type DraftValue = string | boolean;

export interface Draft {
  [key: string]: DraftValue;
}

export type FieldError =
  | "required"
  | "not_a_number"
  | "whole_number"
  | "too_low"
  | "too_high"
  | "minimum_above_target"
  | "maximum_below_target"
  | "lowest_above_highest"
  | "supply_limit_above_highest"
  | "not_a_sensor"
  | "not_a_power_sensor"
  | "sensor_required"
  | "same_sensor";

export type Parsed = Result.Result<SettingValue, FieldError>;

export function toDraft(
  settings: Readonly<Record<string, SettingValue>>,
  definitions: ReadonlyArray<SettingDefinition>,
): Draft {
  const draft: Draft = {};

  for (const definition of definitions) {
    const value = settings[definition.key] ?? definition.default;
    draft[definition.key] =
      definition.kind === "boolean" ? value === true : String(value);
  }

  return draft;
}

export function parseField(
  definition: SettingDefinition,
  raw: DraftValue,
): Parsed {
  if (definition.kind === "boolean") {
    return Result.succeed(raw === true);
  }

  const text = String(raw).trim();

  if (
    [
      "text",
      "sensor",
      "compressor_sensor",
      "price_source",
      "output",
      "switch",
      "weather",
    ].includes(definition.kind)
  ) {
    return Result.succeed(text);
  }

  if (definition.kind === "names") {
    return Result.succeed(encodeNames(decodeNames(text)));
  }

  if (["sensors", "power_sensors", "addon_heaters"].includes(definition.kind)) {
    return Result.succeed(joinSensors(splitSensors(text)));
  }

  if (text === "") {
    return Result.fail("required");
  }

  const value = Number(text.replace(",", ".").replace("−", "-"));

  if (!Number.isFinite(value)) {
    return Result.fail("not_a_number");
  }

  if (definition.kind === "integer" && !Number.isSafeInteger(value)) {
    return Result.fail("whole_number");
  }

  if (definition.minimum !== null && value < definition.minimum) {
    return Result.fail("too_low");
  }

  return definition.maximum !== null && value > definition.maximum
    ? Result.fail("too_high")
    : Result.succeed(value);
}

export interface DraftReview {
  changes: Record<string, SettingValue>;
  errors: Record<string, FieldError>;
}

export function reviewDraft(
  draft: Draft,
  saved: Readonly<Record<string, SettingValue>>,
  definitions: ReadonlyArray<SettingDefinition>,
): DraftReview {
  const changes: Record<string, SettingValue> = {};
  const errors: Record<string, FieldError> = {};

  for (const definition of definitions) {
    const raw = draft[definition.key];

    if (raw === undefined) {
      continue;
    }

    const parsed = parseField(definition, raw);

    if (Result.isFailure(parsed)) {
      errors[definition.key] = parsed.failure;
      continue;
    }

    if (parsed.success !== (saved[definition.key] ?? definition.default)) {
      changes[definition.key] = parsed.success;
    }
  }

  const resolved = { ...saved, ...changes };

  for (const [key, error] of Object.entries(crossFieldErrors(resolved))) {
    errors[key] ??= error;
  }

  return { changes, errors };
}

export function crossFieldErrors(
  values: Readonly<Record<string, SettingValue>>,
) {
  const errors: Record<string, FieldError> = {};

  if (
    Number(values.minimum_indoor_temperature) >
    Number(values.target_temperature)
  ) {
    errors.minimum_indoor_temperature = "minimum_above_target";
  }

  if (
    Number(values.maximum_indoor_temperature) <
    Number(values.target_temperature)
  ) {
    errors.maximum_indoor_temperature = "maximum_below_target";
  }

  if (
    Number(values.lowest_simulated_temperature) >=
    Number(values.highest_simulated_temperature)
  ) {
    errors.lowest_simulated_temperature = "lowest_above_highest";
  }

  const coldest = coldestForSupply(
    Number(values.heat_curve_slope),
    Number(values.heat_curve_intercept),
    Number(values.maximum_supply_temperature),
  );

  if (
    coldest !== null &&
    coldest >= Number(values.highest_simulated_temperature)
  ) {
    errors.maximum_supply_temperature = "supply_limit_above_highest";
  }

  for (const key of [OUTDOOR_SENSOR, INDOOR_SENSOR]) {
    if (values[key] === "") {
      errors[key] = "sensor_required";
    }
  }

  const outdoor = splitSensors(String(values[OUTDOOR_SENSOR] ?? ""));

  if (
    values[INDOOR_SENSOR] !== undefined &&
    splitSensors(String(values[INDOOR_SENSOR])).some((entityId) =>
      outdoor.includes(entityId),
    )
  ) {
    errors[INDOOR_SENSOR] ??= "same_sensor";
  }

  return errors;
}

export function coldestForSupply(
  slope: number,
  intercept: number,
  maximumSupply: number,
) {
  return [slope, intercept, maximumSupply].every((value) =>
    Number.isFinite(value),
  ) && slope < 0
    ? (maximumSupply - intercept) / slope
    : null;
}

export function inGroup(
  definitions: ReadonlyArray<SettingDefinition>,
  group: SettingGroup,
) {
  return definitions.filter((definition) => definition.group === group);
}
