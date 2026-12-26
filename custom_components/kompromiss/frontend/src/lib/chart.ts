import type { HistoryRow, PlanStep, PricePoint } from "./types.js";

export interface Segment {
  start: number;
  end: number;
  value: number | null;
}

export function linear(
  domain: readonly [number, number],
  range: readonly [number, number],
) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;

  return (value: number) => r0 + ((value - d0) / span) * (r1 - r0);
}

export function niceStep(span: number, count: number) {
  const raw = span / Math.max(count, 1);

  if (raw <= 0 || !Number.isFinite(raw)) {
    return 1;
  }

  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / magnitude;

  if (fraction <= 1 + 1e-9) {
    return magnitude;
  }

  if (fraction <= 2 + 1e-9) {
    return 2 * magnitude;
  }

  return (fraction <= 5 + 1e-9 ? 5 : 10) * magnitude;
}

export interface NiceDomain {
  domain: [number, number];
  ticks: Array<number>;
}

export function niceDomain(
  values: ReadonlyArray<number>,
  minSpan: number,
  count = 3,
): NiceDomain {
  if (values.length === 0) {
    return { domain: [0, minSpan], ticks: [0, minSpan] };
  }

  let low = Math.min(...values);
  let high = Math.max(...values);

  if (high - low < minSpan) {
    const middle = (high + low) / 2;
    low = middle - minSpan / 2;
    high = middle + minSpan / 2;
  }

  const step = niceStep(high - low, count);
  const start = Math.floor(low / step) * step;
  const end = Math.ceil(high / step) * step;
  const ticks: Array<number> = [];

  for (let tick = start; tick <= end + step / 2; tick += step) {
    ticks.push(Number(tick.toFixed(10)));
  }

  return { domain: [start, end], ticks };
}

export function tickDigits(ticks: ReadonlyArray<number>) {
  const step =
    ticks.length > 1 ? Math.abs((ticks[1] ?? 0) - (ticks[0] ?? 0)) : 1;

  return step === 0 || !Number.isFinite(step)
    ? 0
    : Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
}

export function segments<Step extends { start: string; end: string }>(
  plan: ReadonlyArray<Step>,
  pick: (step: Step) => number | null,
): Array<Segment> {
  return plan.map((step) => ({
    start: Date.parse(step.start),
    end: Date.parse(step.end),
    value: pick(step),
  }));
}

export interface RecordedPoint {
  time: number;
  value: number | null;
}

const MINUTE = 60_000;
const HOUR = 3_600_000;

export function recordedPoints(
  states: ReadonlyArray<{ s: string; lu: number }> | undefined,
): Array<RecordedPoint> {
  return (states ?? []).map(({ s, lu }) => {
    const value = Number(s);

    return {
      time: lu * 1000,
      value: s.trim() !== "" && Number.isFinite(value) ? value : null,
    };
  });
}

export function recordedSegments(
  points: ReadonlyArray<RecordedPoint>,
  from: number,
  until: number,
  width = MINUTE,
): Array<Segment> {
  const result: Array<Segment> = [];
  let index = 0;

  for (
    let slot = Math.floor(from / width) * width;
    slot < until;
    slot += width
  ) {
    const start = Math.max(slot, from);
    const end = Math.min(slot + width, until);

    while (index + 1 < points.length && points[index + 1].time <= start) {
      index++;
    }

    let sum = 0;
    let covered = 0;
    let dropped = false;

    for (let at = index; at < points.length && points[at].time < end; at++) {
      const point = points[at];

      const held =
        Math.min(points[at + 1]?.time ?? until, end) -
        Math.max(point.time, start);

      if (held <= 0) {
        continue;
      }

      if (point.value === null) {
        dropped = true;
        continue;
      }

      sum += point.value * held;
      covered += held;
    }

    result.push({
      start,
      end,
      value:
        !dropped && covered > 0 && covered >= (end - start) / 2
          ? sum / covered
          : null,
    });
  }

  return result;
}

