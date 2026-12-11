export const NEAR_MINIMUM = 1;

export const COLD_ROOM_RECOVERY = 0.3;

export interface IndoorReading {
  entity_id: string;
  name: string | null;
  value: number | null;
  too_cold?: boolean;
}

export function median(values: ReadonlyArray<number>) {
  if (values.length === 0) {
    return null;
  }

  const sorted = values.toSorted((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);

  return sorted.length % 2 === 1
    ? (sorted[half] ?? null)
    : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
}

export function vote(sensors: ReadonlyArray<IndoorReading>) {
  return {
    middle: median(sensors.flatMap((sensor) => sensor.value ?? [])),
    readings: sensors,
  };
}

export function nearMinimum(
  readings: ReadonlyArray<IndoorReading>,
  minimum: number | null,
) {
  return (
    minimum !== null &&
    readings.some(
      (reading) =>
        reading.value !== null && reading.value <= minimum + NEAR_MINIMUM,
    )
  );
}

export interface Scale {
  low: number;
  high: number;
  at: (value: number) => number;
}

export function scale(
  readings: ReadonlyArray<IndoorReading>,
  middle: number,
  limits: ReadonlyArray<number> = [],
): Scale {
  const values = [
    ...readings.flatMap((reading) => reading.value ?? []),
    middle,
    ...limits,
  ];

  const low = Math.floor(Math.min(...values) * 2 - 1) / 2;
  const high = Math.ceil(Math.max(...values) * 2 + 1) / 2;

  return {
    low,
    high,
    at: (value) => ((value - low) / (high - low)) * 100,
  };
}

export function joinSensors(entityIds: ReadonlyArray<string>) {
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

export const OUTLIER_DISTANCE = 1.5;

export function outlier(value: number | null, middle: number) {
  if (value === null) {
    return null;
  }

  if (value - middle > OUTLIER_DISTANCE) {
    return "warmer";
  }

  return middle - value > OUTLIER_DISTANCE ? "colder" : null;
}
