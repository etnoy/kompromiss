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

// A forecast change smaller than this is not worth a sentence.
export const FORECAST_SWING = 2;

export interface ForecastStep {
  start: string;
  // Outdoor temperature the plan expected; absent or null without a forecast.
  outdoor?: number | null;
}

export interface ForecastTrend {
  // Falling or rising when the forecast moves at least FORECAST_SWING from
  // where it starts; the value and start belong to the coldest or warmest
  // step. Steady keeps the starting value.
  kind: "falling" | "rising" | "steady";
  value: number;
  start: string;
}

// Where the forecast goes over the plan: the larger of its fall and rise.
export function forecastTrend(
  plan: readonly ForecastStep[],
  swing = FORECAST_SWING,
): ForecastTrend | null {
  const steps: { start: string; value: number }[] = [];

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
