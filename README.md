<img src="https://raw.githubusercontent.com/etnoy/kompromiss/main/graphics/icon-1000.png" alt="https://github.com/etnoy/kompromiss" width="200"/>

**kompromiss** *(noun)* - the Swedish word for compromise and similar to **kompressor**, the Swedish word for compressor that drives our heat pumps. Heating a house will always be a compromise between comfort, cost and environmental impact, hence the name. 

Kompromiss is a Home Assistant integration that plans your heat pump's next 16 hours. It learns how your house holds heat, reads the electricity prices and the weather forecast, and heats when electricity is cheap while the rooms stay at the temperature you chose. It steers the heat pump through its outdoor sensor input, with a device such as the Ohmigo Ohm on WiFi.

Installation, setup and everything else are on the [documentation site](https://kompromiss-docs.jogenfors.workers.dev/).

# Warning

Kompromiss is experimental and you use it at your own risk. An incorrect setup can damage your heat pump or your house.

Your heating will also depend on Home Assistant being up and running. Make sure you implement failsafes that keep the house warm even if your computer has a hiccup!

# Features

## One slider from comfort to savings
If you used Ngenic Tune, the slider will feel familiar. At comfort, Kompromiss holds your target and ignores prices. Towards savings, it lets the house run a little warmer before expensive hours and a little cooler through them. The average stays at your target, so the money saved comes from when the heat pump runs, not from a colder house.

![The Comfort settings: target 21.5 °C, lowest allowed 19.5 °C, highest allowed 23 °C, and the comfort or savings slider at 60 % towards savings](https://raw.githubusercontent.com/etnoy/kompromiss/main/docs/static/img/screenshots/comfort.png)

## It plans hours ahead
Kompromiss does not sort hours into cheap and expensive, instead it works out the cheapest way through the next 16 hours, from a model of your house, the prices and the weather forecast. Because it knows how long your house holds heat, it heats ahead of a price peak by as much as the peak needs. Heat at warm supply water counts as dearer in the plan, since the heat pump makes less heat per kWh then.

Prices come from the official Nord Pool or Tibber integration, or any sensor with today's and tomorrow's prices, hourly or quarter-hourly, in any currency.

![The forecast view: the last 24 hours and a 16-hour plan for the simulated temperature, the indoor temperature, the supply water, the power and the electricity price](https://raw.githubusercontent.com/etnoy/kompromiss/main/docs/static/img/screenshots/forecast.png)

## It adapts to your house
Kompromiss starts from a typical house model and automatically refits it to your house's history every six hours. It switches to the fitted model only when that forecasts your indoor temperature better than the typical house did. A Kalman filter picks up the warmth the model cannot know about, such as sun, people or an open window.

![Learned thermal model: the time constants of the heating system and the rooms, the confidence and the steps towards it](https://raw.githubusercontent.com/etnoy/kompromiss/main/docs/static/img/screenshots/learned.png)

## It earns control
A new install may move the simulated temperature at most 6 °C from the real one. The range grows as the plan's six-hour forecasts come true and shrinks again if they stop. The panel shows each step and how far it has come.

## The rooms stay warm
* Every room stays above the lowest temperature you allow. If one stays below it for 30 minutes, Kompromiss stops holding back heat until all rooms have recovered
* It follows the median of your indoor sensors, so one room in the sun or by the fireplace does not steer the heating
* The plan never relies on the electric add-on heater. The simulated temperature stays above the point where your heat curve reaches its warmest supply water

![Indoor sensors: four rooms and the median that the plan follows](https://raw.githubusercontent.com/etnoy/kompromiss/main/docs/static/img/screenshots/indoor.png)

## Added closed-loop control helps
The basic scenario only requires an indoor sensor, but if Home Assistant knows the internal state of your heat pump, the control algorithm can be more exact.

* A supply water sensor lets it learn your heat pump's real curve and spot hot water runs, so the plan allows for the heat they take
* A return water sensor works too, for heat pumps that only report the return. With both, it learns from the supply and spots hot water on either pipe
* A heating setpoint sensor tells a heat pump at its limit from one that ignores the simulated temperature
* A sensor in the hot water tank shows when the heat pump makes hot water instead of heating the house, also without water sensors
* Power sensors, such as the three phases of a Shelly 3EM, teach it how much electricity the heat pump really uses in each kind of weather. The plan then heats when the heat pump is most efficient, and the panel shows the saving in money for each day, week and month
* Switches or binary sensors that show when the electric add-on heater runs, one per stage, teach it how much heat the add-on adds and how much power it draws. The house model then does not mistake that heat for the house, and the heat pump's electricity is learned without it
* A compressor sensor, on/off for a compressor that starts and stops or a speed in %, Hz or rpm for one with an inverter, teaches it how much of the heat stops when the compressor does
* The outdoor temperature the heat pump reports lets it warn when the heat pump does not get what was sent

![The cost of one day: heating cost 24 % less than if the same amount of electricity had been used evenly over the day, with the price of each quarter hour above the line and the electricity used below it](https://raw.githubusercontent.com/etnoy/kompromiss/main/docs/static/img/screenshots/cost-day.png)

## A panel you can read
You set Kompromiss up in its own panel, in English or Swedish, without helpers or YAML.

* The forecast chart shows the coming hours: the room temperature, the temperature sent to the heat pump, the heat and the prices. Left of now, it puts the measured room temperature next to what the plan expected one, three and six hours earlier, so you can check the plan before you trust it
* The heat curve chart shows your curve, the range Kompromiss may send and where the supply water actually is
* "Learned thermal model" lists the time constants of your house, how many hours the heating system and the rooms take to settle, and how confident Kompromiss is in its plan
* A dashboard card shows the plan and the prices to everyone in the household

![The dashboard card: the change to the heat, the indoor temperature and the target, and small charts of the plan and the price](https://raw.githubusercontent.com/etnoy/kompromiss/main/docs/static/img/screenshots/card.png)

## When Kompromiss stops
When you pause it, when it has no plan and when Home Assistant shuts down, the heat pump gets the real outdoor temperature and runs on its own heat curve. Kompromiss sends its value every 60 seconds, so a safety timer like the Ohmigo's runs out only if Home Assistant stops sending. With the Ohmigo's relay chosen as the Active switch, Kompromiss turns it on with every value and off when you pause it, so the heat pump then reads its own sensor.

# Get started
You need Home Assistant 2026.1 or newer, HACS, a device in place of the heat pump's outdoor sensor that shows up as a number entity, one or more outdoor temperature sensors and one or more indoor sensors. Follow the [installation guide](https://kompromiss-docs.jogenfors.workers.dev/install/installation). Kompromiss only plans until you choose the device, so you can watch the plan for a few days first.

# Documentation
* [Requirements](https://kompromiss-docs.jogenfors.workers.dev/install/requirements) and [installation](https://kompromiss-docs.jogenfors.workers.dev/install/installation)
* [How it works](https://kompromiss-docs.jogenfors.workers.dev/usage/how-it-works)
* [The admin panel](https://kompromiss-docs.jogenfors.workers.dev/usage/panel), [the dashboard card](https://kompromiss-docs.jogenfors.workers.dev/usage/dashboard) and [diagnostics](https://kompromiss-docs.jogenfors.workers.dev/usage/diagnostics)
* [The house model](https://kompromiss-docs.jogenfors.workers.dev/reference/model) and [supported Home Assistant releases](https://kompromiss-docs.jogenfors.workers.dev/reference/compatibility)
* [Development](https://kompromiss-docs.jogenfors.workers.dev/development)

# Roadmap ideas
* Easy for developers to add their own control algorithms