export function withoutHandBack(
  points: ReadonlyArray<RecordedPoint>,
  within = 5 * MINUTE,
): Array<RecordedPoint> {
  return points.map((point, index) => {
    const next = points[index + 1];

    return point.value !== null &&
      next !== undefined &&
      next.value === null &&
      next.time - point.time <= within
      ? { ...point, value: null }
      : point;
  });
}

export function combinedSegments(
  sensors: ReadonlyArray<ReadonlyArray<RecordedPoint>>,
  combine: (values: Array<number>, sensors: number) => number | null,
  from: number,
  until: number,
): Array<Segment> {
  const each = sensors.map((points) => recordedSegments(points, from, until));

  return (each[0] ?? []).map(({ start, end }, slot) => {
    const values = each.flatMap((items) => items[slot]?.value ?? []);

    return { start, end, value: combine(values, each.length) };
  });
}

export function median(values: ReadonlyArray<number>) {
  const sorted = values.toSorted((a, b) => a - b);
  const low = sorted[Math.floor((sorted.length - 1) / 2)];
  const high = sorted[Math.ceil((sorted.length - 1) / 2)];

  return low === undefined || high === undefined ? null : (low + high) / 2;
}

export function completeSum(values: ReadonlyArray<number>, sensors: number) {
  return values.length === sensors
    ? values.reduce((total, value) => total + value, 0)
    : null;
}

export function alongLine(
  line: ReadonlyArray<Segment>,
  slots: ReadonlyArray<Segment>,
): Array<Segment> {
  const middle = (item: Segment) => (item.start + item.end) / 2;
  let index = 0;

  return slots.map(({ start, end }) => {
    const time = (start + end) / 2;
    let next = line[index + 1];

    while (next !== undefined && middle(next) <= time) {
      index++;
      next = line[index + 1];
    }

    const before = line[index];
    let value: number | null = null;

    if (before && before.value !== null && middle(before) <= time) {
      if (next && next.value !== null) {
        const share = (time - middle(before)) / (middle(next) - middle(before));

        value = before.value + (next.value - before.value) * share;
      } else if (time < before.end) {
        value = before.value;
      }
    }

    return { start, end, value };
  });
}

export interface Band {
  start: number;
  end: number;
  from: number;
  to: number;
}

export function bands(
  values: ReadonlyArray<Segment>,
  references: ReadonlyArray<Segment>,
  least: number,
): Array<Band> {
  const result: Array<Band> = [];
  let index = 0;

  for (const item of values) {
    while ((references[index]?.end ?? Infinity) <= item.start) {
      index++;
    }

    for (let at = index; at < references.length; at++) {
      const reference = references[at];

      if (reference.start >= item.end) {
        break;
      }

      if (
        item.value !== null &&
        reference.value !== null &&
        Math.abs(item.value - reference.value) >= least
      ) {
        result.push({
          start: Math.max(item.start, reference.start),
          end: Math.min(item.end, reference.end),
          from: reference.value,
          to: item.value,
        });
      }
    }
  }

  return result;
}

export function bandPath(
  items: ReadonlyArray<Band>,
  x: (time: number) => number,
  y: (value: number) => number,
) {
  return items
    .map((item) => {
      const top = y(Math.max(item.from, item.to)).toFixed(1);
      const bottom = y(Math.min(item.from, item.to)).toFixed(1);

      return `M${x(item.start).toFixed(1)},${top}H${x(item.end).toFixed(1)}V${bottom}H${x(item.start).toFixed(1)}Z`;
    })
    .join("");
}

export function usualSpacing(starts: ReadonlyArray<number>) {
  const counts = new Map<number, number>();

  for (const [index, start] of starts.entries()) {
    const next = starts[index + 1];

    if (next === undefined || next <= start) {
      continue;
    }

    counts.set(next - start, (counts.get(next - start) ?? 0) + 1);
  }

  const [usual] = [...counts].toSorted(
    ([, fewer], [, more]) => more - fewer,
  )[0] ?? [HOUR];

  return usual;
}

