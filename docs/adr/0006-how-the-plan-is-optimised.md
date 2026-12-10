# 6. How the plan is optimised

- Status: Accepted
- Date: 2026-12-09

## Context

Kompromiss steers the heat pump by changing the outdoor temperature it is told (u). The plan has to keep the rooms within the comfort band and, with prices, move heat to cheaper hours without making the house colder on average.

## Decision

The plan is a quadratic program. The comfort plan gets a short try with OSQP and then IPOPT; the priced plan goes to IPOPT. OSQP with a long budget is the last resort for both. It is first solved for comfort alone. A priced plan then keeps the comfort plan's mean room temperature, is linearised around the comfort plan and once more around the first priced plan, and only counts price differences. Weights, the band, the margin above the lowest allowed and the ramp limit are fixed constants.

The details, by the code they apply to:

### `custom_components/kompromiss/regulator/mpc.py`

- `IDLE_TOLERANCE`: The weights of the plan's terms are in planner.py. A first step whose supply is within this of the emitter gives no heat.
- `PROBE_WEIGHT`: Pull towards the learning square wave, per K², its amplitude around the real outdoor temperature, in °C, and its period.
- `REFERENCE_DIFFERENCE`: The heat that counts as 100 %: what holds the target with at least this difference to the outdoors, in K, so a mild day does not divide by zero.
- `PRICED_PASSES`: Priced solves: around the comfort plan, then around the first priced plan.
- `CURVE_CORRECTION_HOURS`: How slowly the curve correction follows the supply sensor, in hours, and the most it may shift the curve, in °C. Water this much warmer than the emitter shows the heat pump heats.
- `__init__` › `_filtered_at`: When the filter last took a reading, and the outdoor temperature and told temperature then, held until the next.
- `__init__` › `_fitted`: The house rates the fit found, and the summary of that fit. None until a fit has been applied: the prior is used meanwhile.
- `__init__` › `_heating`: Radiators or floor heating, as the last fit found it: the prior the plan uses while it has no fitted rates. Taken from every fit, also one that is not used, since a day of history already tells a slab from radiators. None until then, which plans as radiators.
- In `restore_learned`: Version 2 was saved while the user chose floor heating or radiators in the settings. That choice becomes the learned kind until the next fit, and rates fitted for the other choice are dropped, as they were then.
- `__init__` › `_curve_correction`: °C the supply sensor shows above the curve, learned between fits.
- `__init__` › `_margin`: The forecast error to plan above the lowest allowed, in K, uncapped.
- `__init__` › `_planners`: The built problems by whether priced and by solver, each with what it was built for.
- `__init__` › `_planning`: Held while a plan is made in a worker thread, so a fit does not change the house halfway through it.
- `apply_fit` › `_curve_correction`: The new curve already holds what the correction learned.
- In `apply_fit`: A fit that chose the prior, or whose rates do not beat it at six hours, puts the prior back even when earlier fitted rates are in use: the fit judged those on the same data. Low confidence only stops new rates from being adopted.
- `apply_fit` › `_filter`: The fit's filter ran over the same history with this model, so its emitter and disturbance replace what the live filter may still hold from an older model.
- `set_confidence` › `_pending_confidence`: A plan is being made with the old confidence; take it after.
- `learning` › `price_share`: How much of the savings slider's weight on prices confidence lets count; at 0 the plan is the comfort plan.
- `_settles_at` › `room`: Too cold to heat: the emitter follows the room.
- In `_solve`: The plan ends aimed at where the house settles with the u that holds the target. Low confidence may keep u from that for now, but it limits the plan, not the heat pump: aimed at where u settles within the authority, the plan would steer the house down to it.
- In `_solve`: Without a weight on prices the plan is the comfort plan: it follows no prices and claims no savings.
- `_solve` › `usage`: Electricity of the comfort plan, the yardstick for savings.
- `_solve` › `mean_prices`: Price differences count (MEAN_SHARE), and the mean room temperature stays the comfort plan's.
- In `_solve`: Electricity is linearized around the comfort plan, then once more around the first priced plan: large moves of heat change the supply temperatures they need, and with them the electricity.
- In `_solve`: The first step gives no heat. Any u that asks for water no warmer than the emitter does that in the model, but a heat pump near that edge may still start, so send the u whose supply sits `IDLE_TOLERANCE` below the emitter. No further: the emitter is an estimate, and a model that has it follow the supply faster than the house does (a floor fitted too fast) lowers it with every cut. Lifted to the warmest the ramp allows, as before December 2026, each plan cut the supply by a whole ramp below that estimate, the next estimate followed it down, and the next lift went higher still: on a simulated underfloor house the told temperature climbed to 14 K above the real one over twelve hours while the room fell from 21.3 to 19.6 °C. The plan's own states never saw the lift, so nothing in the plan pulled it back.
- `_async_plan` › `forecast_model`: The filter knows when hot water was made; the plan expects it.

