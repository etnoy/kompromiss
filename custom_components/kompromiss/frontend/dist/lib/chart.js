// Generated from custom_components/kompromiss/frontend/src/lib/chart.ts by pnpm run build. Do not edit.
// Geometry for the forecast chart. Kept free of DOM and Svelte so it can be tested.
export function linear(domain, range) {
  const [d0, d1] = domain;
  const [r0, r1] = range;
  const span = d1 - d0 || 1;
  return (value) => r0 + ((value - d0) / span) * (r1 - r0);
}
// Round tick steps to 1, 2 or 5 times a power of ten.
export function niceStep(span, count) {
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
export function niceDomain(values, minSpan, count = 3) {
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
  const ticks = [];
  for (let tick = start; tick <= end + step / 2; tick += step) {
    ticks.push(Number(tick.toFixed(10)));
  }
  return { domain: [start, end], ticks };
}
// Decimals that tell neighbouring ticks apart, and no more.
export function tickDigits(ticks) {
  const step =
    ticks.length > 1 ? Math.abs((ticks[1] ?? 0) - (ticks[0] ?? 0)) : 1;
  return step === 0 || !Number.isFinite(step)
    ? 0
    : Math.max(0, -Math.floor(Math.log10(step) + 1e-9));
}
export function segments(plan, pick) {
  return plan.map((step) => ({
    start: Date.parse(step.start),
    end: Date.parse(step.end),
    value: pick(step),
  }));
}
const MINUTE = 60_000;
// One entity's recorded states, oldest first.
export function recordedPoints(states) {
  return (states ?? []).map(({ s, lu }) => {
    const value = Number(s);
    return {
      time: lu * 1000,
      value: s.trim() !== "" && Number.isFinite(value) ? value : null,
    };
  });
}
// Recorded states as means over `width`, each state weighted by how long it
// held. The last state holds until `until`. A slot with less than half of it
// covered by numbers is null, which breaks the line.
export function recordedSegments(points, from, until, width = MINUTE) {
  const result = [];
  let index = 0;
  for (
    let slot = Math.floor(from / width) * width;
    slot < until;
    slot += width
  ) {
    const start = Math.max(slot, from);
    const end = Math.min(slot + width, until);
    // Skip to the state in force when the slot starts.
    while (index + 1 < points.length && points[index + 1].time <= start) {
      index++;
    }
    let sum = 0;
    let covered = 0;
    for (let at = index; at < points.length && points[at].time < end; at++) {
      const point = points[at];
      const held =
        Math.min(points[at + 1]?.time ?? until, end) -
        Math.max(point.time, start);
      if (point.value === null || held <= 0) {
        continue;
      }
      sum += point.value * held;
      covered += held;
    }
    result.push({
      start,
      end,
      value: covered > 0 && covered >= (end - start) / 2 ? sum / covered : null,
    });
  }
  return result;
}
// Price points clipped to the plan window. A missing end means the point lasts
// until the next one starts, or one quarter hour for the last point.
export function priceSegments(prices, windowStart, windowEnd) {
  const result = [];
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
export function adjustment(offset) {
  return offset === null ? null : 0 - offset;
}
// The mean of the segments' values, each weighted by how long it lasts, or
// null without any. Prices may come per hour or per quarter, so a plain
// mean would count an hour as much as a quarter.
export function timeWeightedMean(items) {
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
export function definedValues(items) {
  const values = [];
  for (const item of items) {
    if (item.value !== null && Number.isFinite(item.value)) {
      values.push(item.value);
    }
  }
  return values;
}
// A step line: flat across each segment, vertical between them, broken at gaps.
export function stepPath(items, x, y) {
  let path = "";
  let previousEnd;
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
export function stepArea(items, x, y, baseline) {
  const base = y(baseline).toFixed(1);
  let path = "";
  let previousEnd;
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
export function linePath(items, x, y) {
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
// The area between two midpoint lines over the same steps, one closed shape
// per run of steps where both have a value. Draws how far apart they are.
export function gapArea(upper, lower, x, y) {
  let path = "";
  let run = [];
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
export function segmentAt(items, time) {
  return items.find((item) => item.start <= time && time < item.end);
}
// Whole hours inside the window, every `every` hours.
export function hourTicks(start, end, every) {
  const hour = 60 * 60 * 1000;
  const ticks = [];
  const first = Math.ceil(start / hour) * hour;
  for (let tick = first; tick <= end; tick += hour) {
    if (new Date(tick).getHours() % every === 0) {
      ticks.push(tick);
    }
  }
  return ticks;
}
const HOUR = 3_600_000;
function iso(time) {
  return new Date(time).toISOString();
}
// History for the `pastHours` before the plan starts, then the plan. History
// is clipped so it never overlaps the plan.
export function timeline(history, plan, lead, pastHours) {
  const now = Date.parse(plan[0]?.start ?? "");
  const from = now - pastHours * HOUR;
  const steps = [];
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
    });
  }
  return steps;
}
