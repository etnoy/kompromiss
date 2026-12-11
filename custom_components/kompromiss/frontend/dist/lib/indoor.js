// Generated from custom_components/kompromiss/frontend/src/lib/indoor.ts by pnpm run build. Do not edit.
export const NEAR_MINIMUM = 1;
export const COLD_ROOM_RECOVERY = 0.3;
export function median(values) {
  if (values.length === 0) {
    return null;
  }
  const sorted = values.toSorted((a, b) => a - b);
  const half = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 1
    ? (sorted[half] ?? null)
    : ((sorted[half - 1] ?? 0) + (sorted[half] ?? 0)) / 2;
}
export function vote(sensors) {
  return {
    middle: median(sensors.flatMap((sensor) => sensor.value ?? [])),
    readings: sensors,
  };
}
export function nearMinimum(readings, minimum) {
  return (
    minimum !== null &&
    readings.some(
      (reading) =>
        reading.value !== null && reading.value <= minimum + NEAR_MINIMUM,
    )
  );
}
export function scale(readings, middle, limits = []) {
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
export function joinSensors(entityIds) {
  return [...new Set(entityIds.filter((entityId) => entityId !== ""))].join(
    ",",
  );
}
export function splitSensors(text) {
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
export function outlier(value, middle) {
  if (value === null) {
    return null;
  }
  if (value - middle > OUTLIER_DISTANCE) {
    return "warmer";
  }
  return middle - value > OUTLIER_DISTANCE ? "colder" : null;
}
