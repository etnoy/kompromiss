// Generated from custom_components/kompromiss/frontend/src/lib/timing.ts by pnpm run build. Do not edit.
export const PERIOD_KINDS = ["day", "week", "month"];
export const FULL_DAY_HOURS = 23;
const DAY = 86_400_000;
export function utc(iso) {
  const [year = 1970, month = 1, day = 1] = iso.split("-").map(Number);
  return Date.UTC(year, month - 1, day);
}
export function isoDate(time) {
  return new Date(time).toISOString().slice(0, 10);
}
export function shiftDate(iso, days) {
  return isoDate(utc(iso) + days * DAY);
}
function weekday(iso) {
  return (new Date(utc(iso)).getUTCDay() + 6) % 7;
}
export function isoWeek(iso) {
  const thursday = shiftDate(iso, 3 - weekday(iso));
  const year = Number(thursday.slice(0, 4));
  const week =
    Math.floor((utc(thursday) - Date.UTC(year, 0, 1)) / (7 * DAY)) + 1;
  return { year, week };
}
export function periodKey(kind, iso) {
  if (kind === "day") {
    return iso;
  }
  if (kind === "month") {
    return iso.slice(0, 7);
  }
  const { year, week } = isoWeek(iso);
  return `${year}-W${String(week).padStart(2, "0")}`;
}
export function periodBounds(kind, iso) {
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
export function datesBetween(first, last) {
  const dates = [];
  for (let at = utc(first); at <= utc(last); at += DAY) {
    dates.push(isoDate(at));
  }
  return dates;
}
export function totals(days) {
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
export function periods(days, kind) {
  const grouped = new Map();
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
export function periodAt(list, kind, iso) {
  const key = periodKey(kind, iso);
  return list.findIndex((period) => period.key === key);
}
export function partial(period, today) {
  return period.kind === "day"
    ? period.first !== today && period.totals.hours < FULL_DAY_HOURS
    : period.days.length < period.calendar.length;
}
export function quarterSlots(day) {
  const count = Math.max(1, Math.round((day.end - day.start) / 900));
  const slots = Array.from({ length: count }, () => null);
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
