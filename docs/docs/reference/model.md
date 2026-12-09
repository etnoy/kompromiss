---
title: The house model
description: The grey-box house model, how Kompromiss fits it and how each plan is solved.
---

# The house model

The house is a two-state grey-box model driven by temperatures, not powers:

1. the supply water warms the emitter (radiators or floor),
2. the emitter warms the rooms,
3. the rooms lose to the outdoors,
4. and a disturbance in K/h stands for everything else, such as sun, people or an open window.

## Fitting the house

Kompromiss fits the model's four rates by maximum a posteriori estimation: the Kalman filter's innovation likelihood over the history plus a log-normal prior around a typical house, searched with Nelder–Mead in log-rate space.

The fit starts from a typical house with radiators or floor heating and is redone every six hours on up to a month of history. A fit is used only if it forecasts the indoor temperature better than the typical house.

## Solving the plan

Each plan is a convex quadratic program, built once with CasADi and solved with OSQP in a worker thread, with IPOPT as the fallback.

The default time step is 15 minutes, and a new plan is made every step. See [When it plans](../usage/how-it-works.md#when-it-plans).

Feedback from experts in this field is welcome. Open an issue or a discussion on [GitHub](https://github.com/etnoy/kompromiss).
