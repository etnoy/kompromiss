---
title: Installation
description: Install Kompromiss from HACS, choose sensors and hand it the heat pump.
---

# Installation

1. Add the repository `https://github.com/etnoy/kompromiss` to HACS as a custom repository and download the integration.
2. Restart Home Assistant, then add the Kompromiss integration under Settings, Devices & services.
3. Open Kompromiss from its page under Settings, Devices & services, and choose your sensors.
4. Watch the plan for a while. When you trust it, choose your device under Settings, Heat pump input.

Until a device is chosen, Kompromiss only plans. `sensor.kompromiss_status` shows _Planning only_ and nothing is sent to the heat pump.

## Before you hand over the heat pump

- Under Settings, Heat pump, copy the heat curve's slope and its value at 0 °C from the heat pump's own settings. Kompromiss never sends colder than where the heat curve reaches the warmest supply water (55 °C by default), so the plan does not count on the electric add-on heater.
- Find out what your device does when it stops hearing from Home Assistant. Kompromiss sets the number entity after every plan and every 60 seconds, so a safety timer such as the Ohmigo's runs out only if Home Assistant stops sending.
- Keep `switch.kompromiss_enabled` within reach. Turning it off pauses Kompromiss and sends the real outdoor temperature.

## Updating

Update from HACS. The dashboard card is cached by the browser, so refresh the browser once after installing or updating.
