---
title: The house model
description: The grey-box house model, how Kompromiss fits it and how each plan is solved.
---

# The house model

The model of the house is a grey-box model with 2 states. The inputs of the model are temperatures, not power values. The model has these parts:

1. The supply water gives heat to the emitter. The emitter is the radiators or the floor.
2. The emitter gives heat to the rooms.
3. The rooms lose heat to the outdoor air.
4. A disturbance in K/h is all other effects, for example the sun, persons or an open window.

## How Kompromiss fits the model

Kompromiss fits the 4 rates of the model with maximum a posteriori estimation. The objective has 2 parts:

- the innovation likelihood of the Kalman filter over the history
- a log-normal prior around a typical house

A Nelder–Mead search finds the rates in log-rate space.

Kompromiss starts from a typical house with radiators or floor heating. Every 6 hours, it fits the model again to a maximum of 1 month of history. It uses the new rates only if their forecast of the indoor temperature is better than the forecast of the typical house.

## How Kompromiss solves the plan

Each plan is a convex quadratic program. Kompromiss builds the program one time with CasADi. The program is solved in a worker thread. The plan for comfort alone gets a short try with OSQP, then IPOPT. The plan with prices goes to IPOPT. If IPOPT cannot solve a plan, Kompromiss gives OSQP more time.

The default time step is 15 minutes. Kompromiss makes a new plan at each step. Refer to [When Kompromiss makes a plan](../usage/how-it-works.md#when-kompromiss-makes-a-plan).

We want feedback from experts in this field. Open an issue or a discussion on [GitHub](https://github.com/etnoy/kompromiss).
