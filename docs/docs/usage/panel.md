---
title: Admin panel
description: The Kompromiss admin panel, its forecast view and its settings.
---

# Admin panel

The panel opens from the integration's page under Settings, Devices & services. It has no sidebar entry.

## Forecast

The forecast view shows the plan: the expected indoor temperature, the temperature sent to the heat pump, the heat, and prices.

Left of now it shows what happened, with the measured indoor temperature next to what a plan made one, three or six hours earlier expected. Plans made while paused are left out.

A month of history is kept in Home Assistant's `.storage` folder.

## Settings

The settings are grouped as follows.

| Group | What it holds |
| --- | --- |
| Temperature sensors | The outdoor sensor and the indoor sensors. |
| Comfort | The target, the lowest and highest allowed indoor temperature, and the slider from comfort to savings. |
| Electricity price | Whether to plan around electricity prices, and where they come from. |
| Heat pump input | The number entity Kompromiss sets, and optionally the outdoor temperature the heat pump reports. With no entity chosen, Kompromiss only plans. |
| Weather forecast | A weather entity with an hourly forecast, such as Met.no or SMHI. |
| Heat pump | The optional supply water and heating setpoint sensors, the heat curve, the warmest supply water, and the coldest and warmest temperature to send. Copy these from the heat pump's own settings. |
| House model | Floor heating or radiators, and what was learned from the house's history: the rates, how far the plan has earned control, and "Forget and start over". |
| Planner | The steps to plan ahead, the step length, the largest change per step, and "Grow into control". |
