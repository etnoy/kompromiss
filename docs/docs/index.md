---
sidebar_label: Introduction
slug: /
title: Kompromiss
description: Kompromiss plans a heat pump's hours ahead in Home Assistant and moves heat to cheap hours.
---

# Kompromiss

Kompromiss is an integration for Home Assistant. It makes a plan for the heat pump for the subsequent hours. It uses model predictive control to make the plan. Kompromiss sends the plan to the heat pump as an outdoor temperature.

In Swedish, **kompromiss** means compromise. The word is almost the same as **kompressor**, the Swedish word for compressor. The compressor drives the heat pump. The heat for a house is always a compromise between comfort, cost and the environment. That is the origin of the name.

:::warning[Caution]

Kompromiss is experimental. Use it at your own risk. An incorrect configuration can cause damage to your heat pump or to your house.

Your heat also depends on Home Assistant and on the device that sends the temperature to the heat pump. Kompromiss sends the real outdoor temperature when it has no plan. It also sends the real outdoor temperature when Home Assistant stops normally. If Home Assistant crashes, Kompromiss cannot send a temperature. If the device loses its connection, Kompromiss also cannot send a temperature. Find out what your device does in these conditions. Monitor the indoor temperature.

:::

## What Kompromiss does

- A slider sets the balance between comfort and savings. At comfort, the plan keeps the target temperature and ignores prices. Toward savings, the house gets warmer before expensive hours and cooler during them. The average temperature stays at the target.
- Kompromiss learns the house from its history. You do not enter thermal data.
- At the start, the plan can change the outdoor temperature by a small range only. The range increases when the forecasts of the plan are correct.
- Kompromiss uses electricity prices from Nord Pool, Tibber or a price sensor with the prices for today and tomorrow.
- Kompromiss keeps each room above the lowest allowed temperature.

[How it works](usage/how-it-works.md) gives more data about each item.

## Where to go from here

- [Requirements](install/requirements.md)
- [Installation](install/installation.md)
- [The admin panel](usage/panel.md) and [the dashboard card](usage/dashboard.md)
- [Diagnostics](usage/diagnostics.md), if there is a problem
- [The house model](reference/model.md), for the technical details
- [Kompromiss on GitHub](https://github.com/etnoy/kompromiss)

## Credits

Two products gave the idea for Kompromiss: Ngenic Tune, a commercial product, and [PumpSteer](https://github.com/JohanAlvedal/PumpSteer) by Johan Älvedal.
