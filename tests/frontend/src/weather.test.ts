import assert from "node:assert/strict";
import test from "node:test";
import { forecastTrend, hasHourlyForecast } from "@kompromiss/lib/weather.js";

void test("only weather entities with an hourly forecast are offered", () => {
  // Daily and hourly, as Met.no offers.
  assert.equal(
    hasHourlyForecast({ attributes: { supported_features: 3 } }),
    true,
  );
  // Daily only.
  assert.equal(
    hasHourlyForecast({ attributes: { supported_features: 1 } }),
    false,
  );
  assert.equal(hasHourlyForecast({ attributes: {} }), false);
  assert.equal(
    hasHourlyForecast({ attributes: { supported_features: 2.5 } }),
    false,
  );
});

const steps = (...outdoor: (number | null)[]) =>
  outdoor.map((value, hour) => ({
    start: `2026-01-10T${String(hour).padStart(2, "0")}:00:00Z`,
    outdoor: value,
  }));

void test("a plan without a forecast has no trend", () => {
  assert.equal(forecastTrend(steps(null, null)), null);
  assert.equal(
    forecastTrend([{ start: "2026-01-10T00:00:00Z", outdoor: undefined }]),
    null,
  );
});

void test("the trend names the coldest or warmest step", () => {
  assert.deepEqual(forecastTrend(steps(-2, -6, -11, -8)), {
    kind: "falling",
    value: -11,
    start: "2026-01-10T02:00:00Z",
  });
  assert.deepEqual(forecastTrend(steps(3, 5, 9, 9)), {
    kind: "rising",
    value: 9,
    start: "2026-01-10T02:00:00Z",
  });
});

void test("small changes are steady, and the larger swing wins", () => {
  assert.deepEqual(forecastTrend(steps(null, -2, -3, -1)), {
    kind: "steady",
    value: -2,
    start: "2026-01-10T01:00:00Z",
  });
  assert.equal(forecastTrend(steps(0, 3, -6))?.kind, "falling");
  assert.equal(forecastTrend(steps(0, -3, 6))?.kind, "rising");
});
