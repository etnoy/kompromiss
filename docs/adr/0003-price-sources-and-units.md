# 3. Price sources and units

- Status: Accepted
- Date: 2026-12-09

## Context

Electricity prices come from the official Nord Pool integration, from Tibber, or from any sensor that keeps a list of timed prices in its attributes. The providers differ in units, resolution and in whether they give end times.

## Decision

Prices are normalised to the main currency unit per kWh, in quarter hours. The user always chooses the source. Overlapping points are averaged, and points without an end time last the provider's usual step.

The details, by the code they apply to:

### `custom_components/kompromiss/models.py`

- `PriceProvider` › `NORD_POOL`: The official Nord Pool integration, one source per price area.
- `PriceProvider` › `TIBBER`: The official Tibber integration: the price the home pays, with taxes.
- `PriceProvider` › `SENSOR`: Any sensor that keeps a list of timed prices in its attributes.
- `PriceSource` › `id`: What the price source setting stores: "nordpool:SE3", "tibber" or a sensor's entity ID.
- `PriceSource` › `name`: What the panel shows: the area, the Tibber home or the sensor's name.
- `PriceSource` › `currency`: None when the provider does not say.

### `custom_components/kompromiss/price_data.py`

- `PRICE_LIST_ATTRIBUTES`: Price lists that sensors from price integrations keep in their attributes: raw_today/raw_tomorrow (Nordpool from HACS, Energi Data Service), prices_today/prices_tomorrow/prices (ENTSO-e), today/tomorrow and data (several others). A list of plain numbers has no times and is skipped.
- `_SUBUNITS`: Units of a hundredth, and the currency they usually belong to. Øre is used in both Denmark and Norway, so it needs the currency from somewhere else.
- `PricePoint` › `end`: None when the provider only gives start times.
- `PriceUnit` › `factor`: Multiply by this to get the price per kWh in the main unit, such as SEK.
- In `quarter_hours`: Points that overlap, such as hourly and quarter-hour lists of the same day, are averaged; the quarter only has to be covered once.

### `custom_components/kompromiss/repositories/prices.py`

- `NORD_POOL_AREAS`: The key the official Nord Pool integration stores its price areas under.
- `_PER_MWH`: Nord Pool quotes per MWh; the plan works in kWh.
- In `_async_nord_pool`: A mapping keyed by area: {"SE3": [{start, end, price}, ...]}.
- `_async_tibber` › `homes`: {"prices": {"<home>": [{start_time, price}, ...]}}, with the price per kWh. Kompromiss heats one home, so it takes the first with prices.

## Consequences

Adding a provider means mapping its shape and unit onto a price per kWh. The plan never mixes units or resolutions.
