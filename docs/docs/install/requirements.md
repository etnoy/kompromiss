---
title: Requirements
description: What Kompromiss needs before you install it.
---

# Requirements

- Home Assistant 2026.1 or newer. See [Compatibility](../reference/compatibility.md) for the tested releases.
- [HACS](https://hacs.xyz/).
- A device in place of the heat pump's outdoor sensor that shows up as a number entity, such as an Ohmigo Ohm on WiFi.
- An outdoor temperature sensor and one or more indoor temperature sensors.
- For price planning: the official Nord Pool or Tibber integration, or a price sensor.

## Optional sensors

- A supply water sensor. It is optional but recommended: the model learns the heat pump's real curve from it, so a heat curve setting that is off does not overheat the house.
- A heating setpoint sensor. It tells a heat pump at its limit from one that ignores the sent temperature.
- The outdoor temperature the heat pump reports. Kompromiss warns when it stays more than 1 °C off for 10 minutes.

## Price sources

Kompromiss reads prices from the official Nord Pool or Tibber integration, or from any sensor with today's and tomorrow's prices in its attributes, such as Nordpool from HACS, Energi Data Service or ENTSO-e. Prices per hour or quarter hour, per kWh or MWh, in any currency all work.

With fewer than eight hours of prices, the plan aims for comfort alone.
