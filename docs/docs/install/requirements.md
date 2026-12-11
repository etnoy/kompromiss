---
title: Requirements
description: What Kompromiss needs before you install it.
---

# Requirements

You must have these items:

- Home Assistant 2026.1 or newer. [Compatibility](../reference/compatibility.md) gives the releases that CI tests.
- [HACS](https://hacs.xyz/).
- A device that replaces the outdoor sensor of the heat pump. The device must show in Home Assistant as a number entity. An example is the Ohmigo Ohm on WiFi.
- One or more outdoor temperature sensors.
- One or more indoor temperature sensors.
- For a plan that uses prices: the official Nord Pool or Tibber integration, or a price sensor.

## Optional sensors

- A supply water sensor. We recommend this sensor. The model learns the real curve of the heat pump from it. If the heat curve in Kompromiss is incorrect, the house then does not get too hot.
- A return water sensor. Many heat pumps report this temperature. If you have no supply water sensor, Kompromiss learns from the return water. If you have both, the model uses the supply water, and the return water helps Kompromiss find hot water.
- A hot water tank sensor. A temperature sensor in the tank tells Kompromiss when the heat pump makes hot water instead of heating the house. It works without a supply or return water sensor.
- Power sensors for the heat pump. One sensor with its electric power, or one per phase from a meter such as a Shelly 3EM. Kompromiss learns how much electricity the heat pump uses for its heat, plans with it, and shows the saving in money.
- A heating setpoint sensor. With this sensor, Kompromiss can tell two conditions apart: the heat pump is at its limit, or the heat pump ignores the simulated temperature. The model also starts each plan from the setpoint, the supply temperature that the heat pump aims for. A heat pump that runs in cycles makes the supply water swing up and down, but its setpoint stays steady. Without a setpoint sensor, the plan starts from the heat curve at the simulated temperature.
- A sensor for the outdoor temperature that the heat pump reports. Kompromiss gives a warning if this temperature is more than 1 °C from the simulated temperature for 10 minutes.

## Price sources

Kompromiss reads prices from these sources:

- The official Nord Pool integration.
- The official Tibber integration.
- A sensor that has the prices for today and tomorrow in its attributes. Examples are Nordpool from HACS, Energi Data Service and ENTSO-e.

The prices can be for each hour or for each quarter hour. They can be per kWh or per MWh, in all currencies.

If Kompromiss has prices for less than 8 hours, the plan keeps the target temperature and ignores prices.
