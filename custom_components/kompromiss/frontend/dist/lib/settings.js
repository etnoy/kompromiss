// Generated from custom_components/kompromiss/frontend/src/lib/settings.ts by pnpm run build. Do not edit.
// Draft handling for the settings form. Inputs hold text until saved, so a
// half-typed number never reaches Home Assistant.
import * as Result from "effect/Result";
export const GROUPS = [
  "comfort",
  "price",
  "heat_pump",
  "building",
  "optimizer",
];
export function toDraft(settings, definitions) {
  const draft = {};
  for (const definition of definitions) {
    const value = settings[definition.key] ?? definition.default;
    draft[definition.key] =
      definition.kind === "boolean" ? value === true : String(value);
  }
  return draft;
}
export function parseField(definition, raw) {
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
// Compare the draft with saved settings. Only fields that differ are sent.
export function reviewDraft(draft, saved, definitions) {
  const changes = {};
  const errors = {};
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
export function crossFieldErrors(values) {
  const errors = {};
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
export function inGroup(definitions, group) {
  return definitions.filter((definition) => definition.group === group);
}
