import assert from "node:assert/strict";
import test from "node:test";
import {
  checksHoursLeft,
  historyHoursLeft,
  learningSteps,
} from "@kompromiss/lib/learning.js";
import type { Learning, LearningProgress } from "@kompromiss/lib/types.js";

function learning(
  progress: Partial<LearningProgress> = {},
  details: Partial<Learning> = {},
): Learning {
  return {
    fitted: false,
    model: {
      supply_gain: 0.4,
      fast_hours: 1,
      slow_hours: 30,
    },
    supply_curve: { slope: -0.5, intercept: 35, source: "settings" },
    trust: 0,
    authority: 6,
    price_share: 0,
    probing: false,
    filter: { emitter: null, disturbance: 0 },
    fit: null,
    accuracy: null,
    progress: {
      history_hours: 0,
      history_needed: 24,
      swing: 0,
      swing_needed: 1.5,
      forecasts: 0,
      forecasts_needed: 96,
      error: null,
      error_needed: 0.375,
      next_fit_at: null,
      ...progress,
    },
    ...details,
  };
}

void test("a fresh house waits for history first", () => {
  const steps = learningSteps(learning({ history_hours: 6 }));

  assert.deepEqual(
    steps.map((item) => [item.step, item.phase, item.share]),
    [
      ["history", "current", 0.25],
      ["variation", "pending", 0],
      ["fit", "pending", null],
      ["forecasts", "pending", 0],
      ["error", "pending", 0],
    ],
  );
});

void test("forecasts are checked while the fit still waits", () => {
  const steps = learningSteps(
    learning({ history_hours: 30, swing: 2, forecasts: 48, error: 0.5 }),
  );

  assert.deepEqual(
    steps.map((item) => item.phase),
    ["done", "done", "current", "current", "current"],
  );
  assert.equal(steps[3]?.share, 0.5);
  // A third of the way from twice error_needed down to it.
  assert.ok(Math.abs((steps[4]?.share ?? 0) - 2 / 3) < 1e-9);
});

void test("a confident fit has seen enough variation", () => {
  const steps = learningSteps(
    learning(
      { history_hours: 200, swing: 0.4 },
      { fitted: true, fit: { status: "ok", confidence: "high" } },
    ),
  );

  assert.equal(steps[1]?.phase, "done");
  assert.equal(steps[2]?.phase, "done");
});

void test("twice the error needed fills nothing, and shares stop at full", () => {
  const steps = learningSteps(
    learning({ history_hours: 100, forecasts: 500, error: 0.9 }),
  );

  assert.equal(steps[0]?.share, 1);
  assert.equal(steps[3]?.phase, "done");
  assert.equal(steps[4]?.share, 0);
});

void test("forecasts within the error needed are close enough", () => {
  const steps = learningSteps(learning({ forecasts: 500, error: 0.2 }));

  assert.equal(steps[4]?.phase, "done");
  assert.equal(steps[4]?.share, 1);
});

void test("hours left round up", () => {
  assert.equal(historyHoursLeft(learning({ history_hours: 21.5 })), 3);
  assert.equal(historyHoursLeft(learning({ history_hours: 40 })), 0);
  assert.equal(checksHoursLeft(learning({ forecasts: 90 })), 2);
});
