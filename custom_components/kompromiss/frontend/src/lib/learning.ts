import type { Learning } from "./types.js";

export type LearningStepName =
  "history" | "variation" | "fit" | "forecasts" | "error";

export interface LearningStep {
  step: LearningStepName;
  phase: "done" | "current" | "pending";
  share: number | null;
}

const CHECKS_PER_HOUR = 4;

function clamp(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

export function learningSteps(learning: Learning): Array<LearningStep> {
  const progress = learning.progress;
  const swing = progress.swing ?? 0;
  const error = progress.error ?? null;

  const steps: Array<{
    step: LearningStepName;
    done: boolean;
    share: number | null;
  }> = [
    {
      step: "history",
      done: progress.history_hours >= progress.history_needed,
      share: progress.history_hours / progress.history_needed,
    },
    {
      step: "variation",
      done:
        swing >= progress.swing_needed || learning.fit?.confidence === "high",
      share: swing / progress.swing_needed,
    },
    { step: "fit", done: learning.fitted, share: null },
    {
      step: "forecasts",
      done: progress.forecasts >= progress.forecasts_needed,
      share: progress.forecasts / progress.forecasts_needed,
    },
    {
      step: "error",
      done: error !== null && error <= progress.error_needed,
      share: error === null ? 0 : 2 - error / progress.error_needed,
    },
  ];

  let first = true;

  return steps.map(({ step, done, share }) => {
    let phase: LearningStep["phase"] = "done";

    if (!done) {
      phase = first || (share ?? 0) > 0 ? "current" : "pending";
      first = false;
    }

    return { step, phase, share: share === null ? null : clamp(share) };
  });
}

export function checksHoursLeft(learning: Learning) {
  const { forecasts, forecasts_needed: needed } = learning.progress;

  return Math.ceil(Math.max(needed - forecasts, 0) / CHECKS_PER_HOUR);
}

export function historyHoursLeft(learning: Learning) {
  const { history_hours: hours, history_needed: needed } = learning.progress;

  return Math.ceil(Math.max(needed - hours, 0));
}
