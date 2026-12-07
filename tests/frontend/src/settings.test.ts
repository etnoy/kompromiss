import assert from "node:assert/strict";
import test from "node:test";
import * as Result from "effect/Result";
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
  assert.deepEqual(parseField(target, "21,5"), Result.succeed(21.5));
  assert.deepEqual(
    parseField(definition({ minimum: -50 }), "−5"),
    Result.succeed(-5),
  );
});

void test("out of range and malformed values are rejected", () => {
  assert.deepEqual(parseField(target, ""), Result.fail("required"));
  assert.deepEqual(parseField(target, "warm"), Result.fail("not_a_number"));
  assert.deepEqual(parseField(target, "40"), Result.fail("too_high"));
  assert.deepEqual(parseField(horizon, "1.5"), Result.fail("whole_number"));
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

void test("the highest allowed temperature cannot be below the target", () => {
  assert.deepEqual(
    crossFieldErrors({
      target_temperature: 21,
      minimum_indoor_temperature: 19.5,
      maximum_indoor_temperature: 20.5,
    }),
    { maximum_indoor_temperature: "maximum_below_target" },
  );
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
