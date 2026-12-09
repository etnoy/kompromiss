---
title: Diagnostics
description: What the Kompromiss diagnostics file holds and how to use it.
---

# Diagnostics

Download diagnostics from the menu (⋮) on Kompromiss's page under Settings, Devices & services. The file holds:

- every setting with its default and range
- the status, faults and Repairs issues
- what the panel shows now
- what was learned: the house's four rates and what they mean, the supply curve and its source, the filter's estimates and the trust the forecasts earned
- the last 48 hours of history with the 1, 3 and 6 hour forecasts, and the whole month as compact columns
- with a heating setpoint sensor, the heat curve fitted to the setpoint
- the state of every entity Kompromiss reads or sets

It starts with a guide to the model and the settings, so you can hand it to an AI assistant as is.

:::note[Privacy]

The file contains your entity IDs and names, but not your location, passwords or tokens. Look through it before you share it.

:::

## Replaying a diagnostics file

`scripts/replay.py` in the repository fits the house to a diagnostics file outside Home Assistant.
