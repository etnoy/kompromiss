// Several indoor sensors, and the middle reading Kompromiss plans from. The
// same rules as indoor.py, so the setup preview matches what the plan uses.

// A room this close to the lowest allowed draws the line at it, so the limit
// shows before a room crosses it.
export const NEAR_MINIMUM = 1;

// A room that was too cold counts as warm again this far above the lowest
// allowed. Matches COLD_ROOM_RECOVERY in indoor.py.
export const COLD_ROOM_RECOVERY = 0.3;

export interface IndoorReading {
  entity_id: string;
  name: string | null;
  value: number | null;
  // Stayed below the lowest allowed for so long that the plan holds back no
  // heat. Only the backend knows; the setup preview leaves it out.
  too_cold?: boolean;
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

// The middle reading of sensors the panel only has readings for, such as
// while choosing them.
export function vote(sensors: readonly IndoorReading[]) {
  return {
    middle: median(sensors.flatMap((sensor) => sensor.value ?? [])),
    readings: sensors,
  };
}

// Whether any room is close enough to the lowest allowed to show it.
export function nearMinimum(
  readings: readonly IndoorReading[],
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
  // Where a temperature sits, from 0 at low to 100 at high.
  at: (value: number) => number;
}

// One axis for every row, wide enough for each reading, the middle and any
// limits drawn on it, with some room at the ends.
export function scale(
  readings: readonly IndoorReading[],
  middle: number,
  limits: readonly number[] = [],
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
