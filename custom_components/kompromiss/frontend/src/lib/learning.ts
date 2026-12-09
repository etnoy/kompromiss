import type { Learning } from "./types.js";

export type LearningStepName =
  "history" | "variation" | "fit" | "forecasts" | "error";

export interface LearningStep {
  step: LearningStepName;
  // Current while it moves, or while it is the first unfinished step;
  // pending while it waits for an earlier one.
  phase: "done" | "current" | "pending";
  // How far towards its goal, 0 to 1; null for the fit, which is done or not.
  share: number | null;
}

// Six-hour forecasts are made, and so checked, every quarter hour.
const CHECKS_PER_HOUR = 4;

function clamp(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

// What trust still waits for, in the order it usually arrives: enough
// history, enough variation in what the heat pump was told, a fit that beats
// the typical house, and forecasts that, checked often enough, come close
// enough to what was measured. The forecasts are checked whether or not the
// house is fitted, so a later step can move while an earlier one is
// unfinished.
export function learningSteps(learning: Learning): LearningStep[] {
  const progress = learning.progress;
  const swing = progress.swing ?? 0;
  const error = progress.error ?? null;

  const steps: {
    step: LearningStepName;
    done: boolean;
    share: number | null;
  }[] = [
    {
      step: "history",
      done: progress.history_hours >= progress.history_needed,
      share: progress.history_hours / progress.history_needed,
    },
    {
      step: "variation",
      // A confident fit has seen enough variation, wherever it was.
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
      // As trust earns it: full at error_needed, nothing at twice that.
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

// Whole hours until enough forecasts have been checked, rounded up.
export function checksHoursLeft(learning: Learning) {
  const { forecasts, forecasts_needed: needed } = learning.progress;

  return Math.ceil(Math.max(needed - forecasts, 0) / CHECKS_PER_HOUR);
}

// Whole hours until there is enough history to fit, rounded up.
export function historyHoursLeft(learning: Learning) {
  const { history_hours: hours, history_needed: needed } = learning.progress;

  return Math.ceil(Math.max(needed - hours, 0));
}
