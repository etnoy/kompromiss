// Choosing the two temperature sensors in the panel. Sensors whose name, ID or
// area sound like outdoors are listed first for the outdoor question and last
// for the indoor one, so the likely answer is near the top of each list.

import type { TemperatureSensor } from "./types.js";

export type Role = "outdoor" | "indoor";

// Word starts, so "ute" finds "utetemperatur" but not "computer".
const OUTDOOR_WORDS = [
  "outdoor",
  "outside",
  "exterior",
  "external",
  "ute",
  "utomhus",
  "garden",
  "trädgård",
  "balcony",
  "balkong",
];

function words(sensor: TemperatureSensor) {
  return [sensor.name, sensor.entity_id, sensor.area ?? ""]
    .join(" ")
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");
}

export function soundsOutdoor(sensor: TemperatureSensor) {
  return words(sensor).some((word) =>
    OUTDOOR_WORDS.some((outdoor) => word.startsWith(outdoor)),
  );
}

// Sensors for one question: the other question's choice is left out, likely
// matches come first, and the search narrows the list by name, ID or area.
export function candidates(
  sensors: readonly TemperatureSensor[],
  role: Role,
  search: string,
  exclude: string | null,
) {
  const terms = search.toLocaleLowerCase().split(/\s+/).filter(Boolean);

  const matching = sensors.filter((sensor) => {
    if (sensor.entity_id === exclude) {
      return false;
    }

    const haystack = [sensor.name, sensor.entity_id, sensor.area ?? ""]
      .join(" ")
      .toLocaleLowerCase();

    return terms.every((term) => haystack.includes(term));
  });

  const likely = (sensor: TemperatureSensor) =>
    soundsOutdoor(sensor) === (role === "outdoor");

  return [
    ...matching.filter((sensor) => likely(sensor)),
    ...matching.filter((sensor) => !likely(sensor)),
  ];
}

// A reading the picker can show as a temperature, or null for states such as
// "unavailable".
export function reading(sensor: TemperatureSensor) {
  const value = Number(sensor.state);

  return sensor.state.trim() !== "" && Number.isFinite(value) ? value : null;
}
