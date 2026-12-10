# 7. Confidence: how far the plan may act

- Status: Accepted
- Date: 2026-12-09

## Context

A plan built on a model that has not yet been checked against the house can do harm. The plan's own forecasts are the measure of how good the model is.

## Decision

Confidence is earned from the mean absolute error of the plan's six-hour forecasts against the comfort margin, from a fit's own forecasts weighted by its confidence, and is capped by the last day's forecasts. The cap falls at once and rises slowly. Before confidence is earned the plan may still move u a fixed distance from the real outdoor temperature.

The details, by the code they apply to:

### `custom_components/kompromiss/learning.py`

- `FIRST_FIT_DELAY`: The first fit waits until Home Assistant has settled after a start.
- `FULL_CONFIDENCE_SHARE`: Mean absolute error six hours ahead that earns full confidence, as a share of the comfort margin (target less the lowest allowed indoor temperature): a quarter, 0.375 °C with 21 and 19.5 °C. Twice that earns none.
- `FULL_CONFIDENCE_COUNT`: How many six-hour forecasts it takes to believe their error.
- `CONFIDENCE_WINDOW_HOURS`: How far back forecasts are judged, and variation is looked for.
- `RECENT_HOURS`: The recent forecasts that cap confidence, and how many of them it takes.
- `CAP_RISE_PER_HOUR`: Most the cap may rise per hour, as a share of full confidence. It falls at once. From none to full takes a day: as long as it takes the forecasts that set the cap low to leave the last day.
- `FIT_CONFIDENCE_SHARE`: How much of the confidence a fit's own forecasts earn counts, by how confident the fit is (high, medium or low).
- `MARGIN_MINIMUM_COUNT`: How many forecasts at the longest lead it takes before their error, rather than mpc.DEFAULT_MARGIN, sets the margin above the lowest allowed and below the highest allowed.
- In `earned`: No margin to miss by: only perfect forecasts would do.
- `__init__` › `_started`: When the fit timers started, which sets when the next fit runs.
- `__init__` › `_cap`: The last day's cap and when it was set, so it rises slowly.

## Consequences

A new installation saves less at first. A bad day lowers what the plan may do at once.
