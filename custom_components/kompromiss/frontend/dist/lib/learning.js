// Generated from custom_components/kompromiss/frontend/src/lib/learning.ts by pnpm run build. Do not edit.
// Six-hour forecasts are made, and so checked, every quarter hour.
const CHECKS_PER_HOUR = 4;
function clamp(value) {
  return Math.min(Math.max(value, 0), 1);
}
// What trust still waits for, in the order it usually arrives: enough
// history, enough variation in what the heat pump was told, a fit that beats
// the typical house, and forecasts that, checked often enough, beat assuming
// nothing changes. The forecasts are checked whether or not the house is
// fitted, so a later step can move while an earlier one is unfinished.
export function learningSteps(learning) {
  const progress = learning.progress;
  const swing = progress.swing ?? 0;
  const skill = progress.skill ?? null;
  const steps = [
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
      step: "skill",
      done: skill !== null && skill >= progress.skill_needed,
      share: skill === null ? 0 : skill / progress.skill_needed,
    },
  ];
  let first = true;
  return steps.map(({ step, done, share }) => {
    let phase = "done";
    if (!done) {
      phase = first || (share ?? 0) > 0 ? "current" : "pending";
      first = false;
    }
    return { step, phase, share: share === null ? null : clamp(share) };
  });
}
// Whole hours until enough forecasts have been checked, rounded up.
export function checksHoursLeft(learning) {
  const { forecasts, forecasts_needed: needed } = learning.progress;
  return Math.ceil(Math.max(needed - forecasts, 0) / CHECKS_PER_HOUR);
}
// Whole hours until there is enough history to fit, rounded up.
export function historyHoursLeft(learning) {
  const { history_hours: hours, history_needed: needed } = learning.progress;
  return Math.ceil(Math.max(needed - hours, 0));
}
