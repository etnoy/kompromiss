---
title: How it works
description: How Kompromiss plans, learns the house, earns control and handles prices and sensors.
---

# How it works

Kompromiss plans the heating hours ahead with model predictive control, and steers the heat pump by changing the outdoor temperature it reads. A colder sent temperature makes the heat pump heat more; a warmer one makes it heat less.

## Comfort or savings

One slider runs from comfort to savings. At comfort the plan holds the target and ignores prices. Towards savings it lets the house swing around the target within the allowed range: warmer ahead of dear hours and cooler through them, so it heats when electricity is cheap.

The average stays at the target. The slider trades steadiness for price, not warmth.

## Learning the house

Kompromiss learns the house from its history, so there are no thermal properties to enter. The model starts from a typical house with radiators or floor heating and refits every six hours to up to a month of history. A fit is used only if it forecasts the indoor temperature better than the typical house.

It also tracks warming the model does not explain, such as sun, people or an open window, with a Kalman filter on the indoor readings. What it has learned survives restarts. "Forget and start over" under Settings, House model clears it.

[The house model](../reference/model.md) describes the model and the fit.

## Earning control

At first the plan may send at most 6 °C from the real outdoor temperature. The range grows as its six-hour forecasts beat assuming nothing changes, and shrinks again if the last day's forecasts stop doing so. While there is little to learn from, it nudges the heat up and down a few degrees for a few hours at a time.

The forecast view says what it waits for. Settings, House model lists each step with how far it has come and, where time alone settles it, how long is left.

Turn off "Grow into control" under Settings, Planner to give the plan the whole range at once.

## Electricity prices

Kompromiss plans around electricity prices from the official Nord Pool or Tibber integration, or any sensor with today's and tomorrow's prices in its attributes (Nordpool from HACS, Energi Data Service, ENTSO-e and similar). Prices per hour or quarter hour, per kWh or MWh, in any currency all work.

With fewer than eight hours of prices, the plan aims for comfort alone. Heat at warm supply water counts as dearer, since the heat pump makes less heat per kWh then.

## Indoor sensors

Kompromiss follows the median of one or more indoor sensors. With three or more, one room warmed by the sun or a fire cannot move it. `sensor.kompromiss_indoor_temperature` shows the median, with each reading in its `sensors` attribute and any more than 1.5 °C off in `outliers`.

## The lowest allowed temperature

Kompromiss keeps every room above the lowest allowed. When one stays below it for 30 minutes, Kompromiss stops holding back heat until every room is 0.3 °C above it again. `binary_sensor.kompromiss_room_below_lowest_allowed` is on meanwhile, with the rooms in its `rooms` attribute.

An indoor sensor that stops reporting for 30 minutes shows up in Repairs.

## Supply water and the heat curve

A supply water sensor is optional but recommended. The model learns the heat pump's real curve from it, so a heat curve setting that is off does not overheat the house. Supply far above what the heat pump aims for is taken as hot water.

Kompromiss never sends colder than where the heat curve reaches the warmest supply water (55 °C by default), so the plan does not count on the electric add-on heater. Set the heat curve's slope and value at 0 °C to match the heat pump.

An optional heating setpoint sensor tells a heat pump at its limit from one that ignores the sent temperature.

## Sending to the heat pump

Kompromiss sets a number entity, such as an Ohmigo Ohm on WiFi, after every plan and every 60 seconds, so the Ohmigo's safety timer runs out only if Home Assistant stops sending. Without a plan, and when Home Assistant shuts down, it sends the real outdoor temperature.

It can also read the outdoor temperature the heat pump reports, and warns when it stays more than 1 °C off for 10 minutes.

## When it plans

The default time step is 15 minutes, and a new plan is made every step. Sensor changes in between update the readings. They plan sooner only when they change what to do: readings run out or come back, or a room turns too cold or warm again.
