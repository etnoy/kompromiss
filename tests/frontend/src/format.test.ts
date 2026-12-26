import assert from "node:assert/strict";
import test from "node:test";
import {
  formatClock,
  formatCountdown,
  formatHeat,
  formatNumber,
  formatPower,
  formatSigned,
  formatTemperature,
  hour12Preference,
} from "@kompromiss/lib/format.js";

void test("a countdown shows minutes and seconds and stops at zero", () => {
  assert.equal(formatCountdown(14 * 60_000 + 59_400), "15:00");
  assert.equal(formatCountdown(61_000), "1:01");
  assert.equal(formatCountdown(-5000), "0:00");
});

void test("the planned time can include seconds", () => {
  const time = new Date(2026, 11, 7, 14, 53, 7);

  assert.equal(formatClock(time, "en-GB", false, true), "14:53:07");
});

void test("the clock follows the 12 or 24 hour preference", () => {
  const time = new Date(2026, 11, 7, 14, 53);

  assert.equal(formatClock(time, "en-US", false), "14:53");
  assert.match(formatClock(time, "en-GB", true), /^0?2:53\sPM$/i);

  assert.equal(hour12Preference("12"), true);
  assert.equal(hour12Preference("24"), false);
  assert.equal(hour12Preference("language"), undefined);
  assert.equal(hour12Preference(undefined), undefined);
});

void test("temperature and heat carry their units", () => {
  assert.equal(formatTemperature(21, "en-GB"), "21.0\u{A0}°C");
  assert.equal(formatTemperature(null, "en-GB"), "–\u{A0}°C");
  assert.equal(formatHeat(80, "en-GB"), "80\u{A0}%");
  assert.equal(formatHeat(null, "en-GB"), "–");
});

void test("power below a kilowatt is in watts and above it in kilowatts", () => {
  assert.equal(formatPower(850, "en-GB"), "850\u{A0}W");
  assert.equal(formatPower(1240, "en-GB"), "1.2\u{A0}kW");
  assert.equal(formatPower(1240, "sv-SE"), "1,2\u{A0}kW");
  assert.equal(formatPower(-1240, "en-GB"), "−1.2\u{A0}kW");
  assert.equal(formatPower(null, "en-GB"), "–");
  assert.equal(formatPower(NaN, "en-GB"), "–");
});

void test("the sign is kept in every number system, and zero has none", () => {
  assert.equal(formatNumber(-5, "en-GB"), "−5.0");
  assert.equal(formatNumber(-5, "fa"), "−۵٫۰");
  assert.equal(formatSigned(5, "en-GB"), "+5.0");
  assert.equal(formatSigned(5, "bn"), "+৫.০");
  assert.equal(formatSigned(-5, "bn"), "−৫.০");

  for (const small of [0, -0, 0.04, -0.04]) {
    assert.equal(formatNumber(small, "en-GB"), "0.0");
    assert.equal(formatSigned(small, "en-GB"), "0.0");
    assert.equal(formatSigned(small, "fa"), "۰٫۰");
  }

  for (const missing of [null, undefined, NaN, Infinity]) {
    assert.equal(formatSigned(missing, "en-GB"), "–");
  }

  for (const digits of [0, 1, 2]) {
    const half = 0.5 * 10 ** -digits;

    assert.match(formatSigned(half, "en-GB", digits), /^\+.*1$/);
    assert.match(formatNumber(-half, "en-GB", digits), /^−.*1$/);
  }
});
