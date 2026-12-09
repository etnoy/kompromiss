import type { MessageKey } from "./i18n/translations.js";
import type { PricePoint, ReadinessStep } from "./types.js";

export type Phase = "done" | "current" | "failed" | "pending";

export interface ChecklistItem {
  step: ReadinessStep;
  phase: Phase;
}

export interface Message {
  key: MessageKey;
  values?: Record<string, string | number>;
}

export function checklist(
  steps: ReadonlyArray<ReadinessStep>,
): Array<ChecklistItem> {
  const current = steps.findIndex((step) => step.status !== "done");

  return steps.map((step, index) => {
    if (step.status === "done") {
      return { step, phase: "done" };
    }

    if (index !== current) {
      return { step, phase: "pending" };
    }

    return { step, phase: step.status === "failed" ? "failed" : "current" };
  });
}

function sensorMessage(step: ReadinessStep): Message {
  if (step.status === "failed") {
    return { key: "sensor_missing" };
  }

  switch (step.state) {
    case null: {
      return { key: "sensor_loading" };
    }

    case "unavailable": {
      return { key: "sensor_unavailable" };
    }

    case "unknown": {
      return { key: "sensor_unknown" };
    }

    default: {
      return { key: "sensor_not_numeric", values: { state: step.state } };
    }
  }
}

export function explain(step: ReadinessStep, source: string): Array<Message> {
  switch (step.step) {
    case "outdoor_sensor":
    case "indoor_sensor": {
      return [sensorMessage(step)];
    }

    case "prices": {
      if (step.status !== "failed") {
        return [{ key: "prices_waiting" }];
      }

      return [
        step.error
          ? { key: "prices_failed", values: { error: step.error } }
          : { key: "prices_empty", values: { source } },
        { key: "retry_on_change" },
      ];
    }

    case "plan": {
      return step.status === "failed"
        ? [
            { key: "plan_failed", values: { error: step.error ?? "" } },
            { key: "plan_failed_hint" },
          ]
        : [{ key: "plan_waiting" }];
    }
  }
}

export function priceHours(prices: ReadonlyArray<PricePoint>) {
  const first = prices[0];
  const last = prices.at(-1);

  if (!first || !last) {
    return 0;
  }

  const end = Date.parse(last.end ?? last.start);

  return Math.max(0, Math.round((end - Date.parse(first.start)) / 3_600_000));
}
