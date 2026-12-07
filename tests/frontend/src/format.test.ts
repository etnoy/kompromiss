import assert from "node:assert/strict";
import test from "node:test";
import { formatClock, formatCountdown } from "@kompromiss/lib/format.js";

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
