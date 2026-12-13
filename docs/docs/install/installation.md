---
title: Installation
description: Install Kompromiss from HACS, choose sensors and hand it the heat pump.
---

# Installation

## Install Kompromiss

1. In Marketplace, add `https://github.com/etnoy/kompromiss` as a custom repository.
2. In Marketplace, download the Kompromiss integration.
3. Restart Home Assistant.
4. Go to Settings, Devices & services. Add the Kompromiss integration.
5. Open Kompromiss from its page in Settings, Devices & services.
6. Select your sensors.

![Temperature sensors in Settings: an outdoor sensor and four indoor sensors](/img/screenshots/sensors.png)

Kompromiss now makes plans, but it sends no temperature to the heat pump. `sensor.kompromiss_status` shows _Planning only_ until you select a device.

## Connect the heat pump

1. Look at the plan for some days. Make sure that you trust it.
2. Go to Settings, Heat pump. Copy the slope of the heat curve from the settings of the heat pump.
3. Copy the value of the heat curve at 0 °C from the settings of the heat pump.
4. Find out what your device does when it gets no values from Home Assistant.

:::warning[Caution]

An incorrect plan can cause damage to the heat pump or to the house. Before you select the device, make sure that you can pause Kompromiss quickly. To pause it, turn off `switch.kompromiss_enabled`. The heat pump then gets the real outdoor temperature.

:::

5. Go to Settings, Heat pump input. Select your device.
6. If the device has a relay that switches between the simulated temperature and the real sensor, select it as the Active switch. For the Ohmigo Ohm on WiFi, this is the Relay switch: on is Active, off is Bypass. Kompromiss fills it in when the device has one switch. Kompromiss turns the relay on with every temperature it sends. Without this, the Ohmigo stays in Bypass after its safety timer has expired once. When you pause Kompromiss, the relay turns off and the heat pump reads its own sensor.

The simulated temperature is never colder than a limit. At this limit, the heat curve gets to the warmest supply water, 55 °C by default. This limit keeps the plan within the supply temperatures that the heat pump can make. It does not keep the electric add-on heater off. Refer to [Supply water and the heat curve](../usage/how-it-works.md#supply-water-and-the-heat-curve).

![Heat pump input in Settings: the device, the Active switch and the outdoor temperature that the heat pump reports](/img/screenshots/heat-pump-input.png)

Kompromiss sets the number entity after each plan and every 60 seconds. A safety timer, such as the timer of the Ohmigo, then expires only if the values from Home Assistant stop.

## More than one heat pump

Each Kompromiss controls one heat pump. To control one more heat pump, add the Kompromiss integration again. Kompromiss asks for a name, for example `Attic`. The name is also the name of the device and the start of the entity IDs, for example `sensor.attic_status`. Each Kompromiss has its own sensors, settings, learned model and history.

In the panel, select the Kompromiss in the list at the top.

## Update Kompromiss

1. Update Kompromiss in Marketplace.
2. Refresh the browser one time. The browser keeps an old copy of the dashboard card until you refresh it.
