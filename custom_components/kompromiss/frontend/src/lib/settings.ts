// Draft handling for the settings form. Inputs hold text until saved, so a
// half-typed number never reaches Home Assistant.

import * as Result from "effect/Result";
import { joinSensors, splitSensors } from "./indoor.js";
import type { SettingDefinition, SettingGroup, SettingValue } from "./types.js";

export const GROUPS: readonly SettingGroup[] = [
  "sensors",
  "output",
  "comfort",
  "price",
  "weather",
  "heat_pump",
  "building",
  "optimizer",
];

// The outdoor and indoor sensors belong to the integration's setup rather
// than its options and are saved with their own command. The form shows them
// as two more fields so they share the save bar with everything else. The
// indoor field holds one or more sensors, joined with commas.
export const OUTDOOR_SENSOR = "outdoor_temperature_sensor";

export const INDOOR_SENSOR = "indoor_temperature_sensor";

export const SENSOR_DEFINITIONS: readonly SettingDefinition[] = (
  [
    [OUTDOOR_SENSOR, "sensor"],
    [INDOOR_SENSOR, "sensors"],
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

export function withSensors(
  settings: Readonly<Record<string, SettingValue>>,
  sensors: { outdoor: string | null; indoor: readonly string[] },
) {
  return {
    ...settings,
    [OUTDOOR_SENSOR]: sensors.outdoor ?? "",
    [INDOOR_SENSOR]: joinSensors(sensors.indoor),
  };
}

// Separate the sensor fields from the options. Sensors is null when neither
// changed, otherwise both, since they are saved together.
export function splitChanges(
  changes: Readonly<Record<string, SettingValue>>,
  saved: Readonly<Record<string, SettingValue>>,
) {
  const {
    [OUTDOOR_SENSOR]: outdoor,
    [INDOOR_SENSOR]: indoor,
    ...options
  } = changes;

  const sensors =
    outdoor === undefined && indoor === undefined
      ? null
      : {
          outdoor: String(outdoor ?? saved[OUTDOOR_SENSOR] ?? ""),
          indoor: splitSensors(String(indoor ?? saved[INDOOR_SENSOR] ?? "")),
        };

  return { sensors, options };
}

export type DraftValue = string | boolean;

// Text or checkbox state for each setting key, as the form holds it.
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
  | "sensor_required"
  | "same_sensor";

export type Parsed = Result.Result<SettingValue, FieldError>;

export function toDraft(
  settings: Readonly<Record<string, SettingValue>>,
  definitions: readonly SettingDefinition[],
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
    ["text", "sensor", "price_source", "output", "weather"].includes(
      definition.kind,
    )
  ) {
    return Result.succeed(text);
  }

  if (definition.kind === "sensors") {
    return Result.succeed(joinSensors(splitSensors(text)));
  }

  if (text === "") {
    return Result.fail("required");
  }

  // Accept a decimal comma, which most of the Nordic locales type.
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

// Compare the draft with saved settings. Only fields that differ are sent.
export function reviewDraft(
  draft: Draft,
  saved: Readonly<Record<string, SettingValue>>,
  definitions: readonly SettingDefinition[],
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

// The same combination rules as validate_settings in settings.py, so the form
// flags them before saving.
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

  // Planning needs an outdoor sensor and at least one indoor sensor, and the
  // outdoor one cannot also count as indoors.
  for (const key of [OUTDOOR_SENSOR, INDOOR_SENSOR]) {
    if (values[key] === "") {
      errors[key] = "sensor_required";
    }
  }

  const outdoor = String(values[OUTDOOR_SENSOR] ?? "");

  if (
    values[INDOOR_SENSOR] !== undefined &&
    outdoor !== "" &&
    splitSensors(String(values[INDOOR_SENSOR])).includes(outdoor)
  ) {
    errors[INDOOR_SENSOR] ??= "same_sensor";
  }

  return errors;
}

// The coldest outdoor temperature whose heat curve stays within the warmest
// supply water, as coldest_for_supply in supply.py. Null when the curve does
// not get warmer with colder weather, or a value is missing.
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
  definitions: readonly SettingDefinition[],
  group: SettingGroup,
) {
  return definitions.filter((definition) => definition.group === group);
}
