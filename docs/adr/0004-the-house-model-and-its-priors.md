# 4. The house model and its priors

- Status: Accepted
- Date: 2026-12-09

## Context

The plan needs a model of how the supply water warms the emitter (radiators or a floor slab), how the emitter warms the room and how the room loses heat outdoors. No sensor measures the emitter.

## Decision

The house is a small linear model with four rates. Its prior has two parts, a typical house with radiators and one with floor heating, and fits move it only as far as the data supports. Kompromiss learns which kind of house it has from the history. The user does not choose. The electricity a kWh of heat takes follows the supply temperature, and hot water runs are modelled as time the emitter gets no water.

The details, by the code they apply to:

### `custom_components/kompromiss/regulator/efficiency.py`

- `COLD_SIDE`: Where electricity per heat would fall to zero: the cold side of the lift.
- `REFERENCE_SUPPLY`: Supply temperature at which a kWh of heat counts as a kWh, as before. With power sensors the shape and scale are fitted instead (see ADR 0021).
- `LOWEST_SUPPLY`: Supply temperatures the model is used for. A heat curve that leaves this range is held at its edges, so no setting can make heat free or the cost explode.

### `custom_components/kompromiss/regulator/hot_water.py`

- `SHARE_HOURS`: How slowly the share of time that goes to hot water is learned, in hours: a day, so it covers the showers of a whole day.
- `SHARE_LIMIT`: The most of the time the plan expects hot water to take, as a share.
- `RUN_HOURS`: How long a run is taken to last until one has been seen, in hours, and about how many of the latest runs the learned length is the mean of.
- `hot_water_rate` › `settled`: The emitter's height above the room, per degree of supply above it: where heating settles, and at the start of each run.
- `__init__` › `_current`: How long the run going on has lasted so far, in hours.

### `custom_components/kompromiss/regulator/house.py`

- `LOWEST_RATE`: Rates the fit may choose from, per hour. Wider than any house, narrow enough that a fit on poor data cannot run off to something unphysical.
- `HouseParameters` › `water`: How fast the heating water moves the emitter towards the supply.
- `HouseParameters` › `emitter_room`: How fast the room moves the emitter towards it.
- `HouseParameters` › `room_emitter`: How fast the emitter moves the room towards it.
- `HouseParameters` › `room_outdoor`: How fast the outdoors moves the room towards it.
- `from_dict` › `PRIORS`: What a house with each kind of emitter typically looks like. Radiators: about 1 MJ/K of water and steel, warmed by some 800 W/K of flow and giving off about 250 W/K; a house of 20 MJ/K losing 200 W/K. One degree of supply then moves the room about half a degree in the long run. Floor heating: a slab of about 35 MJ/K (10 cm of concrete over 150 m²), warmed by some 800 W/K from its pipes, giving 1600 W/K to a room of 10 MJ/K that loses 200 W/K. The slab takes many hours to follow, and moves the room about three quarters of a degree per degree.
- `from_dict` › `HEATING`: The kinds of heating there is a prior for. Until a fit has chosen one, the plan assumes radiators: the faster house, which reacts to the plan's mistakes within hours.
- `from_dict` › `PRIOR_SPREAD`: How far from the prior a house is expected to be: a standard deviation of the natural logarithm of each rate, so 0.7 is about a factor of two.
- `prior_penalty`: A mixture of the two typical houses, equally likely: near one of them it is that one's log-normal penalty, so a fit is never pulled towards a house halfway between a slab and radiators.
- `nearest_heating`: Which typical house fitted rates are closest to, for when no forecast could tell them apart.

### `custom_components/kompromiss/regulator/model.py`

- `cost_to_go` › `system`: vec(ad' P ad) = (ad' kron ad') vec(P) with column-major vec.

## Consequences

Fits stay within physical bounds even on poor data. A house with floor heating is planned as one with radiators for its first day, until the first fit has history to tell them apart.
