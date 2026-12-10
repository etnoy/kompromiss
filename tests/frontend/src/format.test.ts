import assert from "node:assert/strict";
import test from "node:test";
import {
  formatClock,
  formatCountdown,
  formatPower,
} from "@kompromiss/lib/format.js";

void test("a countdown shows minutes and seconds and stops at zero", () => {
  assert.equal(formatCountdown(14 * 60_000 + 59_400), "15:00");
  assert.equal(formatCountdown(61_000), "1:01");
  assert.equal(formatCountdown(-5000), "0:00");
});

void test("the planned time can include seconds", () => {
  const time = Date.UTC(2026, 11, 7, 14, 53, 7);
  const text = formatClock(time, "en-GB", false, true);

  assert.match(text, /^\d{2}:53:07$/);
});

void test("power below a kilowatt is in watts and above it in kilowatts", () => {
  assert.equal(formatPower(850, "en-GB"), "850\u{A0}W");
  assert.equal(formatPower(1240, "en-GB"), "1.2\u{A0}kW");
  assert.equal(formatPower(1240, "sv-SE"), "1,2\u{A0}kW");
  assert.equal(formatPower(null, "en-GB"), "–");
});
