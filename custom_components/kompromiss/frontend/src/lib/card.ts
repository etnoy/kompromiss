// What the dashboard card reads from Home Assistant. The card subscribes to
// kompromiss/overview, the one websocket command every user may use: it is
// read-only and holds nothing the integration's entities do not already show.

import * as Option from "effect/Option";
import * as Schema from "effect/Schema";
import { PricePoint, type Connection } from "./types.js";

// Offsets this small do not change what the heat pump does. Matches the
// panel and status.py.
export const THRESHOLD = 0.2;

export const DOMAIN = "kompromiss";

export interface RegistryEntry {
  entity_id: string;
  platform?: string;
  translation_key?: string | null;
}

// The parts of Home Assistant's hass object the card uses.
export interface CardHass {
  connection?: Connection;
  entities?: Record<string, RegistryEntry | undefined>;
  user?: { is_admin?: boolean };
  language?: string;
  locale?: { language?: string; time_format?: string };
  themes?: { darkMode?: boolean };
  callService(
    domain: string,
    service: string,
    data: { entity_id: string },
  ): Promise<void>;
}

// The pause switch, found by its translation key so a renamed entity ID still
// works. Without the registry, the ID Home Assistant gives it on a fresh
// install.
export function enabledSwitch(entities: CardHass["entities"]) {
  for (const entry of Object.values(entities ?? {})) {
    if (entry?.platform === DOMAIN && entry.translation_key === "enabled") {
      return entry.entity_id;
    }
  }

  return `switch.${DOMAIN}_enabled`;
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
  // Names the message, for example error_output_unavailable.
  reason: Schema.String,
  // The status as a sentence, in the language the card asked for.
  summary: Schema.String,
  enabled: Schema.Boolean,
  solved_at: NullableNumber,
  next_plan_at: NullableNumber,
  now: Schema.Struct({
    indoor: NullableNumber,
    outdoor: NullableNumber,
    simulated_outdoor: NullableNumber,
    power: NullableNumber,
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
      power: NullableNumber,
      simulated_outdoor: NullableNumber,
      // Forecast outdoor temperature; absent without a weather forecast.
      outdoor: Schema.optional(NullableNumber),
    }),
  ),
  // Empty unless prices steer the plan.
  prices: Schema.Array(PricePoint),
  currency: Schema.NullOr(Schema.String),
  // The quarter hours before now: the measured indoor temperature and what
  // the plan made three hours earlier expected. Empty unless asked for, and
  // absent from older versions.
  history: Schema.optional(
    Schema.Array(
      Schema.Struct({
        start: Schema.String,
        end: Schema.String,
        indoor: NullableNumber,
        predicted: NullableNumber,
      }),
    ),
  ),
});

export type Overview = typeof Overview.Type;

export const decodeOverview = Schema.decodeUnknownOption(Overview);

// Follows the overview until the returned function is called. A reply the
// card cannot read, or a refused subscription, arrives as null.
export function followOverview(
  connection: Connection,
  language: string,
  onUpdate: (overview: Overview | null) => void,
  historyHours = 0,
) {
  let stop: (() => Promise<void>) | undefined;
  let closed = false;

  connection
    .subscribeMessage(
      (reply) => {
        onUpdate(Option.getOrNull(decodeOverview(reply)));
      },
      historyHours > 0
        ? { type: "kompromiss/overview", language, history_hours: historyHours }
        : { type: "kompromiss/overview", language },
      // Home Assistant subscribes again after the socket reconnects.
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
    // The socket may already be closed, leaving nothing to release.
    void stop?.().catch(() => {});
  };
}

// Which way the plan pushes the heat pump. "less" means it is told it is
// warmer outside than it is, so it holds back.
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

// One quantity from the plan or the history, skipping steps without it.
export function series<Step extends { start: string; end: string }>(
  plan: readonly Step[],
  pick: (step: Step) => number | null,
) {
  const points: PlanPoint[] = [];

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

// The steps that end after now and start within the next hours.
export function upcoming(
  points: readonly PlanPoint[],
  now: number,
  hours: number,
) {
  const until = now + hours * 3_600_000;

  return points.filter((point) => point.end > now && point.start < until);
}

// The steps that end within the last hours and start before now.
export function recent(
  points: readonly PlanPoint[],
  now: number,
  hours: number,
) {
  const since = now - hours * 3_600_000;

  return points.filter((point) => point.end > since && point.start < now);
}

// Where the real and the sent outdoor temperature sit on the card's scale,
// as percentages of its width. The scale widens with the gap, so a large
// adjustment looks large, and leaves room beside each mark for its label.
export function gapScale(outdoor: number, sent: number) {
  const low = Math.min(outdoor, sent);
  const high = Math.max(outdoor, sent);
  const margin = Math.max(4, (high - low) * 0.75);
  const from = low - margin;
  const span = high + margin - from;

  const position = (value: number) => ((value - from) / span) * 100;

  return { outdoor: position(outdoor), sent: position(sent) };
}

// The first step with the highest value, or the lowest with lowest set.
export function peak(points: readonly PlanPoint[], lowest = false) {
  let best: PlanPoint | null = null;

  for (const point of points) {
    if (
      !best ||
      (lowest ? point.value < best.value : point.value > best.value)
    ) {
      best = point;
    }
  }

  return best;
}
