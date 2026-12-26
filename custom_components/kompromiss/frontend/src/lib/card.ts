import * as Effect from "effect/Effect";
import * as Fiber from "effect/Fiber";
import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { backoff, subscription } from "./connection.js";
import { PricePoint } from "./types.js";
import type { Connection } from "./types.js";

export const THRESHOLD = 0.2;

export interface CardHass {
  connection?: Connection;
  user?: { is_admin?: boolean };
  language?: string;
  locale?: { language?: string; time_format?: string };
  themes?: { darkMode?: boolean };
}

const NullableNumber = Schema.NullOr(Schema.Number);

export const Status = Schema.Literals([
  "setup",
  "waiting",
  "active",
  "planning_only",
  "paused",
  "error",
]);

export type Status = typeof Status.Type;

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

export type Overview = typeof Overview.Type;

export const decodeOverview = Schema.decodeUnknownOption(Overview);

export function followOverview(
  connection: Connection,
  language: string,
  onUpdate: (overview: Overview | null) => void,
  {
    historyHours = 0,
    entryId,
  }: { historyHours?: number; entryId?: string } = {},
) {
  const message = {
    type: "kompromiss/overview",
    language,
    ...(historyHours > 0 && { history_hours: historyHours }),
    ...(entryId && { entry_id: entryId }),
  };

  const follow = () =>
    subscription(connection, message, (reply) => {
      onUpdate(Option.getOrNull(decodeOverview(reply)));
    }).pipe(
      Effect.andThen(Effect.never),
      Effect.scoped,
      Effect.tapError(() => Effect.sync(() => onUpdate(null))),
      Effect.retry({ schedule: backoff, while: (error) => error.transient }),
      Effect.ignore,
      Effect.runFork,
    );

  let fiber = follow();

  const reconnected = () => {
    Effect.runFork(Fiber.interrupt(fiber));
    fiber = follow();
  };

  connection.addEventListener("ready", reconnected);

  return () => {
    connection.removeEventListener("ready", reconnected);
    Effect.runFork(Fiber.interrupt(fiber));
  };
}

export type Direction = "less" | "more" | "same";

export function direction(offset: number | null) {
  if (offset === null || Math.abs(offset) <= THRESHOLD) {
    return "same";
  }

  return offset > 0 ? "less" : "more";
}

export interface PlanPoint {
  start: number;
  end: number;
  value: number;
}

export function series<Step extends { start: string; end: string }>(
  plan: ReadonlyArray<Step>,
  pick: (step: Step) => number | null,
) {
  const points: Array<PlanPoint> = [];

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

export function upcoming(
  points: ReadonlyArray<PlanPoint>,
  now: number,
  hours: number,
) {
  const until = now + hours * 3_600_000;

  return points.filter((point) => point.end > now && point.start < until);
}

export function recent(
  points: ReadonlyArray<PlanPoint>,
  now: number,
  hours: number,
) {
  const since = now - hours * 3_600_000;

  return points.filter((point) => point.end > since && point.start < now);
}

export function gapScale(outdoor: number, sent: number) {
  const low = Math.min(outdoor, sent);
  const high = Math.max(outdoor, sent);
  const margin = Math.max(4, (high - low) * 0.75);
  const from = low - margin;
  const span = high + margin - from;

  const position = (value: number) => ((value - from) / span) * 100;

  return { outdoor: position(outdoor), sent: position(sent) };
}
