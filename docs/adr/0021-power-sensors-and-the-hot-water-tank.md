# 21. Power sensors and the hot water tank

- Status: Accepted
- Date: 2026-12-10

## Context

The priced plan counted electricity as heat times a guess: the supply temperature over 35 °C. The guess ignores the outdoor temperature, which for an air-to-water heat pump changes the electricity per heat about as much as the supply does, and it has no scale, so savings could only be given as a share. Many owners measure the heat pump's power, often with a three-phase meter such as a Shelly 3EM that reports each phase on its own sensor.

The plan also subtracted the mean price from every kWh of electricity, so that only price differences counted and the plan gained nothing by leaving the house colder at its end. With that subtraction, electricity per heat only weighed where prices differed: a plan could not gain by heating in mild hours rather than cold ones.

Hot water was only recognised from a supply or return reading far above the curve. A sensor in the tank sees it directly, and works without a water sensor.

## Decision

Power sensors are an optional list, added together; a sensor missing its reading makes the sum unknown rather than low. Every 6 hours, with the house fit, the quarter hours with a power reading and no hot water are fitted to power = base + watts × electricity per heat × heat, heat being the model's water rate times how far the supply is above the emitter. Electricity per heat is linear in the supply and outdoor temperatures and 1 at 35 °C supply and 0 °C outdoors. The fit first finds only watts and base with the assumed shape, then the shape as well, and keeps the shape only when it is physical and explains the power clearly better. Without enough readings the assumed shape stays.

Once fitted, the plan takes the mean price off per unit of heat rather than per kWh, at the comfort plan's heat-weighted electricity per heat. Total heat stays neutral, so the plan still gains nothing from the house's state at its end, but heat that takes less electricity is cheaper even at flat prices. Without a fit, the plan is as before. The savings share and amount count heat the priced plan leaves stored beyond the comfort plan's at that same price, as the plan does.

A hot water tank sensor marks hot water while it warms. Its runs count as hot water in the interval between plans, with or without a water sensor, and keep their supply readings out of the space heating mean.

The details, by the code they apply to:

### `custom_components/kompromiss/regulator/efficiency.py`

- `REFERENCE_OUTDOOR`: Outdoor temperature at which electricity per heat is 1 at the reference supply, in °C.
- `COLDEST_OUTDOOR`: Outdoor temperatures the model is used for. Outside them it is held at its edges, like the supply.
- `LOWEST_SHARE`: The least electricity per heat a fitted shape may give anywhere in the range, so no hour becomes free.
- `STEEPEST`: The most electricity per heat may change per K of supply or outdoor temperature. A Carnot-like heat pump changes by about 2 to 3 % per K; ten per cent is far beyond, and only a fit on poor data gets there.
- `MINIMUM_ROWS`: Quarter hours with power, an emitter estimate and no hot water before the fit is tried, and how many of them must heat the house: more than this share of the 95th percentile of heat.
- `SHAPE_SPAN`: The spread, 5th to 95th percentile of the heating quarters, that the supply and the outdoor temperature must each have before their effect is fitted, in K. With less, a shape is a guess at a slope from one point.
- `SHAPE_GAIN`: How much better a fitted shape must explain the power than the assumed shape scaled, as a share of the scaled fit's RMS error.
- `TRIM_SHARE`: The worst-fitting share of quarter hours dropped before each refit, for hot water nobody saw, defrosts and readings across a meter restart.
- `Electricity` › `source`: "assumed" without a fit, "scaled" when only watts and base are fitted, "measured" when the shape is too.
- `Electricity` › `watts`: Power per unit of the model's heat at electricity per heat 1, in W. None without a fit.
- `Electricity` › `base`: Power the heat pump draws whatever the heat, such as its circulation pump and controller, in W.
- In `_points`: Without a water sensor, the supply is the curve for the temperature told.
- In `_shaped`: The shape is judged on the quarter hours the scaled fit kept, so both are compared on the same data.

### `custom_components/kompromiss/regulator/mpc.py`

- `use_power_sensors`: Another meter measures something else: what was fitted to the old one goes. A saved model from before power sensors has none recorded, and keeps what it has.
- `_price_credit`: The mean price taken off per kWh of electricity with the assumed shape, as before, and per unit of heat at the comfort plan's heat-weighted electricity per heat once fitted.
- In `_solve`: Heat the priced plan leaves stored beyond the comfort plan's counts at the price per heat the plan used, so a plan that heats more in mild hours is not shown as dearer for the heat it keeps.

### `custom_components/kompromiss/services/tank.py`

- `WINDOW`: How far back to look for a rise, in seconds, and how much the tank must rise in that time to be heating, in °C. A tank heated by a few kW warms some 20 °C an hour; standing losses cool it by about one, and a tap cools it.
- `QUIET`: How long after its last rise the tank still counts as heating, in seconds. Sensors that report in whole degrees, or are polled every few minutes, go quiet that long while the tank still warms.
- `update` › `_runs`: A run starts at the lowest reading before the rise and ends at the last rise, so the time a quiet sensor still counted as heating is not counted again.

### `custom_components/kompromiss/history.py`

- `SPEND_HOURS`: How far back the measured cost looks. A day holds too few quarter hours at each price for a histogram to show where the heating went; a week fits in the recorder's default ten days of five-minute statistics.
- `metered`: Energy comes from the recorder's statistics where they cover the quarter, since they reach back before the power sensors were chosen here, and otherwise from the power held in the history. Prices always come from the history: they are the prices Kompromiss followed.

### `custom_components/kompromiss/repositories/recorded_power.py`

- `quarter_energy`: A quarter counts only when every sensor has all three five-minute means, so a phase that was not recorded never reads as lower power.

### `custom_components/kompromiss/controller.py`

- In `_forget_replaced`: The first options applied at a start find nothing set yet; they are not a change and forget no history.
- `RECORDED_POWER_INTERVAL`: Recorded power is read again every quarter hour, as quarters complete; the read is a week of five-minute rows per sensor, too much to repeat for every panel update and sensor write.

## Consequences

Owners with a power meter get a plan that weighs the outdoor temperature and the supply by what their heat pump actually draws, and savings and the plan's electricity in money and kWh. The first scaled fit needs about a day of heating; the shape needs weather that varies by a few degrees. Owners without one plan exactly as before. A tank sensor tells hot water from space heating on houses with no water sensor at all.
