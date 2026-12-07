// Generated from custom_components/kompromiss/frontend/src/lib/weather.ts by pnpm run build. Do not edit.
// Weather entities the plan can follow. Kompromiss asks for the hourly
// forecast, so only entities that offer one are offered.
// WeatherEntityFeature.FORECAST_HOURLY in Home Assistant.
const FORECAST_HOURLY = 2;
export function hasHourlyForecast(state) {
  const features = state.attributes.supported_features ?? 0;
  return Number.isSafeInteger(features) && (features & FORECAST_HOURLY) !== 0;
}
// A forecast change smaller than this is not worth a sentence.
export const FORECAST_SWING = 2;
// Where the forecast goes over the plan: the larger of its fall and rise.
export function forecastTrend(plan, swing = FORECAST_SWING) {
  const steps = [];
  for (const step of plan) {
    if (step.outdoor !== undefined && step.outdoor !== null) {
      steps.push({ start: step.start, value: step.outdoor });
    }
  }
  const [first] = steps;
  if (!first) {
    return null;
  }
  let low = first;
  let high = first;
  for (const step of steps) {
    if (step.value < low.value) {
      low = step;
    }
    if (step.value > high.value) {
      high = step;
    }
  }
  const fall = first.value - low.value;
  const rise = high.value - first.value;
  if (Math.max(fall, rise) < swing) {
    return { kind: "steady", ...first };
  }
  return fall >= rise
    ? { kind: "falling", ...low }
    : { kind: "rising", ...high };
}
