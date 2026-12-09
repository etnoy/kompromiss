# 8. Checking that the heat pump follows

- Status: Accepted
- Date: 2026-12-09

## Context

Kompromiss only changes what the heat pump reads. Whether it acts on that, and whether the value arrives, has to be checked from the supply water and from the outdoor temperature the heat pump reports.

## Decision

The supply check compares the smoothed supply with what the heat pump aims for (its reported setpoint, or the heat curve for the temperature sent) within a tolerance, waits before a verdict and requires a new verdict to hold before it replaces the old. Readings far above the curve count as hot water. The reported check compares the heat pump's reading with what was sent.

The details, by the code they apply to:

### `custom_components/kompromiss/services/reported.py`

- `TOLERANCE`: How far the heat pump's reading may be from what was sent, in °C. The device has coarse resistance steps and the heat pump rounds.
- `PERSIST`: How long a difference must last before it is reported, in seconds.
- `ReportedStatus` › `WAITING`: Nothing to compare with yet, or a difference too recent to judge.
- `__init__` › `entity_id`: The sensor with the heat pump's reading, or None for no check.

### `custom_components/kompromiss/services/supply.py`

- `LAG`: How quickly the heat pump reaches a new supply temperature, in seconds.
- `TOLERANCE`: How far the smoothed supply may be from the heat curve and still count as following it, in °C. Heat curves are rarely exact and supply sensors sit on the pipe, so a few degrees is normal.
- `SETTLE`: How long to watch before giving a verdict, in seconds.
- `PERSIST`: How long a new verdict must hold before it replaces the old one, in seconds. Defrosts take 5 to 10 minutes.
- `TREND`: How far back to look for the supply moving towards the temperature sent, in seconds, and how far it must have moved in that time, in °C.
- `HOT_WATER_MARGIN`: A reading this much warmer than what the heat pump aims for is not space heating: hot water through a sensor before the diverter valve.
- `FIT_ROWS`: A heat curve fitted to the reported setpoint needs this many quarter hours, and what the heat pump was told must span this many degrees, before the slope means anything.
- `Interval` › `supply`: Mean measured supply while the heat pump heated the house, in °C. None without such readings.
- `Interval` › `plausible`: Whether every reading looked like space heating.
- `Interval` › `hot_water`: Share of the time covered that went to hot water, from 0 to 1. None without readings.
- `SupplyStatus` › `CATCHING_UP`: Outside the band, but moving towards the temperature Kompromiss sent.
- `__init__` › `curve`: Slope and intercept of the heat pump's heat curve.
- `reset` › `_expected`: The supply the heat pump aims for: its reported setpoint, or without one, the heat curve for the temperature sent.
- `reset` › `_computed`: The heat curve for the temperature sent and for the real outdoor temperature.
- `reset` › `_from_setpoint`: Whether the last update had a reported setpoint.
- `reset` › `_candidate`: The verdict right now, since when it has held, and the last verdict that held long enough to report.
- `reset` › `_history`: Times, smoothed supply readings and heat curve values for the real outdoor temperature, from just before TREND ago until now.
- `reset` › `_latest_hot`: Whether the latest reading was hot water, until the next one.
- `reset` › `_supply_integral`: The interval since the last take_interval(): the measured supply integrated over the time it heated the house, how long that was, how long went to hot water instead, and whether every reading looked like space heating.
- `update` › `reset`: Without readings there is nothing to compare; start over once the sensor reports again.
- In `_catching_up`: After a long gap between readings, judge the rate, not the total.
- In `_verdict`: With a setpoint, the heat pump can reach its target and still aim for the wrong outdoor temperature.
- In `_verdict`: With a setpoint that shows the heat pump acts on what was sent, a supply near the heat curve for the real outdoor temperature is one that falls short of its target, not one that ignores its input.

## Consequences

Defrosts, hot water and coarse devices do not raise false alarms. Verdicts arrive minutes late by design.
