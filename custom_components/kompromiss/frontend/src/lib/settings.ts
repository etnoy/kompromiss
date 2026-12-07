// Draft handling for the settings form. Inputs hold text until saved, so a
// half-typed number never reaches Home Assistant.

import * as Result from "effect/Result";
import type { SettingDefinition, SettingGroup, SettingValue } from "./types.js";

export const GROUPS: readonly SettingGroup[] = [
  "comfort",
  "price",
  "heat_pump",
  "building",
  "optimizer",
];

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
  | "required_for_price"
  | "not_a_sensor";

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

  if (definition.kind === "text" || definition.kind === "sensor") {
    return Result.succeed(text);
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

  if (values.electricity_price_enabled === true) {
    for (const key of [
      "electricity_price_area",
      "electricity_price_currency",
    ]) {
      if (String(values[key] ?? "").trim() === "") {
        errors[key] = "required_for_price";
      }
    }
  }

  return errors;
}

export function inGroup(
  definitions: readonly SettingDefinition[],
  group: SettingGroup,
) {
  return definitions.filter((definition) => definition.group === group);
}
