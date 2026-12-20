import type { SpendDay } from "./types.js";

export type PeriodKind = "day" | "week" | "month";

export const PERIOD_KINDS: ReadonlyArray<PeriodKind> = ["day", "week", "month"];

export const FULL_DAY_HOURS = 23;

const DAY = 86_400_000;

export interface Totals {
  energy: number;
  cost: number;
  flat: number;
  hours: number;
  stuck: number;
  low: number;
  high: number;
  saved: number;
  share: number | null;
  paid: number | null;
  average: number | null;
}

export interface Period {
  kind: PeriodKind;
  key: string;
  first: string;
  last: string;
  calendar: ReadonlyArray<string>;
  days: ReadonlyArray<SpendDay>;
  totals: Totals;
}

export function utc(iso: string) {
  const [year = 1970, month = 1, day = 1] = iso.split("-").map(Number);

  return Date.UTC(year, month - 1, day);
}

export function isoDate(time: number) {
  return new Date(time).toISOString().slice(0, 10);
}

export function shiftDate(iso: string, days: number) {
  return isoDate(utc(iso) + days * DAY);
}

function weekday(iso: string) {
  return (new Date(utc(iso)).getUTCDay() + 6) % 7;
}

export function isoWeek(iso: string) {
  const thursday = shiftDate(iso, 3 - weekday(iso));
  const year = Number(thursday.slice(0, 4));

  const week =
    Math.floor((utc(thursday) - Date.UTC(year, 0, 1)) / (7 * DAY)) + 1;

  return { year, week };
}

export function periodKey(kind: PeriodKind, iso: string) {
  if (kind === "day") {
    return iso;
  }

  if (kind === "month") {
    return iso.slice(0, 7);
  }

  const { year, week } = isoWeek(iso);

  return `${year}-W${String(week).padStart(2, "0")}`;
}

export function periodBounds(kind: PeriodKind, iso: string) {
  if (kind === "day") {
    return { first: iso, last: iso };
  }

  if (kind === "week") {
    const first = shiftDate(iso, -weekday(iso));

    return { first, last: shiftDate(first, 6) };
  }

  const first = `${iso.slice(0, 7)}-01`;
  const next = new Date(utc(first));

  next.setUTCMonth(next.getUTCMonth() + 1);

  return { first, last: shiftDate(isoDate(next.getTime()), -1) };
}

export function datesBetween(first: string, last: string) {
  const dates: Array<string> = [];

  for (let at = utc(first); at <= utc(last); at += DAY) {
    dates.push(isoDate(at));
  }

  return dates;
}

export function totals(days: ReadonlyArray<SpendDay>): Totals {
  const energy = days.reduce((sum, day) => sum + day.energy, 0);
  const cost = days.reduce((sum, day) => sum + day.cost, 0);
  const flat = days.reduce((sum, day) => sum + day.flat_cost, 0);
  const saved = flat - cost;

  return {
    energy,
    cost,
    flat,
    hours: days.reduce((sum, day) => sum + day.hours, 0),
    stuck: days.reduce((sum, day) => sum + (day.stuck ?? 0), 0),
    low: Math.min(...days.map((day) => day.low)),
    high: Math.max(...days.map((day) => day.high)),
    saved,
    share: flat > 0 ? saved / flat : null,
    paid: energy > 0 ? cost / energy : null,
    average: energy > 0 ? flat / energy : null,
  };
}

export function periods(
  days: ReadonlyArray<SpendDay>,
  kind: PeriodKind,
): Array<Period> {
  const grouped = new Map<string, Array<SpendDay>>();

  for (const day of [...days].sort((a, b) => a.date.localeCompare(b.date))) {
    const key = periodKey(kind, day.date);
    const group = grouped.get(key);

    if (group) {
      group.push(day);
    } else {
      grouped.set(key, [day]);
    }
  }

  return [...grouped].map(([key, group]) => {
    const [head] = group;
    const { first, last } = periodBounds(kind, head?.date ?? key);

    return {
      kind,
      key,
      first,
      last,
      calendar: datesBetween(first, last),
      days: group,
      totals: totals(group),
    };
  });
}

export function periodAt(
  list: ReadonlyArray<Period>,
  kind: PeriodKind,
  iso: string,
) {
  const key = periodKey(kind, iso);

  return list.findIndex((period) => period.key === key);
}

export function partial(period: Period, today: string) {
  return period.kind === "day"
    ? period.first !== today && period.totals.hours < FULL_DAY_HOURS
    : period.days.length < period.calendar.length;
}

export interface Slot {
  start: number;
  price: number;
  energy: number | null;
}

export function quarterSlots(day: SpendDay) {
  const count = Math.max(1, Math.round((day.end - day.start) / 900));
  const slots: Array<Slot | null> = Array.from({ length: count }, () => null);

  for (const [start, price, energy] of day.quarters ?? []) {
    const index = Math.round((start - day.start) / 900);

    if (index >= 0 && index < count) {
      slots[index] = { start, price, energy };
    }
  }

  for (const [start, price] of day.stuck_quarters ?? []) {
    const index = Math.round((start - day.start) / 900);

    if (index >= 0 && index < count) {
      slots[index] = { start, price, energy: null };
    }
  }

  return slots;
}
