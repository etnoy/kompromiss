// Several indoor sensors, and the middle reading Kompromiss plans from. The
// same rules as indoor.py, so the setup preview matches what the plan uses.

// A sensor this far from the middle reading is shown as warmer or colder than
// the rest. Matches OUTLIER_DISTANCE in indoor.py.
export const OUTLIER_DISTANCE = 1.5;

export type Outlier = "warmer" | "colder" | null;

export interface IndoorReading {
  entity_id: string;
  name: string | null;
  value: number | null;
  outlier: Outlier;
}

export function median(values: readonly number[]) {
  if (values.length === 0) {
    return null;
  }

  const sorted = values.toSorted((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1
    ? (sorted[half] ?? null)
    : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
}

export function outlier(value: number | null, middle: number | null): Outlier {
  if (value === null || middle === null) {
    return null;
  }

  if (value - middle > OUTLIER_DISTANCE) {
    return "warmer";
  }

  return middle - value > OUTLIER_DISTANCE ? "colder" : null;
}

// Readings with their outliers marked, for sensors the panel only has
// readings for, such as while choosing them.
export function vote(
  sensors: readonly {
    entity_id: string;
    name: string | null;
    value: number | null;
  }[],
) {
  const middle = median(sensors.flatMap((sensor) => sensor.value ?? []));

  return {
    middle,
    readings: sensors.map((sensor) => ({
      ...sensor,
      outlier: outlier(sensor.value, middle),
    })),
  };
}

export interface Scale {
  low: number;
  high: number;
  // Where a temperature sits, from 0 at low to 100 at high.
  at: (value: number) => number;
}

// One axis for every row, wide enough for each reading and for the band of
// readings close to the middle, with some room at the ends.
export function scale(
  readings: readonly IndoorReading[],
  middle: number,
): Scale {
  const values = readings.flatMap((reading) => reading.value ?? []);

  const low =
    Math.floor(Math.min(...values, middle - OUTLIER_DISTANCE) * 2 - 1) / 2;

  const high =
    Math.ceil(Math.max(...values, middle + OUTLIER_DISTANCE) * 2 + 1) / 2;

  return {
    low,
    high,
    at: (value) => ((value - low) / (high - low)) * 100,
  };
}

// The settings form holds every field as text, so the indoor sensors travel
// through it as one comma-separated string. Entity IDs never contain commas.
export function joinSensors(entityIds: readonly string[]) {
  return [...new Set(entityIds.filter((entityId) => entityId !== ""))].join(
    ",",
  );
}

export function splitSensors(text: string) {
  return [
    ...new Set(
      text
        .split(",")
        .map((entityId) => entityId.trim())
        .filter((entityId) => entityId !== ""),
    ),
  ];
}
