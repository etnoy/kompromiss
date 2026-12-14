---
title: Admin panel
description: The Kompromiss admin panel, its forecast view and its settings.
---

# Admin panel

Open the panel from the page of the integration in Settings, Devices & services. The panel is not in the sidebar.

## Forecast

![The forecast view: the headline, then charts of the outdoor and simulated temperature, the indoor temperature, the supply water, the power and the price, with the last 24 hours to the left of now and the plan to the right](/img/screenshots/forecast.png)

The forecast view shows the plan:

- the expected indoor temperature
- the simulated temperature
- the supply water temperature
- the power
- the prices

To the left of the current time, the view shows the last 24 hours. It shows the measured indoor temperature and the forecast that plans made 3 hours before. To the right, it shows the full plan, 16 hours with the default settings. The view does not show plans that Kompromiss made while it was paused.

The history of the measured temperatures, the simulated temperature and the measured power comes from the Home Assistant recorder, in steps of 1 minute. If the recorder does not have a sensor, the view shows the mean of each quarter hour. The forecasts and the prices always have steps of a quarter hour.

With power sensors and prices, the view also shows what heating cost over the last 7 days. For each quarter hour, Kompromiss multiplies the energy that the power sensors measured by the price of that quarter hour, and adds the results. It compares the sum with what each day's energy would have cost spread evenly over that day, at the average price of that day's quarter hours. Kompromiss moves heat within a day, not between days, so a cold week with high prices does not count against it. The difference is the saving, in percent. A price histogram shows how much energy the heat pump used at each price, with lines at the daily average price and at the average price paid. The energy comes from the statistics that the Home Assistant recorder keeps for the power sensors, so the week is complete as soon as the sensors are chosen, if the recorder has kept them that long. Quarter hours without a power reading or a price are left out.

![The price histogram: heating cost 6 % less than at each day's average electricity price, with lines at the daily average price and at the average price paid](/img/screenshots/savings.png)

Below the histogram, the view shows each indoor sensor against the median that the plan follows. "Learned thermal model" comes last. Refer to [Indoor sensors](how-it-works.md#indoor-sensors) and [How the plan gets more control](how-it-works.md#how-the-plan-gets-more-control).

Kompromiss keeps 1 month of history in the `.storage` folder of Home Assistant.

If there is a problem, an orange box below the headline tells what is wrong and what to do. Examples are a device that is unavailable, a missing sensor, missing prices, or a heat pump that does not follow the simulated temperature. The same problems show in Settings, Repairs when they continue. The panel does not show problems while Home Assistant starts or stops.

At the bottom, the view shows when Kompromiss last made the plan, how long the calculation took and when the next plan is due.

## Settings

The settings have these groups:

| Group | Contents |
| --- | --- |
| Temperature sensors | The outdoor sensors and the indoor sensors. |
| Comfort | The target temperature. The lowest and the highest allowed indoor temperature. The slider between comfort and savings. |
| Electricity price | An option to use electricity prices in the plan. The source of the prices. |
| Heat pump input | The number entity that Kompromiss sets. An optional sensor for the outdoor temperature that the heat pump reports. If you do not select an entity, Kompromiss only makes plans. |
| Weather forecast | A weather entity with a forecast for each hour, for example Met.no or SMHI. |
| Heat pump | The optional supply water, return water, hot water tank, power and heating setpoint sensors, the add-on heater switches, whether to look for the add-on heater in the power, and the compressor sensor. The heat curve. The warmest supply water. The coldest and the warmest simulated temperature. Copy the values from the settings of the heat pump. |
| House model | "Forget and start over", which drops what Kompromiss learned from the history of the house. The forecast page shows what it learned. |
| Planner | The number of steps in the plan, the step length, the largest change for each step, and "Grow into control". |

![The Comfort group: the target, the lowest and the highest allowed temperature, and the slider between comfort and savings](/img/screenshots/comfort.png)