export function priceSegments(
  prices: ReadonlyArray<PricePoint>,
  windowStart: number,
  windowEnd: number,
): Array<Segment> {
  const result: Array<Segment> = [];
  const usual = usualSpacing(prices.map((point) => Date.parse(point.start)));

  for (const [index, point] of prices.entries()) {
    const start = Date.parse(point.start);
    const next = prices[index + 1];

    let end = start + usual;

    if (point.end) {
      end = Date.parse(point.end);
    } else if (next) {
      end = Date.parse(next.start);
    }

    if (end <= windowStart || start >= windowEnd) {
      continue;
    }

    result.push({
      start: Math.max(start, windowStart),
      end: Math.min(end, windowEnd),
      value: point.price,
    });
  }

  return result;
}

export function adjustment(offset: number | null) {
  return offset === null ? null : 0 - offset;
}

export function timeWeightedMean(items: ReadonlyArray<Segment>) {
  let total = 0;
  let duration = 0;

  for (const item of items) {
    if (item.value === null || item.end <= item.start) {
      continue;
    }

    total += item.value * (item.end - item.start);
    duration += item.end - item.start;
  }

  return duration > 0 ? total / duration : null;
}

export function definedValues(items: ReadonlyArray<Segment>) {
  const values: Array<number> = [];

  for (const item of items) {
    if (item.value !== null && Number.isFinite(item.value)) {
      values.push(item.value);
    }
  }

  return values;
}

export function stepPath(
  items: ReadonlyArray<Segment>,
  x: (time: number) => number,
  y: (value: number) => number,
) {
  let path = "";
  let previousEnd: number | undefined;

  for (const item of items) {
    if (item.value === null) {
      previousEnd = undefined;
      continue;
    }

    const left = x(item.start).toFixed(1);
    const right = x(item.end).toFixed(1);
    const top = y(item.value).toFixed(1);

    path +=
      previousEnd === item.start
        ? `V${top}H${right}`
        : `M${left},${top}H${right}`;
    previousEnd = item.end;
  }

  return path;
}

export function stepArea(
  items: ReadonlyArray<Segment>,
  x: (time: number) => number,
  y: (value: number) => number,
  baseline: number,
) {
  const base = y(baseline).toFixed(1);
  let path = "";
  let previousEnd: number | undefined;

  for (const item of items) {
    if (item.value === null) {
      if (previousEnd !== undefined) {
        path += `V${base}Z`;
      }

      previousEnd = undefined;
      continue;
    }

    const left = x(item.start).toFixed(1);
    const right = x(item.end).toFixed(1);
    const top = y(item.value).toFixed(1);

    if (previousEnd === item.start) {
      path += `V${top}H${right}`;
    } else {
      if (previousEnd !== undefined) {
        path += `V${base}Z`;
      }

      path += `M${left},${base}V${top}H${right}`;
    }

    previousEnd = item.end;
  }

  return previousEnd === undefined ? path : `${path}V${base}Z`;
}

export function linePath(
  items: ReadonlyArray<Segment>,
  x: (time: number) => number,
  y: (value: number) => number,
) {
  let path = "";
  let drawing = false;

  for (const item of items) {
    if (item.value === null) {
      drawing = false;
      continue;
    }

    const px = x((item.start + item.end) / 2).toFixed(1);
    const py = y(item.value).toFixed(1);
    path += `${drawing ? "L" : "M"}${px},${py}`;
    drawing = true;
  }

  return path;
}