### `custom_components/kompromiss/regulator/planner.py`

- `BAND_WEIGHT`: Weights, per step, against one K² of distance from the target. Leaving the comfort band, or coming within the margin of its lowest edge: the linear part makes even a small step outside cost more than any saving.
- `MOVE_WEIGHT`: Moving u between steps, per K².
- `IDLE_WEIGHT`: Each degree of supply the plan counts on that the heat pump would not give because it idles. High, so it never stands in for real heat.
- `LIFTED`: Lifts the band and idle limits of the steps after a short plan, in K.
- `PER_STEP`: The inputs with one value per step, padded to the capacity.
- `SOLVERS`: A quadratic program of a few hundred variables. OSQP, through one step of SQP, is exact for it and settles most comfort plans in about 0.05 s on a desktop core, half the time IPOPT takes. IPOPT settles every plan, comfort or priced, in 10 to 25 iterations and about 0.1 s, whatever the prices.
- `SOLVERS` › `quick_osqp`: One SQP step and 1000 OSQP iterations, about 0.07 s. A comfort plan OSQP has not settled by then can take it seconds more, so IPOPT takes over.
- `SOLVERS` › `ipopt`: 100 iterations, four times the most a plan has needed, bound a solve at about 0.8 s on a desktop core.
- `SOLVERS` › `osqp`: 20 SQP steps of up to 20000 OSQP iterations: the last resort, and all there is in a CasADi built without IPOPT.
- `SOLVER_ORDER`: Until December 2026 every plan tried the long OSQP first. It stalls when the price weight is high: at savings 100 in the closed-loop benchmark it did not settle about one priced solve in eight, and each of those ran 25 to 38 s before IPOPT solved the same problem in 0.1 to 0.2 s. A three-week run took 95 to 105 minutes against 7 to 14 at savings 75. OSQP is no faster than IPOPT on a priced plan even when it settles, so priced plans go to IPOPT. The comfort plan has the same tail, more rarely (a comfort solve of 25 s that OSQP did settle), which the short try cuts off. With this order, three-week runs at savings 100 took 11 to 12 minutes, every solve was under 0.25 s and the plans were those of the old order; a plan takes longest, about 1.5 s, when the problems are built.
- `build_planner` › `given`: The inputs of the built function, by name, in the order made.
- `parameter` › `ad`: The house, discretized for one step, and what a deviation from where it settles costs after the plan (model.cost_to_go).
- `parameter` › `planned`: Which steps are planned: 1 for each, and the last one alone.
- `parameter` › `margin`: How far above the lowest allowed temperature the plan keeps its forecast, in K, so a forecast that errs does not leave the room too cold.
- `parameter` › `comfort_room`: The comfort plan's mean room temperature over the planned steps.
- `parameter` › `outside`: What every step pays, planned or not. After the plan these are zero.
- `parameter` › `stage`: What only the planned steps pay.
- `parameter` › `electricity`: Electricity, linearized around the comfort plan: the slope of efficiency times heat in the supply.
- `parameter` › `heat_price`: The mean price taken off per unit of heat rather than per kWh of electricity, once the electricity per heat is fitted to power sensors (see ADR 0021); zero otherwise, and mean_price is zero when it is not.
- In `parameter`: Price may move heat between hours but not take it away: the house keeps the comfort plan's mean, so a saving cannot come from a colder house on average.
- `__init__` › `_missing`: Solvers this CasADi lacks: a build without its plugins.

### `custom_components/kompromiss/regulator/weights.py`

- `LOWEST_AUTHORITY`: How far u may move from the real outdoor temperature with no confidence, and with almost full confidence, in °C. Full confidence lifts the limit. Confidence can stay near 0 for weeks, so the start alone must be enough to move heat between hours; the comfort band, not the authority, keeps the rooms warm meanwhile.
- `DEFAULT_MARGIN`: How far above the lowest allowed temperature the plan keeps the room, in K: before its forecasts have been judged, and at most. The margin also takes no more than this share of the distance from the lowest allowed to the target, so a bad week cannot squeeze the band shut.
- `MEAN_SHARE`: The share of the mean price taken off every price. The priced plan keeps the comfort plan's mean room temperature (see mpc.py), so the house needs about the same heat whatever the plan does; what is left for the whole bill to decide is how much heat the plan leaves stored at its end. Below 1 it pays to end colder, which the next plan never does: each plan warms the house now to make up for it in its mean. In a simulated house over two days of varied prices at slider 50, the daily mean ran 0.12 to 0.15 K above the target at 0 and up to 0.07 K above it at 0.5, against 0.04 K below it at 1. At 1 only price differences count: when heat is used, not how much.

## Consequences

Savings come from when heat is used, not from a colder house. Built problems are reused between plans, so settings that change the problem's shape rebuild it.
