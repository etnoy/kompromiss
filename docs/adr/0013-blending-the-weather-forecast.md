# 13. Blending the weather forecast

- Status: Accepted
- Date: 2026-12-09

## Context

A weather forecast is for a grid cell, while the outdoor sensor is on one wall of the house. The two rarely agree right now.

## Decision

The plan starts from the sensor, carries the difference into the forecast and lets it fade over a few hours. The forecast is fetched again when the weather entity updates, and only entities with an hourly forecast are offered.

The details, by the code they apply to:

### `custom_components/kompromiss/frontend/src/lib/weather.ts`

- Module: Weather entities the plan can follow. Kompromiss asks for the hourly forecast, so only entities that offer one are offered.
- `FORECAST_HOURLY`: WeatherEntityFeature.FORECAST_HOURLY in Home Assistant.
- `EntityState`: The part of an entity's state the check reads. Home Assistant's entity picker passes the whole state to its filter.

### `custom_components/kompromiss/repositories/weather.py`

- `async_hourly` › `unit`: The action converts to the unit the entity shows, which follows the user's unit system unless they changed it for this entity.

### `custom_components/kompromiss/services/forecast.py`

- `FORECAST_BLEND_TIME`: How fast the plan moves from the outdoor sensor to the forecast, in seconds. The forecast is for a grid cell, the sensor for one wall of the house, so the two rarely agree now. Their difference now is carried into the plan and fades with this time constant: right away the plan trusts the sensor, a few hours out mostly the forecast.
- `__init__` › `fetched_at`: Unix time of the last forecast fetched; None fetches on the next plan.

## Consequences

Without a forecast the plan holds today's reading.
