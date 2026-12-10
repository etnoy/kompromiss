# 12. History and judging forecasts

- Status: Accepted
- Date: 2026-12-09

## Context

Confidence and the panel's look back need what was measured and what each plan forecast, stored compactly.

## Decision

History is kept in quarter-hour buckets for 30 days, with values averaged over time. Carried-out plans are kept for a week and judged at 1, 3 and 6 hours ahead, against assuming nothing changes over the same hours. Writes are batched.

The details, by the code they apply to:

### `custom_components/kompromiss/history.py`

- `BUCKET`: One bucket per quarter hour, the same resolution as the plan and the prices.
- `PLAN_RETENTION`: How far back carried-out plans are kept, to judge their forecasts.
- `LEADS`: Lead times, in hours, that forecasts are compared at.
- `SAVE_DELAY`: Writes are gathered for this long; Home Assistant flushes them on shutdown.
- `_MEANS`: The averaged quantities, in the order rows list them.
- `_SUPPLY`: Averaged over time: [sum of value times seconds, seconds].
- `_STATUSES`: Check verdicts: every one seen in the bucket, in the order first seen.
- `Sample` › `told`: The temperature the heat pump was told.
- `Sample` › `heat`: The heat the model expects for that, in percent of what holds the target at the outdoor temperature then.
- `Sample` › `reported`: The outdoor temperature the heat pump says it reads.
- `Sample` › `emitter`: The filter's estimate of the emitter (radiators or floor slab).
- `Sample` › `disturbance`: The filter's estimate of the disturbance, in K/h.
- `Sample` › `supply_status`: Verdicts of the supply and reported checks.
- `__init__` › `_buckets`: Bucket start -> quantity -> [sum, count], plus "paused".
- `__init__` › `_plans`: Carried-out plans, oldest first: (made_at, time_step, indoor).
- `__init__` › `_held`: The last reading of each quantity averaged over time, and since when it has held.
- `record` › `needed`: A lead can fall up to one bucket after the plan was made.
- `_hold` › `since`: Never further back than the history reaches.
- `_prune` › `keep_from`: Plans are kept a lead longer than the forecasts that are judged.
- In `predicted`: Past the end of the plan.
- In `rows`: The readings held now count up to now.
- `accuracy` › `paired`: Forecast and no-change errors for the rows that have both, so skill compares the two on the same hours.

## Consequences

A restart loses at most a few minutes of history. Forecast skill compares like with like.
