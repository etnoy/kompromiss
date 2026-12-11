---
title: Diagnostics
description: What the Kompromiss diagnostics file holds and how to use it.
---

# Diagnostics

To download the diagnostics, open the menu (⋮) on the Kompromiss page in Settings, Devices & services. The file contains:

- each setting, with its default value and its range
- the status, the malfunctions and the Repairs issues
- the data that the panel shows at this time
- the data that Kompromiss learned:
  - the 4 rates of the house and what they mean
  - the supply curve and its source
  - the estimates of the filter
  - the confidence that the forecasts got
- the history of the last 48 hours, with the forecasts from 1, 3 and 6 hours before
- the history of the full month, in compact columns
- each change that the Home Assistant recorder kept of the sensors, the device and the switch that Kompromiss uses, for as many days as the recorder keeps them (10 by default, at most a month)
- if you have a heating setpoint sensor: the heat curve that Kompromiss fitted to the setpoint
- the state of each entity that Kompromiss reads or sets

The file starts with a guide to the model and the settings, so you can give the file to an AI assistant without changes.

:::note[Privacy]

The file contains the IDs and the names of your entities. It does not contain your location, passwords or tokens. Read the file before you share it.

:::

## Fit the house to a diagnostics file

Use `scripts/replay.py` in the repository to fit the house to a diagnostics file outside Home Assistant.

## Ask your agent

Give the diagnostic file to your agent if you have trouble getting Kompromiss to work right. Usually you'll get good advice, or it will give advice on filing an issue on the Kompromiss github page with relevant information
