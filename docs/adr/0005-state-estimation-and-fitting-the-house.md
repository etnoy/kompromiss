# 5. State estimation and fitting the house

- Status: Accepted
- Date: 2026-12-09

## Context

The emitter temperature and an unexplained disturbance cannot be measured, and the rates of a real house are unknown at first.

## Decision

A Kalman filter tracks room, emitter and disturbance from the indoor readings. A fit searches the house rates by likelihood over the stored history, with the prior as a penalty, and keeps the best of a search from the last result and one from each typical house. The typical house that forecasts the history better names the kind of heating. That search ranks rates by the one-step likelihood, which can be nearly flat where the data cannot tell rates apart; on an underfloor house it is nearly flat between a slow and a fast slab, and the fast slab it prefers forecasts six hours ahead with twice the prior's error. So the rates are chosen by replayed forecasts: a second search starts from whichever of the likelihood search and the prior has the smaller 3 and 6 hour error (never from the rates in use: fit after fit it would otherwise walk them, a little better each time, into a corner such as a slab with no lag that forecasts as well and plans far worse) and minimises that error, over rates whose one-step likelihood is no worse than the prior's (the typical house of that heating), and the fit returns whichever of the likelihood search, the rates in use, the prior and the second search forecasts best at six hours. The plan goes back to the prior when the prior wins or the returned rates do not beat it, so the rates it uses never forecast worse at six hours than the prior on the fit's own data. Quarters that look like hot water count as quarters without heat.

The details, by the code they apply to:

### `custom_components/kompromiss/regulator/identify.py`

- `BURN_IN`: Quarter hours after a restart of the filter whose surprises do not count: the emitter starts as a guess.
- `MINIMUM_HOURS`: Least data worth fitting, in hours of quarters with readings.
- `CONFIDENT_HOURS`: Hours and offset spread for a fit to count as confident.
- `HOT_WATER_MARGIN`: A quarter's supply this far above the supply curve is not space heating: hot water, most likely, through a sensor before the diverter valve. The radiators got no water then, so the quarter counts as one without heat.
- `CURVE_ROWS`: A supply curve fitted to measurements needs this many quarters, spanning this many degrees of told.
- `SEARCH_BUDGET`: How many evaluations the search may spend. The forecast search gets a third of it.
- `REFINE_LEADS`: Lead times, in hours, whose mean absolute errors the forecast search adds up. Three hours as well as six keep it from rates that only happen to land well at one lead.
- `REFINE_STEP`: The forecast search's first step in log rates. It starts at rates that already fit, so it looks closer than the likelihood search.
- `Judged`: A candidate's model, filter run and replayed forecasts at each lead.
- `_refine` › `limit`: The prior's one-step cost. Rates that explain the quarter-to-quarter readings worse than the prior are not taken, however well they happen to forecast; this keeps the forecast search from settling on rates far from any house.
- In `identify`: `chosen` names the rates returned: "search", "start" (the rates in use), "prior" or "refined" (the forecast search). `search_parameters` and `search_skill` keep what the likelihood search found, for diagnostics.
- `SupplyCurve` › `source`: "measured", "setpoint" or "settings": what it was fitted to.
- In `fit_supply_curve`: A curve that does not get warmer as it gets colder outside is not a heat curve; something else went on.
- `Series` › `hot_water`: True where the heat pump made hot water: the emitter got no water.
- `Series` › `restart`: True where the filter has to start over: a gap or missing inputs.
- `Series` › `offset`: What the heat pump was told minus the real outdoor temperature.
- `FilterRun` › `cost`: Negative log likelihood of the readings, without the prior.
- `FilterRun` › `states`: Filtered states after each quarter's reading, NaN where none.
- `run_filter` › `coefficients`: The step's coefficients while heating and while making hot water.
- `run_filter` › `running`: Whether the filter is running; it starts over after a gap.
- `run_filter` › `a00`: transition @ covariance @ transition.T + process noise
- In `objective`: A search from the last result can sit in a poorer valley than one from a typical house, and one from radiators rarely finds its way to a slab; keep the best of them. The last result gets the whole budget, the typical houses half each.
- `_best_heating`: Radiators or floor heating is decided by forecasts, the same yardstick that decides whether fitted rates are used: the typical house with the smaller error 6 hours ahead. Its forecasts are what the fit has to beat, and the plan falls back on it while fitted rates are not used.

### `custom_components/kompromiss/regulator/kalman.py`

- `FilterNoise` › `room`: Standard deviation of each state's random change per square root of an hour: room and emitter in K, disturbance in K/h.
- `FilterNoise` › `reading`: Standard deviation of an indoor reading, in K: the median of sensors that report tenths, plus rooms that move a little apart.
- `FilterNoise` › `untrusted`: How much more the model is distrusted while the heat pump is not heating the way the model assumes.
- `process` › `_START_SPREAD`: How unsure a fresh start is: the room is read, the emitter guessed from the supply, and the disturbance unknown.
- `balanced_emitter` › `START_DISTURBANCE`: The most unexplained warming a start may assume, in K/h either way.
- `__init__` › `innovation`: The last innovation (measured minus predicted room) and its variance, for diagnostics.
- `update` › `keep`: Joseph form keeps the covariance symmetric and positive.

## Consequences

The filter must be restarted after gaps, and its first quarters do not count. The fit's runtime is bounded by a fixed search budget, about twice the budget of one search since there are two typical houses to start from.
