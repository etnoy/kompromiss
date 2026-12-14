// Generated from custom_components/kompromiss/frontend/src/lib/spend.ts by pnpm run build. Do not edit.
export const SPEND_BINS = 36;
export const SPEND_TICKS = 8;
export const MAX_BINS = 60;
export const BIN_PIXELS = 28;
export const TICK_PIXELS = 72;
export const TIP_GAP = 12;
export const SAME_SHARE = 0.005;
export const LABEL_ROOM = 15;
export function direction(saved, flatCost) {
  const scale = Math.abs(flatCost);
  if (scale > 0 && Math.abs(saved) / scale < SAME_SHARE) {
    return "same";
  }
  if (saved === 0) {
    return "same";
  }
  return saved > 0 ? "less" : "more";
}
const NICE = [1, 2, 5];
function isMultiple(value, of) {
  const ratio = value / of;
  return Math.abs(ratio - Math.round(ratio)) < 1e-6;
}
function niceSteps(from) {
  const steps = [];
  let exponent = Math.floor(Math.log10(from));
  while (steps.length < 12) {
    for (const mantissa of NICE) {
      const step = mantissa * 10 ** exponent;
      if (step >= from * (1 - 1e-9)) {
        steps.push(step);
      }
    }
    exponent += 1;
  }
  return steps;
}
export function niceTicks(low, high, count) {
  const range = Math.max(high - low, 1e-9);
  const [step = range] = niceSteps(range / Math.max(count, 1));
  const values = [];
  for (
    let index = Math.floor(low / step + 1e-9);
    index * step < high + step - 1e-9;
    index += 1
  ) {
    values.push(Number((index * step).toPrecision(12)));
  }
  if (values.length === 1) {
    values.push((values[0] ?? 0) + step);
  }
  return { step, values };
}
export function priceDigits(step) {
  return Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));
}
export function priceBins(quarters, count = SPEND_BINS, ticks = SPEND_TICKS) {
  if (quarters.length === 0) {
    return null;
  }
  const prices = quarters.map((quarter) => quarter.price);
  const lowest = Math.min(...prices);
  const highest = Math.max(...prices);
  if (!(highest - lowest > 1e-9)) {
    return null;
  }
  const range = highest - lowest;
  const [step = range] = niceSteps(range / Math.max(ticks, 1));
  const target = Math.max(count, 1);
  let width = step;
  let miss = Infinity;
  for (const candidate of niceSteps(step / 1000)) {
    const bins = Math.ceil(range / candidate);
    if (
      candidate > step * (1 + 1e-9) ||
      !isMultiple(step, candidate) ||
      bins > MAX_BINS
    ) {
      continue;
    }
    const distance = Math.abs(Math.log(bins / target));
    if (!(distance < miss)) {
      continue;
    }
    miss = distance;
    width = candidate;
  }
  const low = Math.floor(lowest / width + 1e-9) * width;
  const bins = Math.max(1, Math.ceil((highest - low) / width - 1e-9));
  const high = low + bins * width;
  const span = high - low;
  const energy = Array.from({ length: bins }, () => 0);
  const counted = Array.from({ length: bins }, () => 0);
  for (const quarter of quarters) {
    const index = Math.min(
      bins - 1,
      Math.max(0, Math.floor((quarter.price - low) / width + 1e-9)),
    );
    energy[index] = (energy[index] ?? 0) + Math.max(quarter.energy, 0);
    counted[index] = (counted[index] ?? 0) + 1;
  }
  const most = Math.max(...energy);
  const total = energy.reduce((sum, used) => sum + used, 0);
  const at = (price) =>
    Math.min(100, Math.max(0, ((price - low) / span) * 100));
  const marks = [];
  for (
    let index = Math.ceil(low / step - 1e-9);
    index * step <= high + 1e-9;
    index += 1
  ) {
    const price = index * step;
    marks.push({ price, at: at(price) });
  }
  return {
    low,
    high,
    step,
    width,
    bins: energy.map((used, index) => ({
      from: low + index * width,
      to: low + (index + 1) * width,
      energy: used,
      share: total > 0 ? used / total : 0,
      quarters: counted[index] ?? 0,
      height: most > 0 ? used / most : 0,
    })),
    ticks: marks,
    at,
  };
}
export function labelSide(at, other) {
  if (at < LABEL_ROOM) {
    return "right";
  }
  if (at > 100 - LABEL_ROOM) {
    return "left";
  }
  return at < other ? "left" : "right";
}
