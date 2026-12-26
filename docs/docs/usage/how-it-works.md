---
title: How it works
description: How Kompromiss plans, learns the house, earns control and handles prices and sensors.
---

# How it works

Kompromiss makes a heat plan for the subsequent hours. It uses model predictive control to make the plan. Kompromiss sends the heat pump an outdoor temperature in place of the real one. This value is the simulated temperature. When the simulated temperature is colder, the heat pump makes more heat. When it is warmer, the heat pump makes less heat.

## Comfort or savings

A slider sets the balance between comfort and savings.

![The Comfort settings: target 21.5 °C, lowest allowed 19.5 °C, highest allowed 23 °C, and the slider at 60 % towards savings](/img/screenshots/comfort.png)

- At comfort, the plan keeps the target temperature and ignores prices.
- Toward savings, the indoor temperature can move around the target, in the allowed range. The house gets warmer before expensive hours and cooler during them, so the heat pump uses more electricity when the price is low.

At all positions of the slider, the plan asks for supply water that is as warm, on average over the plan, as in the plan for comfort. Thus a plan cannot save by asking for less heat. It only moves heat between hours, so the indoor temperature stays near the target on average. Toward savings, the plan moves more heat, and the changes around the target become larger.

Each quarter of the slider adds a comparable part of the saving. In a simulation of two winter weeks with Swedish spot prices, a house with radiators paid approximately 1 %, 2 %, 4 % and 5 % less for the electricity of the heat pump at 25, 50, 75 and 100 than with the heat pump alone. A house with floor heating paid approximately 3 %, 6 %, 8 % and 10 % less. These are simulated results. Your house and your prices will give different numbers. Toward savings, the indoor temperature can go near the lowest and the highest allowed temperature, but the plan keeps a small margin from both.

## How Kompromiss learns the house

Kompromiss learns the house from its history. You do not enter thermal data. You also do not tell Kompromiss if the house has radiators or floor heating. Every 6 hours, Kompromiss fits the model again to a maximum of 1 month of history. It compares a typical house with radiators and a typical house with floor heating, and the one with the better forecast of the indoor temperature tells the type of heating. It uses the new model only if its forecast is better than the forecast of that typical house. If the model in use forecasts worse than the typical house, Kompromiss goes back to the typical house. A good forecast is not sufficient on its own. The plan heats more when the room gets colder, and this can make it look as if the heat hardly affects the room. Thus Kompromiss uses a model that is far from both typical houses only if the history clearly supports it. Until the first fit, after approximately 1 day of history, Kompromiss uses the typical house with radiators.

Kompromiss also uses a Kalman filter on the indoor temperatures. The filter finds temperature changes that the model does not explain, for example from the sun, from persons or from an open window.

A house can also gain and lose heat in the same way each day, for example when persons cook in the evening or when the house goes quiet at night. Every 6 hours, Kompromiss looks for such a daily pattern in the history. It uses the pattern only if the pattern makes the forecasts better on days that were not used to find it. This needs at least 5 days of history. The plan then heats before the hours when the house usually gets colder. If there is no clear pattern, the plan works as before. The plan can use the pattern well only if the model knows how strongly the heat pump warms the house.

Kompromiss keeps the data that it learned after a restart. To delete this data, use "Forget and start over" in Settings, House model.

[The house model](../reference/model.md) gives the details of the model and how Kompromiss fits it.

## How the plan gets more control

At the start, the simulated temperature can be a maximum of 6 °C from the real outdoor temperature. The range increases when the 6-hour forecasts are better than a forecast with no change. The range decreases again if the forecasts of the last day are not better. When Kompromiss has little data, it moves the simulated temperature up and down by some degrees, for some hours at a time.

The forecast view shows what Kompromiss waits for. "Learned thermal model", below the forecast, lists the time constants that Kompromiss found and its confidence, then each step and its progress. For a step that only needs time, it also shows the time that is left.

![Learned thermal model: time constants of 0.5 hours for the heating system and 92 hours for the rooms, and the steps towards full confidence](/img/screenshots/learned.png)

To give the plan the full range immediately, turn off "Grow into control" in Settings, Planner.

## Electricity prices

