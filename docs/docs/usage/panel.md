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

Below the chart, the view shows each indoor sensor against the median that the plan follows. "Learned thermal model" comes last. Refer to [Indoor sensors](how-it-works.md#indoor-sensors) and [How the plan gets more control](how-it-works.md#how-the-plan-gets-more-control).

Kompromiss keeps 1 month of history in the `.storage` folder of Home Assistant, and the cost of each day for 3 years.

If there is a problem, an orange box below the headline tells what is wrong and what to do. Examples are a device that is unavailable, a missing sensor, missing prices, or a heat pump that does not follow the simulated temperature. The same problems show in Settings, Repairs when they continue. The panel does not show problems while Home Assistant starts or stops.

At the bottom, the view shows when Kompromiss last made the plan, how long the calculation took and when the next plan is due.

## Cost

With power sensors and prices, the Cost view shows what heating cost for one day, week or month. The arrows step back to earlier periods. Today is shown first, and it changes with each quarter hour.

![The cost of one day: heating cost 8.78 SEK, or 24 %, less than if the same amount of electricity had been used evenly over the day. Above the line, the price of each quarter hour; below it, the electricity used. Quarter hours cheaper than the average are green and dearer ones are olive](/img/screenshots/cost-day.png)

For each quarter hour, Kompromiss multiplies the energy that the power sensors measured by the price of that quarter hour, and adds the results. It compares the sum with what the same amount of electricity would have cost used evenly over each day, every quarter hour at its own price. That comes to the day's energy times the average price of its quarter hours. Kompromiss moves heat within a day, not between days, so a cold week with high prices does not count against it. The difference is the saving, in money and in percent. It is what the timing saved. Kompromiss does not guess how much electricity the house would have used without it.

The day view puts the price of each quarter hour above a line and the electricity used below it. Green quarter hours are cheaper than the day's average, olive ones are dearer. When the heating works, the long bars below the line are green.

![The cost of one month: one column per day, with a bar from the cheapest to the dearest quarter hour, a dotted mark at the day's average and a dot at the price paid, and below them the electricity used at each price](/img/screenshots/cost-month.png)

The week and month views show a column for each day. The bar goes from the cheapest to the dearest quarter hour of the day, the dotted mark is the day's average, and the dot is the average price paid. A green dot is below the average and an olive dot above it. Select a day to open it. Below the columns, a histogram shows how much electricity the heat pump used at each price.

The energy comes from the statistics that the Home Assistant recorder keeps for the power sensors, so the last 7 days are complete as soon as the sensors are chosen, if the recorder has kept them that long. Quarter hours without a power reading or a price are left out, and the view says when a day or a period is not complete. Kompromiss keeps the quarter hours for 30 days. For older days it keeps only the totals, so their day view has no chart and the histogram of a month covers only the days that still have quarter hours.

For a graph of the saving in a dashboard, refer to [The saving over time](dashboard.md#the-saving-over-time).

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
