import assert from "node:assert/strict";
import test from "node:test";
import { median } from "@kompromiss/lib/chart.js";
import {
  joinSensors,
  outlier,
  nearMinimum,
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

void test("a vote leaves sensors without a reading out of the median", () => {
  const result = vote([
    { entity_id: "sensor.a", name: "A", value: 21 },
    { entity_id: "sensor.b", name: "B", value: null },
    { entity_id: "sensor.c", name: "C", value: 26 },
    { entity_id: "sensor.d", name: "D", value: 20.6 },
  ]);

  assert.equal(result.middle, 21);
  assert.equal(result.readings.length, 4);
});

function rooms(value: number | null) {
  return [
    { entity_id: "a", name: null, value: 23 },
    { entity_id: "b", name: null, value },
  ];
}

void test("the lowest allowed shows once a room comes within a degree", () => {
  assert.equal(nearMinimum(rooms(21.7), 20), false);
  assert.equal(nearMinimum(rooms(21), 20), true);
  assert.equal(nearMinimum(rooms(19.4), 20), true);
  assert.equal(nearMinimum(rooms(null), 20), false);
  assert.equal(nearMinimum(rooms(19.4), null), false);
});

void test("the axis covers every reading and each limit drawn on it", () => {
  const axis = scale(
    [
      { entity_id: "a", name: null, value: 25.5 },
      { entity_id: "b", name: null, value: 21 },
    ],
    21,
    [19.5, 26.2],
  );

  assert.ok(axis.low <= 19.5);
  assert.ok(axis.high >= 26.2);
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

void test("a sensor far from the middle is warmer or colder than the others", () => {
  assert.equal(outlier(1.5, -3.6), "warmer");
  assert.equal(outlier(-6, -3.6), "colder");
  assert.equal(outlier(-3, -3.6), null);
  assert.equal(outlier(null, -3.6), null);
});