Kompromiss uses electricity prices to make the plan. [Requirements](../install/requirements.md#optional-sensors) lists the price integrations.

If Kompromiss has prices for less than 8 hours, the plan keeps the target temperature and ignores prices. In the plan, heat at a high supply water temperature costs more. The reason is that the heat pump then makes less heat for each kWh.

If the price source fails, for example when Tibber does not answer, Kompromiss keeps the prices it already has and tries again every 5 minutes. The panel shows the error at once, and after 30 minutes an issue shows in Repairs.

## Indoor sensors

Kompromiss uses the median of one or more indoor sensors. With 3 or more sensors, one room cannot move the median. For example, a room with sun or a fire has no effect.

`sensor.kompromiss_indoor_temperature` shows the median. Its `sensors` attribute shows the temperature of each sensor. Its `outliers` attribute shows each temperature that is more than 1.5 °C from the median.

![Indoor sensors: four rooms between 21.3 and 21.8 °C, and their median, 21.7 °C](/img/screenshots/indoor.png)

## Outdoor sensors

Kompromiss uses the median of one or more outdoor sensors, as for the indoor sensors. With 3 or more sensors, one sensor cannot move the median. For example, a sensor on a wall in the sun has no effect.

`sensor.kompromiss_actual_outdoor_temperature` shows the median. Its `sensors` and `outliers` attributes are the same as for the indoor temperature. With 2 or more outdoor sensors, the panel shows each sensor on one scale. If you set a weather entity, the panel also shows the forecast for the current time.

If an outdoor sensor sends no value for 30 minutes, an issue shows in Repairs. The plan continues with the outdoor sensors that send values.

A sensor can also stop measuring and keep its last value without becoming unavailable. If an outdoor sensor shows exactly the same temperature for 6 hours while most of the other outdoor sensors move by 2 °C or more, an issue shows in Repairs, and the plan leaves that sensor out while other outdoor sensors send values. With only one outdoor sensor, Kompromiss compares it with the weather forecast instead, and the forecast must move by 3 °C. With one outdoor sensor and no weather entity, Kompromiss cannot tell, so it does not check. The issue goes away when the temperature of the sensor changes.

## Weather forecast

With a weather entity, Kompromiss fetches its hourly forecast every 30 minutes and when the entity changes. The plan starts from the measured outdoor temperature and follows the forecast after the first few hours. Without a forecast, the plan assumes the outdoor temperature stays where it is now.

If Kompromiss cannot fetch a forecast for 2 hours, an issue shows in Repairs. If the weather entity gives the same forecast for 24 hours, an issue also shows in Repairs, because its integration has probably stopped fetching new forecasts. Weather services publish new forecasts at least every few hours, so a forecast that does not change for a day is old. Reload the weather integration or restart Home Assistant to clear it.

## The lowest allowed temperature

Kompromiss keeps each room above the lowest allowed temperature. If a room stays below this limit for 30 minutes, Kompromiss stops the reduction of heat. The reduction starts again when each room is 0.3 °C above the limit. During this time, `binary_sensor.kompromiss_room_below_lowest_allowed` is on. Its `rooms` attribute shows the rooms.

If an indoor sensor sends no value for 30 minutes, an issue shows in Repairs.

If an indoor sensor shows exactly the same temperature for 24 hours while most of the other indoor sensors move by 1 °C or more, an issue shows in Repairs. Kompromiss then leaves the sensor out of the median and out of the check against the lowest allowed temperature. Rooms change slowly and many sensors report in steps of 0.1 or 0.5 °C, so a room that is only steady does not cause the issue. With one indoor sensor, Kompromiss cannot tell and does not check. The issue goes away when the temperature of the sensor changes.

## Supply water and the heat curve

A supply water sensor is optional, but we recommend it. The model learns the real curve of the heat pump from this sensor. If the heat curve in Settings is incorrect, the house then does not get too hot. If the supply temperature is much higher than the target of the heat pump, Kompromiss knows that the heat pump makes hot water.

If the heat pump only reports the return water temperature, set the return water sensor. The model then learns from the return water. A supply water sensor gives better forecasts, most of all with floor heating, because the return water changes slowly. If you set both sensors, the model uses the supply water. Kompromiss then uses the return water only to find hot water. If you change one of these sensors, Kompromiss forgets the history of the old sensor.

The simulated temperature is never colder than a limit. At this limit, the heat curve gets to the warmest supply water, 55 °C by default. This limit keeps the plan within the supply temperatures that the heat pump can make. It does not keep the electric add-on heater off. Most heat pumps start the add-on when the compressor alone has not kept up with the heat curve for some time, and that can occur far below the limit. With power sensors, Kompromiss learns when the add-on starts and what it costs, and a plan that weighs prices pays for it. Set the slope of the heat curve and its value at 0 °C to the values of the heat pump.

![The heat curve chart: supply water against outdoor temperature, the range of simulated temperatures, the warmest supply water and the measured supply water](/img/screenshots/heat-curve.png)

A hot water tank sensor is optional. It is a temperature sensor in the hot water tank. While the tank gets warmer, Kompromiss knows that the heat pump makes hot water and does not heat the house. Kompromiss also learns how hot the tank usually gets. While the tank is kept well above that, for example to kill legionella bacteria, Kompromiss also counts that time as hot water. This works with or without a supply water sensor.

Power sensors are optional. Choose one sensor with the electric power of the heat pump, or one sensor per phase, for example the three phases of a Shelly 3EM. Kompromiss adds them up. Every six hours it compares the power with the heat that the model expects. It learns how many watts the heat pump uses and, when the weather has varied enough, how much more electricity a warmer supply or a colder day takes. The plan then prefers to heat when the heat pump works efficiently, also when prices are flat. Kompromiss also reads the highest five minutes of power in each quarter hour from the recorder. Without add-on heater switches, it looks for the electric add-on heater in that power. The add-on counts as found only when its power stands clearly apart from what the compressor draws on its own, with a gap between the two. A compressor that changes its speed has no such gap, and then Kompromiss learns nothing about the add-on from the power. You can turn this search off in the settings. With add-on heater switches, only the switches say when the add-on runs. From the quarter hours with the add-on, Kompromiss learns above which supply temperature the add-on starts to run and how much more power it then draws per degree. A plan that weighs prices pays for that power, so it asks for warm supply water only when the add-on is worth it. Kompromiss keeps this knowledge through mild weather, when the add-on does not run. It forgets it when the add-on stays off in weather where it ran before. The panel shows where the knowledge of the add-on comes from: its entities or the steps in the power. The panel shows the electricity that the plan uses, and what heating cost each day, week and month against each day's average electricity price. Without power sensors, Kompromiss plans as before.

A power meter can stop and keep its last value without becoming unavailable. If the power stays at exactly the same value for an hour while the compressor or the add-on runs, or while the supply water gets 5 °C warmer, an issue shows in Repairs. With one power sensor per phase, each phase is checked on its own too, so one stuck phase is found while the others still move. A phase that reads 0 counts only once it has drawn at least 100 W, so a phase the heat pump does not use is not reported. A meter that gives no reading for an hour while the heat pump runs shows an issue as well. Those hours, and the quarter hour on each side of them, are left out of what heating cost, of the saving and of what Kompromiss learns about the heat pump's electricity use. The Cost view says how many hours were left out and marks them in the day's timeline. After a restart, Kompromiss looks back in its history, so a meter that was already stuck is reported at once.

The supply, return, hot water tank and heating setpoint sensors can also stop and keep their last value. Kompromiss then shows an issue in Repairs, but only when other sensors show that the value should have changed. A supply or return sensor counts as stuck after 2 hours at exactly the same value, at least 5 °C warmer than the rooms, while the compressor or the add-on started and stopped twice and ran for at least 30 minutes. Without a compressor sensor or add-on switches, Kompromiss takes a power more than 500 W above the lowest power as running. Water near room temperature may stand still in the pipes, so it raises no issue. A tank sensor counts as stuck after 24 hours at exactly the same value, at least 10 °C warmer than the rooms, while the heat pump ran, because a warm tank always loses heat. A setpoint sensor is checked only when Kompromiss has learned the heat curve from it. It counts as stuck when it keeps a value that was on the heat curve, while for 30 minutes the heat curve at the outdoor temperature that the heat pump reads lies more than 2 °C above that value, and the setpoint was at least that high in the last two days. The same goes for 2 °C below. A heat pump at its warmest or coldest supply water thus raises no issue. Without a sensor for the outdoor temperature that the heat pump reads, Kompromiss uses the simulated temperature it sends.

Add-on heater switches are optional. Choose the switches or binary sensors that are on while the electric add-on heater of the heat pump runs, one for each stage. Kompromiss counts the stages that are on. Every six hours it learns how many degrees each stage adds to the supply water. The Kalman filter then knows this heat, so it does not take the heat for a warmer house and carry it into the plan. The plan expects no add-on heat ahead. With power sensors, Kompromiss learns the heat pump's electricity without the quarter hours when the add-on ran. It also learns from the power sensors how much power each switch stands for, so the stages do not have to be equal. The panel shows the add-on under "Learned thermal model".

A compressor sensor is optional. Choose a binary sensor or switch that is on while the compressor runs, or a sensor with the compressor's speed in %, Hz or rpm if the heat pump has an inverter. Kompromiss works out how much of each quarter hour the compressor ran. For a speed, it takes a percentage as it is and compares Hz or rpm with the fastest quarter hour in the month. Every six hours it learns how much of the heat stops when the compressor stops. If the heat follows the compressor, the Kalman filter stops counting heat that never came, for example while the heat pump was blocked. The plan expects the compressor to run as much as it did over the last day. Quarter hours with the compressor stopped are left out of the heat curve that Kompromiss learns and out of the heat pump's electricity. The panel shows the compressor under "Learned thermal model".

A compressor sensor can stop and keep its last state without becoming unavailable. With power sensors too, Kompromiss learns from the month what the heat pump draws while the compressor stands still and while it runs at full speed, and then uses the meter to check the sensor. If the meter shows the compressor running for 2 hours in all while the sensor says it is stopped, and the add-on heater cannot explain the power, an issue shows in Repairs. The same goes the other way, when the meter shows the heat pump idle for 2 hours while the sensor says the compressor runs. Kompromiss does not judge the sensor before it has learned these powers, or while the power meter itself is stuck. The issue goes away when the sensor shows a new value.

A heat pump can stop heating by itself, for example because of a fault, or because it goes into summer mode when the simulated temperature is mild. With power sensors or a compressor sensor, and a heat curve learned from a sensor, Kompromiss finds such stops. A stop is at least 3 hours without heat, not counting hot water, while the heat curve asks for water at least 5 °C warmer than the rooms. In those hours the supply water must be more than 3 °C colder than the heat curve asks for, or the power must be below half of what the heat pump usually draws between its runs, which shows that the circulation pump stopped too. Kompromiss leaves the stops out of what it learns about the house, the heat curve and the electricity. With a compressor sensor it keeps them, because it then learns from the compressor when no heat came.

If a stop began while the simulated temperature was 10 °C or more, and at least 2 °C above the real temperature, an issue shows in Repairs. It gives the temperature that the heat pump got when it stopped. Set "Highest simulated temperature" a few degrees below the summer mode limit of the heat pump. The issue goes away when the setting is below the temperature at the stop, or after 7 days without another stop.

A heating setpoint sensor is optional. With this sensor, Kompromiss can tell two conditions apart: the heat pump is at its limit, or the heat pump ignores the simulated temperature. The model also starts each plan from the setpoint, the supply temperature that the heat pump aims for. A heat pump that runs in cycles makes the supply water swing up and down, but its setpoint stays steady. Without a setpoint sensor, the plan starts from the heat curve at the simulated temperature. If you change or remove this sensor, Kompromiss forgets the history of the old sensor and the heat curve that it learned from it.

## The device

Kompromiss sets a number entity, for example an Ohmigo Ohm on WiFi. It sets the entity after each plan and every 60 seconds, so the safety timer of the Ohmigo expires only if the values from Home Assistant stop.

If the number entity does not show the value that Kompromiss sends for 10 minutes, an issue shows in Repairs. This happens when the device hangs: it keeps its old value, and the safety timer does not help because the device itself stopped. Restart the device to clear it.

If you also choose an Active switch, such as the Relay of the Ohmigo, Kompromiss turns it on after each value it sends. The Ohmigo goes to Bypass, where the heat pump reads its own sensor, when it gets no Active command for 15 minutes. When you pause Kompromiss, or when you remove it, Kompromiss turns the relay off. When Home Assistant stops, the relay stays on, and the Ohmigo goes to Bypass by itself if Home Assistant is not back within 15 minutes.

If the Active switch stays off for 10 minutes while Kompromiss turns it on, an issue shows in Repairs. This happens when the device or its relay hangs: Home Assistant accepts the command, but the switch never turns on, and the heat pump reads its own sensor. Restart the device to clear it.

When Kompromiss has no plan, it sends the real outdoor temperature. It also sends the real outdoor temperature when you remove it. When Home Assistant stops or restarts, the heat pump keeps the last value from the plan, so the compressor does not jump during a restart.

Kompromiss can also read the outdoor temperature that the heat pump reports. It gives a warning if this temperature is more than 1 °C from the simulated temperature for 10 minutes. If the two agree, the heat pump gets the plan, and Kompromiss does not check the supply water for this.

Without this reading, Kompromiss uses the supply water to find a heat pump that does not get the plan. A heat pump that starts and stops makes the supply water swing past many temperatures, so Kompromiss looks at the last hours together and not at one moment. It gives a warning when the supply water has followed the heat curve at the real outdoor temperature and not at the simulated one. This takes 6 to 8 hours after a start, and the two temperatures must be far enough apart to give supply water that differs by at least 3 °C. If the heat curve that Kompromiss uses is a few degrees wrong, it can take a day or more. With a heating setpoint sensor, Kompromiss compares the setpoint instead, which takes less than an hour.

## When Kompromiss makes a plan

The default time step is 15 minutes. Kompromiss makes a new plan at each step. When a sensor value changes between two steps, Kompromiss updates its values. It makes a new plan before the next step only if the change has an effect on the plan. These changes have an effect:

- Sensor values become too old, or they come back.
- A room becomes too cold or too warm again.
