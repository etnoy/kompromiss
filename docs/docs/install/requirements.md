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

The temperature sensors and the device can use °C, °F or K. The panel shows °C.

Kompromiss takes the place of the outdoor sensor that the heat curve reads. On some air-to-water heat pumps, that sensor sits in the outdoor unit and also tells the heat pump when to defrost. Do not put the device in front of such a sensor. If the heat pump has an input for a separate outdoor sensor for the heat curve, use that input.

## Other controllers

Kompromiss must be the only function that moves the heat curve. We recommend that you turn off these functions:

- The influence of the heat pump's room sensor on the heat curve
- The heat pump's own control by electricity price
- Other products that simulate the outdoor temperature

Two controllers that both change the supply temperature work against each other. Kompromiss then also learns a house that is not there.

## Optional sensors

The above items are the bare minimum to make Kompromiss work. It will attempt to regulate the heater to keep the indoor temperature as stable as possible.

But Kompromiss can do so much more.

An electric price integration such as NordPool or Tibber lets us optimize against cost.

If you have several indoor temperature sensors in different rooms, that can be used to keep the temperature even more stable since it won't be skewed by one room having sunlight while the others don't. Spread the sensors out as much as possible.

A power sensor, like the Shelly 3EM, can measure the power drawn by the heater. It must measure the whole heat pump, with its electric add-on heater. If the add-on heater has its own supply that the sensor does not measure, Kompromiss cannot learn what the add-on costs.

A temperature sensor in the hot water tank tells Kompromiss when the heat pump makes hot water. We recommend it together with a power sensor. Hot water takes more power than heating. Without this sensor or a supply water sensor, Kompromiss can take that power for the add-on heater.

Switches or binary sensors that show when the electric add-on heater runs, one per stage, let Kompromiss learn the heat and the power of the add-on. Without them, Kompromiss looks for the add-on heater in the readings of the power sensor.

A sensor for the compressor lets Kompromiss learn how much of the heat stops when the compressor stops. It can be on/off, or the compressor's speed in %, Hz or rpm

The more information about the heat pump the better. Internal heat curve, forward water temperature, return water temperature all validate the thermal model and make it more accurate.
