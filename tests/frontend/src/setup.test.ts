import assert from "node:assert/strict";
import test from "node:test";
import { candidates, reading, soundsOutdoor } from "@kompromiss/lib/setup.js";
import type { TemperatureSensor } from "@kompromiss/lib/types.js";

function sensor(
  entityId: string,
  name: string,
  area: string | null = null,
  state = "20.5",
): TemperatureSensor {
  return { entity_id: entityId, name, state, unit: "°C", area };
}

const living = sensor("sensor.living_room", "Living room", "Living room");
const balcony = sensor("sensor.temp_2", "Temperature", "Balkong");
const outside = sensor("sensor.utetemperatur", "Utetemperatur");
const computer = sensor("sensor.computer_cpu", "Computer CPU");
const sensors = [living, balcony, outside, computer];

void test("outdoor words match the start of a word", () => {
  assert.equal(soundsOutdoor(outside), true);
  assert.equal(soundsOutdoor(balcony), true);
  assert.equal(soundsOutdoor(computer), false);
});

void test("likely sensors come first for each question", () => {
  assert.deepEqual(
    candidates(sensors, "outdoor", "", null).map((item) => item.entity_id),
    [balcony, outside, living, computer].map((item) => item.entity_id),
  );

  assert.deepEqual(
    candidates(sensors, "indoor", "", null).map((item) => item.entity_id),
    [living, computer, balcony, outside].map((item) => item.entity_id),
  );
});

void test("the other question's choice is left out and search narrows", () => {
  assert.deepEqual(
    candidates(sensors, "indoor", "", outside.entity_id).map(
      (item) => item.entity_id,
    ),
    [living, computer, balcony].map((item) => item.entity_id),
  );

  assert.deepEqual(candidates(sensors, "indoor", "living ROOM", null), [
    living,
  ]);
});

void test("only numeric states count as readings", () => {
  assert.equal(reading(sensor("sensor.a", "A", null, "-3.5")), -3.5);
  assert.equal(reading(sensor("sensor.a", "A", null, "unavailable")), null);
  assert.equal(reading(sensor("sensor.a", "A", null, "")), null);
});
