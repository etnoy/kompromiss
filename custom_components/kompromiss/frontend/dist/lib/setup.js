// Generated from custom_components/kompromiss/frontend/src/lib/setup.ts by pnpm run build. Do not edit.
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
function words(sensor) {
  return [sensor.name, sensor.entity_id, sensor.area ?? ""]
    .join(" ")
    .toLocaleLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((word) => word !== "");
}
export function soundsOutdoor(sensor) {
  return words(sensor).some((word) =>
    OUTDOOR_WORDS.some((outdoor) => word.startsWith(outdoor)),
  );
}
export function candidates(sensors, role, search, exclude) {
  const terms = search.toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const matching = sensors.filter((sensor) => {
    if (exclude.includes(sensor.entity_id)) {
      return false;
    }
    const haystack = [sensor.name, sensor.entity_id, sensor.area ?? ""]
      .join(" ")
      .toLocaleLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
  const likely = (sensor) => soundsOutdoor(sensor) === (role === "outdoor");
  return [
    ...matching.filter((sensor) => likely(sensor)),
    ...matching.filter((sensor) => !likely(sensor)),
  ];
}
export function reading(sensor) {
  const value = Number(sensor.state);
  return sensor.state.trim() !== "" && Number.isFinite(value) ? value : null;
}
