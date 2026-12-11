---
sidebar_label: Introduction
slug: /
title: Kompromiss
description: Kompromiss plans a heat pump's hours ahead in Home Assistant and moves heat to cheap hours.
---

# Kompromiss

Kompromiss is a Home Assistant integration that smarts up your heater. It will increase indoor comfort by reducing temperature swings and optimize cost control if you have spot electricity pricing. It uses model predictive control to compensate for the thermal inertia of your home.

You control it with a slider where you choose between optimal comfort or optimal price control. Hence the name,  **kompromiss** which is Swedish for compromise. The word also alludes to **compressor**, the central part of a heat pump. While we initially developed the system to run geothermal heat pumps, it is likely to work on a wide range of heaters.

:::warning[Caution]

Kompromiss is experimental. Use it at your own risk. An incorrect configuration can cause damage to your heat pump or to your house.

:::

![The forecast view: the last 24 hours and a 16-hour plan for the outdoor and simulated temperature, the indoor temperature, the supply water, the power and the electricity price](/img/screenshots/forecast.png)

## Features

- An advanced control algorithm based on model predictive control and Kalman filtering
- A slider to choose between your desired balance of cost and savings.
- Automatic adaptation to your home's thermal performance, no need to think about hard-to-estimate numbers
- Supports closed-loop control if Home Asisstant tracks the inner state of your heat pump
- Supports optimization against weather forecasts
- Supports measuring temperature in several rooms to compensate for uneven sun heating, an open window, or a fireplace
- Supports optimization against electricity prices like NordPool and Tibber
- Safety temperatures under which any room is not allowed to go under

[How it works](usage/how-it-works.md) gives more data about each item.

## Where to go from here

- [Requirements](install/requirements.md)
- [Installation](install/installation.md)
- [The admin panel](usage/panel.md) and [the dashboard card](usage/dashboard.md)
- [Diagnostics](usage/diagnostics.md), if there is a problem
- [The house model](reference/model.md), for the technical details
- [Kompromiss on GitHub](https://github.com/etnoy/kompromiss)
