const FORECAST_HOURLY = 2;

export interface EntityState {
  attributes: { supported_features?: number };
}

export function hasHourlyForecast(state: EntityState) {
  const features = state.attributes.supported_features ?? 0;

  return Number.isSafeInteger(features) && (features & FORECAST_HOURLY) !== 0;
}
