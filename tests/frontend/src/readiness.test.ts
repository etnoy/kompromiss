import assert from "node:assert/strict";
import test from "node:test";
import { checklist, explain, priceHours } from "@kompromiss/lib/readiness.js";
import type { ReadinessStep } from "@kompromiss/lib/types.js";

function step(
  name: ReadinessStep["step"],
  status: ReadinessStep["status"],
  details: Partial<ReadinessStep> = {},
): ReadinessStep {
  return {
    step: name,
    status,
    entity_id: null,
    name: null,
    state: null,
    error: null,
    ...details,
  };
}

void test("only the first unfinished step is worked on", () => {
  const phases = checklist([
    step("outdoor_sensor", "done"),
    step("indoor_sensor", "waiting"),
    step("prices", "failed"),
    step("plan", "waiting"),
  ]).map((item) => item.phase);

  assert.deepEqual(phases, ["done", "current", "pending", "pending"]);
});

void test("a failed step is shown as failed when it is the one blocking", () => {
  const phases = checklist([
    step("outdoor_sensor", "done"),
    step("indoor_sensor", "done"),
    step("prices", "failed"),
    step("plan", "waiting"),
  ]).map((item) => item.phase);

  assert.deepEqual(phases, ["done", "done", "failed", "pending"]);
});

void test("a waiting sensor explains what it reports", () => {
  const sensor = { entity_id: "sensor.indoor", name: "Living room" };

  assert.deepEqual(
    explain(step("indoor_sensor", "waiting", { ...sensor, state: null }), ""),
    [{ key: "sensor_loading" }],
  );

  assert.deepEqual(
    explain(
      step("indoor_sensor", "waiting", { ...sensor, state: "unavailable" }),
      "",
    ),
    [{ key: "sensor_unavailable" }],
  );

  assert.deepEqual(
    explain(
      step("indoor_sensor", "waiting", { ...sensor, state: "unknown" }),
      "",
    ),
    [{ key: "sensor_unknown" }],
  );

  assert.deepEqual(
    explain(step("indoor_sensor", "waiting", { ...sensor, state: "warm" }), ""),
    [{ key: "sensor_not_numeric", values: { state: "warm" } }],
  );

  assert.deepEqual(
    explain(step("indoor_sensor", "failed", { ...sensor, name: null }), ""),
    [{ key: "sensor_missing" }],
  );

  assert.deepEqual(explain(step("outdoor_sensor", "failed"), ""), [
    { key: "sensor_missing" },
  ]);
});

void test("a plan that failed says why, and one on its way does not", () => {
  assert.deepEqual(
    explain(step("plan", "failed", { error: "No solution" }), ""),
    [
      { key: "plan_failed", values: { error: "No solution" } },
      { key: "plan_failed_hint" },
    ],
  );
  assert.deepEqual(explain(step("plan", "waiting"), ""), [
    { key: "plan_waiting" },
  ]);
});

void test("missing prices say whether the source failed or sent nothing", () => {
  assert.deepEqual(
    explain(step("prices", "failed", { error: "Timeout" }), "SE3")[0],
    { key: "prices_failed", values: { error: "Timeout" } },
  );

  assert.deepEqual(explain(step("prices", "failed"), "Tibber"), [
    { key: "prices_empty", values: { source: "Tibber" } },
    { key: "retry_on_change" },
  ]);

  assert.deepEqual(explain(step("prices", "waiting"), "Tibber"), [
    { key: "prices_waiting" },
  ]);
});

void test("price hours run from the first start to the last end", () => {
  assert.equal(priceHours([]), 0);

  assert.equal(
    priceHours([
      { start: "2026-12-07T10:00:00Z", end: "2026-12-07T10:15:00Z", price: 1 },
      { start: "2026-12-08T09:45:00Z", end: "2026-12-08T10:00:00Z", price: 1 },
    ]),
    24,
  );
});
