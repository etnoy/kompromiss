export const SPEND_BINS = 24;

export const SAME_SHARE = 0.005;

export const FULL_DAY_HOURS = 24;

export const LABEL_ROOM = 15;

export interface MeteredQuarter {
  price: number;
  energy: number;
}

export interface PriceBin {
  from: number;
  to: number;
  energy: number;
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

export function priceBins(
  quarters: ReadonlyArray<MeteredQuarter>,
  count = SPEND_BINS,
) {
  if (quarters.length === 0) {
    return null;
  }

  const prices = quarters.map((quarter) => quarter.price);
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const span = high - low;

  if (!(span > 1e-9)) {
    return null;
  }

  const width = span / count;
  const energy = Array.from({ length: count }, () => 0);

  for (const quarter of quarters) {
    const index = Math.min(
      count - 1,
      Math.floor((quarter.price - low) / width),
    );

    energy[index] = (energy[index] ?? 0) + Math.max(quarter.energy, 0);
  }

  const most = Math.max(...energy);

  const bins: Array<PriceBin> = energy.map((used, index) => ({
    from: low + index * width,
    to: low + (index + 1) * width,
    energy: used,
    height: most > 0 ? used / most : 0,
  }));

  return {
    low,
    high,
    bins,
    at: (price: number) =>
      Math.min(100, Math.max(0, ((price - low) / span) * 100)),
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
