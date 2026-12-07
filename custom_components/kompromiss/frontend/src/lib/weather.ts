// Weather entities the plan can follow. Kompromiss asks for the hourly
// forecast, so only entities that offer one are offered.

// WeatherEntityFeature.FORECAST_HOURLY in Home Assistant.
const FORECAST_HOURLY = 2;

// The part of an entity's state the check reads. Home Assistant's entity
// picker passes the whole state to its filter.
export interface EntityState {
  attributes: { supported_features?: number };
}

export function hasHourlyForecast(state: EntityState) {
  const features = state.attributes.supported_features ?? 0;

  return Number.isSafeInteger(features) && (features & FORECAST_HOURLY) !== 0;
}