export function gapArea(
  upper: ReadonlyArray<Segment>,
  lower: ReadonlyArray<Segment>,
  x: (time: number) => number,
  y: (value: number) => number,
) {
  let path = "";
  let run: Array<{ px: string; top: string; bottom: string }> = [];

  const close = () => {
    if (run.length > 1) {
      const forward = run.map((point) => `${point.px},${point.top}`);

      const back = run
        .toReversed()
        .map((point) => `${point.px},${point.bottom}`);

      path += `M${[...forward, ...back].join("L")}Z`;
    }

    run = [];
  };

  for (const [index, item] of upper.entries()) {
    const other = lower[index];

    if (
      item.value === null ||
      other?.value === null ||
      other === undefined ||
      other.start !== item.start
    ) {
      close();
      continue;
    }

    run.push({
      px: x((item.start + item.end) / 2).toFixed(1),
      top: y(item.value).toFixed(1),
      bottom: y(other.value).toFixed(1),
    });
  }

  close();

  return path;
}

export function energy(items: ReadonlyArray<Segment>) {
  let total = 0;

  for (const item of items) {
    if (item.value !== null) {
      total += (item.value * (item.end - item.start)) / HOUR;
    }
  }

  return total;
}

export function segmentAt(items: ReadonlyArray<Segment>, time: number) {
  return items.find((item) => item.start <= time && time < item.end);
}

export function stepAt(
  steps: ReadonlyArray<Pick<PlanStep, "start" | "end">>,
  time: number,
) {
  return steps.findIndex(
    (step) => Date.parse(step.start) <= time && time < Date.parse(step.end),
  );
}

export function hourTicks(start: number, end: number, every: number) {
  const hour = 60 * 60 * 1000;
  const ticks: Array<number> = [];
  const local = new Date(start);

  const past =
    local.getMinutes() * 60_000 +
    local.getSeconds() * 1000 +
    local.getMilliseconds();

  const first = past === 0 ? start : start - past + hour;

  for (let tick = first; tick <= end; tick += hour) {
    if (new Date(tick).getHours() % every === 0) {
      ticks.push(tick);
    }
  }

  return ticks;
}

export interface TimelineStep extends PlanStep {
  past: boolean;
  predicted: number | null;
  price: number | null;
  paused: boolean;
  supply_measured: number | null;
  supply_setpoint: number | null;
  supply_return: number | null;
  power_measured: number | null;
  power_expected: number | null;
  tank: number | null;
}

function iso(time: number) {
  return new Date(time).toISOString();
}

export function timeline(
  history: ReadonlyArray<HistoryRow>,
  plan: ReadonlyArray<PlanStep>,
  lead: number,
  pastHours: number,
): Array<TimelineStep> {
  const now = Date.parse(plan[0]?.start ?? "");
  const from = now - pastHours * HOUR;
  const steps: Array<TimelineStep> = [];

  if (pastHours > 0 && Number.isFinite(now)) {
    for (const row of history) {
      const start = Math.max(Date.parse(row.start), from);
      const end = Math.min(Date.parse(row.end), now);

      if (!(end > start)) {
        continue;
      }

      steps.push({
        start: iso(start),
        end: iso(end),
        indoor: row.indoor,
        heat: row.heat,
        simulated_outdoor: row.told,
        offset:
          row.told === null || row.outdoor === null
            ? null
            : row.told - row.outdoor,
        outdoor: row.outdoor,
        emitter: null,
        supply: row.supply_expected ?? null,
        supply_measured: row.supply ?? null,
        supply_setpoint: row.setpoint ?? null,
        supply_return: row.return ?? null,
        power_measured: row.power ?? null,
        power_expected: row.power_expected ?? null,
        tank: row.tank ?? null,
        past: true,
        predicted: row.predicted[String(lead)] ?? null,
        price: row.price,
        paused: row.paused,
      });
    }
  }

  for (const step of plan) {
    steps.push({
      ...step,
      past: false,
      predicted: null,
      price: null,
      paused: false,
      supply_measured: null,
      supply_setpoint: null,
      supply_return: null,
      power_measured: null,
      power_expected: null,
      tank: null,
    });
  }

  return steps;
}
