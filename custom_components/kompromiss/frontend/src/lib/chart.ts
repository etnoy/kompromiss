// Geometry for the forecast chart. Kept free of DOM and Svelte so it can be tested.

import type { PlanStep, PricePoint } from "./types.js";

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

// Round tick steps to 1, 2 or 5 times a power of ten.
export function niceStep(span: number, count: number) {
  const raw = span / Math.max(count, 1);

  if (raw <= 0 || !Number.isFinite(raw)) {
    return 1;
  }

  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const fraction = raw / magnitude;

  if (fraction <= 1) {
    return magnitude;
  }

  if (fraction <= 2) {
    return 2 * magnitude;
  }

  return (fraction <= 5 ? 5 : 10) * magnitude;
}

// Extend [min, max] to whole tick steps, keeping at least minSpan so a flat
// series does not fill the panel with noise.
export interface NiceDomain {
  domain: [number, number];
  ticks: number[];
}

export function niceDomain(
  values: readonly number[],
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
  const ticks: number[] = [];

  for (let tick = start; tick <= end + step / 2; tick += step) {
    ticks.push(Number(tick.toFixed(10)));
  }

  return { domain: [start, end], ticks };
}

// Decimals that tell neighbouring ticks apart, and no more.
export function tickDigits(ticks: readonly number[]) {
  const step =
    ticks.length > 1 ? Math.abs((ticks[1] ?? 0) - (ticks[0] ?? 0)) : 1;

  return step === 0 || !Number.isFinite(step)
    ? 0
    : Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
}

export function segments(
  plan: readonly PlanStep[],
  pick: (step: PlanStep) => number | null,
): Segment[] {
  return plan.map((step) => ({
    start: Date.parse(step.start),
    end: Date.parse(step.end),
    value: pick(step),
  }));
}

// Price points clipped to the plan window. A missing end means the point lasts
// until the next one starts, or one quarter hour for the last point.
export function priceSegments(
  prices: readonly PricePoint[],
  windowStart: number,
  windowEnd: number,
): Segment[] {
  const result: Segment[] = [];

  for (const [index, point] of prices.entries()) {
    const start = Date.parse(point.start);
    const next = prices[index + 1];

    let end = start + 15 * 60 * 1000;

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

// How much more the heat pump heats than it would on its own, in degrees of
// outdoor temperature. The offset raises the temperature the heat pump is told,
// so a positive offset means less heat.
export function adjustment(offset: number | null) {
  return offset === null ? null : 0 - offset;
}

export function definedValues(items: readonly Segment[]) {
  const values: number[] = [];

  for (const item of items) {
    if (item.value !== null && Number.isFinite(item.value)) {
      values.push(item.value);
    }
  }

  return values;
}

// A step line: flat across each segment, vertical between them, broken at gaps.
export function stepPath(
  items: readonly Segment[],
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

// The area between a step line and a baseline, one closed shape per unbroken
// run of segments.
export function stepArea(
  items: readonly Segment[],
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

// A line through each segment's midpoint, broken at gaps.
export function linePath(
  items: readonly Segment[],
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

export function segmentAt(items: readonly Segment[], time: number) {
  return items.find((item) => item.start <= time && time < item.end);
}

// Whole hours inside the window, every `every` hours.
export function hourTicks(start: number, end: number, every: number) {
  const hour = 60 * 60 * 1000;
  const ticks: number[] = [];
  const first = Math.ceil(start / hour) * hour;

  for (let tick = first; tick <= end; tick += hour) {
    if (new Date(tick).getHours() % every === 0) {
      ticks.push(tick);
    }
  }

  return ticks;
}
