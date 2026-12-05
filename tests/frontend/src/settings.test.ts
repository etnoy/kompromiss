import assert from "node:assert/strict";
import test from "node:test";
import {
  crossFieldErrors,
  parseField,
  reviewDraft,
  toDraft,
} from "@kompromiss/lib/settings.js";
import type { SettingDefinition } from "@kompromiss/lib/types.js";

function definition(overrides: Partial<SettingDefinition>): SettingDefinition {
  return {
    key: "target_temperature",
    group: "comfort",
    kind: "number",
    default: 21,
    minimum: 5,
    maximum: 30,
    step: 0.1,
    unit: "°C",
    ...overrides,
  };
}

const target = definition({});

const minimum = definition({
  key: "minimum_indoor_temperature",
  default: 19.5,
});

const horizon = definition({
  key: "prediction_horizon",
  group: "optimizer",
  kind: "integer",
  default: 64,
  minimum: 1,
  maximum: 1000,
});

void test("numbers accept a decimal comma and a typographic minus", () => {
  assert.deepEqual(parseField(target, "21,5"), { ok: true, value: 21.5 });
  assert.deepEqual(parseField(definition({ minimum: -50 }), "−5"), {
    ok: true,
    value: -5,
  });
});

void test("out of range and malformed values are rejected", () => {
  assert.deepEqual(parseField(target, ""), { ok: false, error: "required" });
  assert.deepEqual(parseField(target, "warm"), {
    ok: false,
    error: "not_a_number",
  });
  assert.deepEqual(parseField(target, "40"), { ok: false, error: "too_high" });
  assert.deepEqual(parseField(horizon, "1.5"), {
    ok: false,
    error: "whole_number",
  });
});

void test("only changed fields are sent", () => {
  const saved = { target_temperature: 21, minimum_indoor_temperature: 19.5 };

  const draft = {
    ...toDraft(saved, [target, minimum]),
    target_temperature: "21.5",
  };

  assert.deepEqual(reviewDraft(draft, saved, [target, minimum]), {
    changes: { target_temperature: 21.5 },
    errors: {},
  });
});

void test("the lowest allowed temperature cannot exceed the target", () => {
  const saved = { target_temperature: 21, minimum_indoor_temperature: 19.5 };

  const draft = {
    ...toDraft(saved, [target, minimum]),
    minimum_indoor_temperature: "22",
  };

  assert.deepEqual(reviewDraft(draft, saved, [target, minimum]).errors, {
    minimum_indoor_temperature: "minimum_above_target",
  });
});

void test("price planning needs an area and a currency", () => {
  assert.deepEqual(
    crossFieldErrors({
      electricity_price_enabled: true,
      electricity_price_area: "SE3",
      electricity_price_currency: " ",
    }),
    { electricity_price_currency: "required_for_price" },
  );
});
