export const SPEND_BINS = 36;

export const SPEND_TICKS = 8;

export const MAX_BINS = 60;

export const BIN_PIXELS = 28;

export const TICK_PIXELS = 72;

export const TIP_GAP = 12;

export const SAME_SHARE = 0.005;

export const LABEL_ROOM = 15;

export interface MeteredQuarter {
  price: number;
  energy: number;
}

export interface PriceBin {
  from: number;
  to: number;
  energy: number;
  share: number;
  quarters: number;
  height: number;
}

export type Direction = "less" | "more" | "same";

export function direction(saved: number, flatCost: number): Direction {
  const scale = Math.abs(flatCost);

  if (scale > 0 && Math.abs(saved) / scale < SAME_SHARE) {
    return "same";
  }

  if (saved === 0) {
    return "same";
  }

  return saved > 0 ? "less" : "more";
}

const NICE = [1, 2, 5] as const;

function isMultiple(value: number, of: number) {
  const ratio = value / of;

  return Math.abs(ratio - Math.round(ratio)) < 1e-6;
}

function niceSteps(from: number) {
  const steps: Array<number> = [];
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

export function niceTicks(low: number, high: number, count: number) {
  const range = high - low > 1e-9 ? high - low : Math.max(Math.abs(high), 1);

  const [step = range] = niceSteps(range / Math.max(count, 1));
  const values: Array<number> = [];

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

export function priceDigits(step: number) {
  return Math.max(0, Math.ceil(-Math.log10(step) - 1e-9));
}

export function priceBins(
  quarters: ReadonlyArray<MeteredQuarter>,
  count = SPEND_BINS,
  ticks = SPEND_TICKS,
) {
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

    if (!isMultiple(step, candidate) || bins > MAX_BINS) {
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

  const at = (price: number) =>
    Math.min(100, Math.max(0, ((price - low) / span) * 100));

  const marks: Array<{ price: number; at: number }> = [];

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
    bins: energy.map((used, index): PriceBin => ({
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

export function labelSide(at: number, other: number): "left" | "right" {
  if (at < LABEL_ROOM) {
    return "right";
  }

  if (at > 100 - LABEL_ROOM) {
    return "left";
  }

  return at < other ? "left" : "right";
}

export function columnAt(
  event: PointerEvent & { currentTarget: HTMLElement },
  count: number,
) {
  const box = event.currentTarget.getBoundingClientRect();
  const share = (event.clientX - box.left) / box.width;

  return share < 0 || share > 1
    ? null
    : Math.min(count - 1, Math.floor(share * count));
}

export function movedTo(key: string, active: number | null, count: number) {
  const last = count - 1;
  const current = active ?? -1;

  switch (key) {
    case "ArrowRight": {
      return Math.min(current + 1, last);
    }

    case "ArrowLeft": {
      return current < 0 ? last : Math.max(current - 1, 0);
    }

    case "Home": {
      return 0;
    }

    case "End": {
      return last;
    }

    case "Escape": {
      return null;
    }
  }
}

export function tipBeside(
  active: number | null,
  count: number,
  width: number,
  tipWidth: number,
) {
  if (active === null) {
    return 0;
  }

  const column = width / count;
  const after = (active + 1) * column + TIP_GAP;

  return after + tipWidth <= width
    ? after
    : Math.max(0, active * column - TIP_GAP - tipWidth);
}
