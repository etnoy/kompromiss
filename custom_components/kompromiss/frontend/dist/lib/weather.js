// Generated from custom_components/kompromiss/frontend/src/lib/weather.ts by pnpm run build. Do not edit.
const FORECAST_HOURLY = 2;
export function hasHourlyForecast(state) {
  const features = state.attributes.supported_features ?? 0;
  return Number.isSafeInteger(features) && (features & FORECAST_HOURLY) !== 0;
}
