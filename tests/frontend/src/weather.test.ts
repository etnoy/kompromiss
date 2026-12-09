import assert from "node:assert/strict";
import test from "node:test";
import { hasHourlyForecast } from "@kompromiss/lib/weather.js";

void test("only weather entities with an hourly forecast are offered", () => {
  assert.equal(
    hasHourlyForecast({ attributes: { supported_features: 3 } }),
    true,
  );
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
