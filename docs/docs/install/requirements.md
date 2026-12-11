---
title: Requirements
description: What Kompromiss needs before you install it.
---

# Requirements

You must have these items:

- A heater or heat pump that works against an outdoor temperature sensor
- Home Assistant 2026.1 or newer. We test all releases against the last 12 months, beyond that you are on your own
- A 64-bit machine, such as a Raspberry Pi 4 or an x86-64 computer. We test Home Assistant OS on both
- A hardware device installed between the outdoor temperature sensor and the heater. We suggest the OhmonwifiG2 (link coming soon)
- One or more outdoor temperature sensors
- One or more indoor temperature sensors

## Optional sensors

The above items are the bare minimum to make Kompromiss work. It will attempt to regulate the heater to keep the indoor temperature as stable as possible.

But Kompromiss can do so much more.

An electric price integration such as NordPool or Tibber lets us optimize against cost.

If you have several indoor temperature sensors in different rooms, that can be used to keep the temperature even more stable since it won't be skewed by one room having sunlight while the others don't. Spread the sensors out as much as possible.

A power sensor, like the Shelly 3EM, can measure the power drawn by the heater

Switches or binary sensors that show when the electric add-on heater runs, one per stage, let Kompromiss learn the heat and the power of the add-on

A sensor for the compressor lets Kompromiss learn how much of the heat stops when the compressor stops. It can be on/off, or the compressor's speed in %, Hz or rpm

The more information about the heat pump the better. Internal heat curve, forward water temperature, return water temperature all validate the thermal model and make it more accurate.
