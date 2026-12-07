import assert from "node:assert/strict";
import test from "node:test";
import { pickedEntity } from "@kompromiss/lib/ha-components.js";

// What the entity picker puts in detail, including the wrong types a
// malformed event could carry.
interface PickerDetail {
  value?: string | number;
}

// Home Assistant's fireEvent: a plain Event with detail assigned afterwards.
function haEvent(detail: PickerDetail) {
  const event = new Event("value-changed");

  Object.assign(event, { detail });

  return event;
}

void test("reads the chosen entity from Home Assistant's plain events", () => {
  assert.equal(pickedEntity(haEvent({ value: "number.ohm" })), "number.ohm");
});

void test("reads the chosen entity from custom events too", () => {
  const event = new CustomEvent("value-changed", {
    detail: { value: "sensor.outdoor" },
  });

  assert.equal(pickedEntity(event), "sensor.outdoor");
});

void test("a cleared or malformed choice is empty", () => {
  assert.equal(pickedEntity(haEvent({})), "");
  assert.equal(pickedEntity(haEvent({ value: 3 })), "");
  assert.equal(pickedEntity(new Event("value-changed")), "");
});
