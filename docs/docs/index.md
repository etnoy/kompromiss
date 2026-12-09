---
sidebar_label: Introduction
slug: /
title: Kompromiss
description: Kompromiss plans a heat pump's hours ahead in Home Assistant and moves heat to cheap hours.
---

# Kompromiss

Kompromiss is a Home Assistant integration that plans the heating hours ahead with model predictive control. It steers the heat pump by changing the outdoor temperature it reads.

**kompromiss** _(noun)_: the Swedish word for compromise, and close to **kompressor**, the Swedish word for the compressor that drives our heat pumps. Heating a house is always a compromise between comfort, cost and environmental impact, hence the name.

:::danger[Experimental]

Kompromiss is experimental and you use it at your own risk. An incorrect setup can damage your heat pump or your house.

Your heating will also depend on Home Assistant and on the device that feeds the heat pump. Kompromiss sends the real outdoor temperature when it has no plan and when Home Assistant shuts down cleanly, but it cannot do anything if Home Assistant crashes or the device loses its connection. Find out what your device does then, and keep an eye on the indoor temperature.

:::

## What it does

- One slider from comfort to savings. At comfort the plan holds the target and ignores prices. Towards savings it lets the house swing around the target, warmer ahead of dear hours and cooler through them, while the average stays at the target.
- It learns the house from its history, so there are no thermal properties to enter.
- It earns its control: the plan starts close to the real outdoor temperature and gets more room as its forecasts prove right.
- It plans around electricity prices from Nord Pool, Tibber or any price sensor with today's and tomorrow's prices.
- It keeps every room above the lowest allowed temperature.

[How it works](usage/how-it-works.md) covers each of these in detail.

## Where to go from here

- [Requirements](install/requirements.md)
- [Installation](install/installation.md)
- [The admin panel](usage/panel.md) and [the dashboard card](usage/dashboard.md)
- [Diagnostics](usage/diagnostics.md), when something looks wrong
- [The house model](reference/model.md), for the technical details
- [Kompromiss on GitHub](https://github.com/etnoy/kompromiss)

## Credits

Kompromiss was inspired by the Ngenic Tune commercial product and by [PumpSteer](https://github.com/JohanAlvedal/PumpSteer) by Johan Älvedal.
