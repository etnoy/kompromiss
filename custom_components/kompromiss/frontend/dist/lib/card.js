// Generated from custom_components/kompromiss/frontend/src/lib/card.ts by pnpm run build. Do not edit.
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { PricePoint } from "./types.js";
export const THRESHOLD = 0.2;
const NullableNumber = Schema.NullOr(Schema.Number);
export const Status = Schema.Literals([
  "setup",
  "waiting",
  "active",
  "planning_only",
  "paused",
  "error",
]);
export const Overview = Schema.Struct({
  title: Schema.String,
  status: Status,
  reason: Schema.String,
  summary: Schema.String,
  enabled: Schema.Boolean,
  solved_at: NullableNumber,
  next_plan_at: NullableNumber,
  now: Schema.Struct({
    indoor: NullableNumber,
    outdoor: NullableNumber,
    simulated_outdoor: NullableNumber,
    heat: NullableNumber,
  }),
  comfort: Schema.Struct({
    target: Schema.Number,
    minimum: Schema.Number,
    maximum: Schema.Number,
  }),
  plan: Schema.Array(
    Schema.Struct({
      start: Schema.String,
      end: Schema.String,
      indoor: NullableNumber,
      heat: NullableNumber,
      simulated_outdoor: NullableNumber,
      // Positive when the heat pump is told it is warmer than it is. Absent
      // from older versions.
      offset: Schema.optional(NullableNumber),
      outdoor: Schema.optional(NullableNumber),
    }),
  ),
  prices: Schema.Array(PricePoint),
  currency: Schema.NullOr(Schema.String),
  // The quarter hours before now: the measured indoor temperature, what the
  // plan made three hours earlier expected and the offset the heat pump got.
  // Empty unless asked for, and absent from older versions.
  history: Schema.optional(
    Schema.Array(
      Schema.Struct({
        start: Schema.String,
        end: Schema.String,
        indoor: NullableNumber,
        predicted: NullableNumber,
        offset: Schema.optional(NullableNumber),
      }),
    ),
  ),
});
export const decodeOverview = Schema.decodeUnknownOption(Overview);
export function followOverview(
  connection,
  language,
  onUpdate,
  { historyHours = 0, entryId } = {},
) {
  let stop;
  let closed = false;
  connection
    .subscribeMessage(
      (reply) => {
        onUpdate(Option.getOrNull(decodeOverview(reply)));
      },
      {
        type: "kompromiss/overview",
        language,
        ...(historyHours > 0 && { history_hours: historyHours }),
        ...(entryId && { entry_id: entryId }),
      },
      { resubscribe: true },
    )
    .then((unsubscribe) => {
      if (closed) {
        void unsubscribe().catch(() => {});
      } else {
        stop = unsubscribe;
      }
    })
    .catch(() => {
      onUpdate(null);
    });
  return () => {
    closed = true;
    void stop?.().catch(() => {});
  };
}
export function direction(offset) {
  if (offset === null || Math.abs(offset) <= THRESHOLD) {
    return "same";
  }
  return offset > 0 ? "less" : "more";
}
export function series(plan, pick) {
  const points = [];
  for (const step of plan) {
    const value = pick(step);
    const start = Date.parse(step.start);
    const end = Date.parse(step.end);
    if (value !== null && Number.isFinite(start) && Number.isFinite(end)) {
      points.push({ start, end, value });
    }
  }
  return points;
}
export function upcoming(points, now, hours) {
  const until = now + hours * 3_600_000;
  return points.filter((point) => point.end > now && point.start < until);
}
export function recent(points, now, hours) {
  const since = now - hours * 3_600_000;
  return points.filter((point) => point.end > since && point.start < now);
}
export function gapScale(outdoor, sent) {
  const low = Math.min(outdoor, sent);
  const high = Math.max(outdoor, sent);
  const margin = Math.max(4, (high - low) * 0.75);
  const from = low - margin;
  const span = high + margin - from;
  const position = (value) => ((value - from) / span) * 100;
  return { outdoor: position(outdoor), sent: position(sent) };
}
