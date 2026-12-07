import assert from "node:assert/strict";
import test from "node:test";
import {
  joinSensors,
  median,
  outlier,
  scale,
  splitSensors,
  vote,
} from "@kompromiss/lib/indoor.js";

void test("the median ignores how far one room strays", () => {
  assert.equal(median([21, 20.4, 25.5]), 21);
  assert.equal(median([21, 20.4, 35]), 21);
  assert.equal(median([20, 21]), 20.5);
  assert.equal(median([]), null);
});

void test("readings far from the median are outliers", () => {
  assert.equal(outlier(25.5, 21), "warmer");
  assert.equal(outlier(18, 21), "colder");
  assert.equal(outlier(22, 21), null);
  assert.equal(outlier(null, 21), null);
});

void test("a vote leaves sensors without a reading out of the median", () => {
  const result = vote([
    { entity_id: "sensor.a", name: "A", value: 21 },
    { entity_id: "sensor.b", name: "B", value: null },
    { entity_id: "sensor.c", name: "C", value: 26 },
    { entity_id: "sensor.d", name: "D", value: 20.6 },
  ]);

  assert.equal(result.middle, 21);
  assert.deepEqual(
    result.readings.map((reading) => reading.outlier),
    [null, null, "warmer", null],
  );
});

void test("the axis covers every reading and the band around the median", () => {
  const axis = scale(
    [
      { entity_id: "a", name: null, value: 25.5, outlier: "warmer" },
      { entity_id: "b", name: null, value: 21, outlier: null },
    ],
    21,
  );

  assert.ok(axis.low <= 21 - 1.5);
  assert.ok(axis.high >= 25.5);
  assert.equal(axis.at(axis.low), 0);
  assert.equal(axis.at(axis.high), 100);
});

void test("the settings form carries the sensors as one string", () => {
  assert.equal(
    joinSensors(["sensor.a", "", "sensor.b", "sensor.a"]),
    "sensor.a,sensor.b",
  );
  assert.deepEqual(splitSensors(" sensor.a, sensor.b ,,"), [
    "sensor.a",
    "sensor.b",
  ]);
  assert.deepEqual(splitSensors(""), []);
});
