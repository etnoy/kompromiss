import assert from "node:assert/strict";
import test from "node:test";
import * as Result from "effect/Result";
import {
  INDOOR_SENSOR,
  OUTDOOR_SENSOR,
  SENSOR_DEFINITIONS,
  coldestForSupply,
  crossFieldErrors,
  deviceSwitch,
  parseField,
  reviewDraft,
  roomOffset,
  sensorInput,
  shownInGroup,
  splitChanges,
  toDraft,
  withSensors,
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

void test("the warmest supply water sets the coldest temperature to send", () => {
  assert.equal(coldestForSupply(-1, 40, 52), -12);
  assert.equal(coldestForSupply(0, 40, 30), null);
  assert.equal(coldestForSupply(-0.7, NaN, 55), null);
});

void test("the heat curve must stay below the warmest supply somewhere", () => {
  const values = {
    heat_curve_slope: -0.7,
    heat_curve_intercept: 35,
    lowest_simulated_temperature: -30,
    highest_simulated_temperature: 19,
  };

  assert.deepEqual(
    crossFieldErrors({ ...values, maximum_supply_temperature: 55 }),
    {},
  );
  assert.deepEqual(
    crossFieldErrors({
      ...values,
      heat_curve_intercept: 70,
      maximum_supply_temperature: 25,
    }),
    { maximum_supply_temperature: "supply_limit_above_highest" },
  );
});

void test("the outdoor and indoor sensors are required and must differ", () => {
  const saved = withSensors(
    { target_temperature: 21 },
    { outdoor: ["sensor.outdoor"], indoor: ["sensor.hall"] },
  );

  const cleared = {
    ...toDraft(saved, SENSOR_DEFINITIONS),
    [OUTDOOR_SENSOR]: "",
  };

  assert.deepEqual(reviewDraft(cleared, saved, SENSOR_DEFINITIONS).errors, {
    [OUTDOOR_SENSOR]: "sensor_required",
  });

  const same = {
    ...toDraft(saved, SENSOR_DEFINITIONS),
    [INDOOR_SENSOR]: "sensor.hall,sensor.outdoor",
  };

  assert.deepEqual(reviewDraft(same, saved, SENSOR_DEFINITIONS).errors, {
    [INDOOR_SENSOR]: "same_sensor",
  });
});

void test("several outdoor sensors are kept apart from the indoor ones", () => {
  const saved = withSensors(
    { target_temperature: 21 },
    { outdoor: ["sensor.north", "sensor.garage"], indoor: ["sensor.hall"] },
  );

  assert.equal(saved[OUTDOOR_SENSOR], "sensor.north,sensor.garage");

  const shared = {
    ...toDraft(saved, SENSOR_DEFINITIONS),
    [INDOOR_SENSOR]: "sensor.hall,sensor.garage",
  };

  assert.deepEqual(reviewDraft(shared, saved, SENSOR_DEFINITIONS).errors, {
    [INDOOR_SENSOR]: "same_sensor",
  });

  assert.deepEqual(
    splitChanges({ [OUTDOOR_SENSOR]: "sensor.north,sensor.balcony" }, saved)
      .sensors,
    { outdoor: ["sensor.north", "sensor.balcony"], indoor: ["sensor.hall"] },
  );
});

void test("changing one sensor saves both, apart from the options", () => {
  const saved = withSensors(
    { target_temperature: 21 },
    { outdoor: ["sensor.outdoor"], indoor: ["sensor.hall"] },
  );

  assert.deepEqual(
    splitChanges(
      {
        [INDOOR_SENSOR]: "sensor.hall,sensor.bedroom",
        target_temperature: 21.5,
      },
      saved,
    ),
    {
      sensors: {
        outdoor: ["sensor.outdoor"],
        indoor: ["sensor.hall", "sensor.bedroom"],
      },
      options: { target_temperature: 21.5 },
    },
  );

  assert.deepEqual(splitChanges({ target_temperature: 21.5 }, saved), {
    sensors: null,
    options: { target_temperature: 21.5 },
  });
});

void test("power sensors are a tidy comma separated list", () => {
  const power = definition({
    key: "power_sensors",
    group: "heat_pump",
    kind: "power_sensors",
    default: "",
    minimum: null,
    maximum: null,
    step: null,
    unit: null,
  });

  assert.deepEqual(
    parseField(power, " sensor.phase_a, sensor.phase_b,sensor.phase_a "),
    Result.succeed("sensor.phase_a,sensor.phase_b"),
  );
  assert.deepEqual(parseField(power, ""), Result.succeed(""));
});

void test("the compressor sensor is one entity, kept as typed", () => {
  const compressor = definition({
    key: "compressor_sensor",
    group: "heat_pump",
    kind: "compressor_sensor",
    default: "",
    minimum: null,
    maximum: null,
    step: null,
    unit: null,
  });

  assert.deepEqual(
    parseField(compressor, " binary_sensor.compressor "),
    Result.succeed("binary_sensor.compressor"),
  );
  assert.deepEqual(parseField(compressor, ""), Result.succeed(""));
});

void test("the active switch is the one switch on the output's device", () => {
  const entities = {
    "number.relay_board_temperature": { device_id: "board" },
    "number.relay_board_resistance": { device_id: "board" },
    "switch.relay_board_relay": { device_id: "board" },
    "switch.kitchen_lamp": { device_id: "lamp" },
  };

  assert.equal(
    deviceSwitch(entities, "number.relay_board_temperature"),
    "switch.relay_board_relay",
  );
  assert.equal(deviceSwitch(entities, "number.unknown"), null);
  assert.equal(deviceSwitch(undefined, "number.relay_board_temperature"), null);
  assert.equal(
    deviceSwitch(
      { ...entities, "switch.relay_board_second": { device_id: "board" } },
      "number.relay_board_temperature",
    ),
    null,
  );
});

void test("the room settings show only for the room sensor input", () => {
  const input = definition({
    key: "output_input",
    group: "output",
    kind: "sensor_input",
    default: "outdoor",
    minimum: null,
    maximum: null,
    step: null,
    unit: null,
  });

  const zero = definition({ key: "room_zero_point", group: "output" });
  const ratio = definition({ key: "room_input_ratio", group: "output" });
  const all = [input, zero, ratio, target];

  assert.deepEqual(shownInGroup(all, "output", "outdoor"), [input]);
  assert.deepEqual(shownInGroup(all, "output", "room"), [input, zero, ratio]);
  assert.deepEqual(parseField(input, "room"), Result.succeed("room"));
});

void test("the input defaults to the outdoor sensor", () => {
  assert.equal(sensorInput("room"), "room");
  assert.equal(sensorInput("outdoor"), "outdoor");
  assert.equal(sensorInput(undefined), "outdoor");
  assert.equal(sensorInput(3), "outdoor");
});

void test("an outdoor change becomes a smaller room change", () => {
  assert.equal(roomOffset(6, 3), 2);
  assert.equal(roomOffset(6, 0), null);
  assert.equal(roomOffset(NaN, 3), null);
});
