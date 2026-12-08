<img src="https://raw.githubusercontent.com/etnoy/kompromiss/main/graphics/icon-1000.png" alt="https://github.com/etnoy/kompromiss" width="200"/>

**kompromiss** *(noun)* - the Swedish word for compromise and similar to **kompressor**, the Swedish word for compressor that drives our heat pumps. Heating a house will always be a compromise between comfort, cost and environmental impact, hence the name. 

---

# Warning

Kompromiss is experimental and you use it at your own risk. An incorrect setup can damage your heat pump or your house.

Your heating will also depend on Home Assistant and on the device that feeds the heat pump. Kompromiss sends the real outdoor temperature when it has no plan and when Home Assistant shuts down cleanly, but it cannot do anything if Home Assistant crashes or the device loses its connection. Find out what your device does then, and keep an eye on the indoor temperature.

# Features
* Sophisticated temperature control thanks to using an Model Predictive Control (MPC) algorithm
* Simulation of outdoor temperature to control heater
* By default: heat regulation in order to stabilize indoor temperature
* If enabled, plans around electricity prices and moves heat to cheap hours. Prices come from a source you choose in the panel: a price area of the official Nord Pool integration, the official Tibber integration, or any sensor that keeps today's and tomorrow's prices in its attributes (Nordpool from HACS, Energi Data Service, ENTSO-e and similar). Kompromiss never picks a source on its own. Prices per hour, half hour or quarter hour all work, in kronor, öre, euro or cents per kWh or MWh: the unit is read from the source and the prices are converted to the currency per kWh. Prices are placed by their timestamps, so a missing hour or the repeated hour when the clocks go back cannot shift them, and the plan never runs on a made-up price for a gap. While prices are missing, or cover fewer than eight hours ahead, the plan aims for comfort alone, as with price planning off, and turns back to prices once the source has them again. The plan prices electricity, not heat: from the heat curve it knows how warm the supply water gets for what it sends, and counts heat made at warm supply water as dearer, since a heat pump makes less heat per kWh of electricity then (about 1.6 times the electricity at 55 °C as at 35 °C)
* One slider from comfort to savings. At comfort the plan holds the target and ignores prices; towards savings it lets the house drift within the allowed range to heat when electricity is cheap, and at the savings end uses that range freely. On a typical day of Nordic prices the middle saves a few percent and the savings end a fifth or more, depending on how slow the house is
* Learns the house instead of asking for it. There is no thermal resistance, thermal mass or heat pump power to enter: the model has two temperatures, the radiators or floor and the rooms, linked by four rates, and starts from a typical house with radiators or with floor heating. Every six hours it fits the rates to up to a month of history, and uses the fit only if it forecasts the indoor temperature better than the typical house. The more history, and the more what the heat pump was told varied, the better the fit
* Earns its control. At first the plan may move what the heat pump is told only a few degrees from the real outdoor temperature. As its own forecasts six hours ahead beat assuming nothing changes, over the last week, that grows, until the plan has the whole range. While it has little to learn from, it nudges the heat up and down a little, a few degrees for a few hours at a time, so the fit gets the data it needs. Turn off "Grow into control" under Settings, Planner to give the plan the whole range at once
* Plans from one or more indoor sensors. With several, it follows their median, so a room warmed by the sun or a fireplace does not turn down the heat for the whole house. With three or more, one odd room cannot move the reading at all. `sensor.kompromiss_indoor_temperature` shows the median, with each sensor's reading in its `sensors` attribute and any more than 1.5 °C from the median in `outliers`
* Keeps every room above the lowest allowed, not only the median. Add only rooms you want warm. When one stays below it for 30 minutes, Kompromiss stops holding back heat, so the heat pump gives at least what its own heat curve gives, until every room is 0.3 °C above it again. It may still boost. `binary_sensor.kompromiss_room_below_lowest_allowed` is on meanwhile, with the rooms in its `rooms` attribute, and Home Assistant shows a notification. An indoor sensor that stops reporting for 30 minutes shows up in Repairs, since its room is no longer watched
* Tracks warming the model does not explain (sun, people, cooking, an open window) with a Kalman filter on the indoor readings, so a model that is a little off does not leave the house off target. It starts by assuming the house is in balance with what the heat pump does on its own. What it has learned is kept over restarts, and a button under Settings, House model in the panel starts over
* Optional supply water sensor, recommended: the model learns from the supply water the heat pump really made, fits the heat pump's curve from it, and between fits corrects the curve by what the sensor shows, so a heat curve setting that is off does not overheat the house. It also checks that the heat pump follows what Kompromiss sends. Supply far above what the heat pump aims for is hot water and is not taken for heat the rooms got
* Knows the warmest supply water the heat pump makes (55 °C by default, under Settings, Heat pump). From the heat curve it works out the outdoor temperature where the curve reaches that, and sends nothing colder, so the plan never counts on heat that only the electric add-on heater, or nothing, would deliver. When it really is colder outside, it may still send the real temperature, so it never gives less heat than the heat pump would on its own. Set the heat curve's slope and its value at 0 °C to match the heat pump for this to be right
* Optional heating setpoint sensor: many heat pumps report the supply temperature they aim for. With it, Kompromiss judges the supply water against that setpoint instead of its own heat curve setting, tells a heat pump at its limit from one that does not get the temperature sent, and shows the setpoint in the supply water chart next to the measured supply and the heat curve
* Sets a number entity, such as an Ohmigo Ohm on WiFi in place of the heat pump's outdoor sensor, after every plan. Without a plan, and when Home Assistant shuts down, it sets the real outdoor temperature instead. It repeats the value every 60 seconds, so the Ohmigo's safety timer (900 seconds by default) runs out only if the commands stop
* Optionally reads the outdoor temperature the heat pump reports and warns when it stays more than 1 °C from what was sent for 10 minutes

# Roadmap ideas
* Easy for developers to add their own control algorithms

# Requirements
* Home Assistant 2026.1 or newer
* A device that stands in for the heat pump's outdoor sensor and shows up in Home Assistant as a number entity, such as an Ohmigo Ohm on WiFi
* HACS
* For price planning: the official Nord Pool or Tibber integration, or a price sensor such as Nordpool from HACS or Energi Data Service
* Outdoor temperature sensor available in HA
* One or more indoor temperature sensors available in HA

# Installation
* Add the repository to HACS
* Download the integration from HACS
* Add the integration to Home Assistant
* Open Kompromiss from the integration's page under Settings, Devices & services, and choose your outdoor sensor and one or more indoor sensors
* Watch the plan for a while. When you trust it, choose your device under Settings, Heat pump input

# Admin panel
Kompromiss adds an admin page that opens from the integration's page under Settings, Devices & services. It has no sidebar entry. The first time it opens, it asks for the outdoor sensor and one or more indoor sensors, listing each sensor with its current reading. With several indoor sensors, the forecast view shows them on one scale with a line at the median the plan follows. Until the first plan is ready, it shows what Kompromiss is still waiting for. The forecast view shows the plan for the coming hours: the indoor temperature it expects, the outdoor temperature it sends to the heat pump next to the measured one, the heat output, and electricity prices when price planning is on. The settings view edits the same options as the integration's configure dialog and checks each value before saving.

The forecast view also looks back. Left of "now", the chart shows the measured indoor temperature next to what a plan made one, three or six hours earlier expected for the same moment, with the difference filled in. The other panels continue to the left as well: what the heat pump was told, the heat the model estimates that gave, the price and the outdoor temperature. Above the chart, one sentence says how far off the forecasts were over the last 24 hours and whether the house tended to end up warmer or colder. It also says how far off assuming the temperature stays put would have been: the forecasts have to beat that to earn the plan more control. Plans made while Kompromiss was paused are left out, because the heat pump never got them. Kompromiss keeps a month of history in Home Assistant's `.storage` folder, so it survives a restart and the house can be fitted to it.

# Dashboard
Three entities tell you what Kompromiss is doing without opening the panel:

* `sensor.kompromiss_status` is one of Active, Planning only (no device chosen), Paused, Waiting, Not set up or Error. Its `reason` attribute names the cause, such as `error_output_unavailable`, `detail` holds the error text when there is one, and `note` is `no_prices` while price control is on but prices are missing and the plan aims for comfort alone. Use it in automations, for example to notify you on Error.
* `sensor.kompromiss_summary` says the same in a sentence, such as "Holding back heating by 13.3 degrees. The heat pump is told it is 19.0 °C outside. It is really 5.7 °C." It follows Home Assistant's language (English or Swedish).
* `switch.kompromiss_enabled` pauses Kompromiss. While it is off, Kompromiss keeps planning, but the heat pump gets the real outdoor temperature and runs on its own heat curve. The switch keeps its position across restarts.

Kompromiss also comes with its own card. Look for Kompromiss in the card picker, or add it in YAML:

```yaml
type: custom:kompromiss-card
# Optional: the card's name, how many hours of the plan to show (1 to 48),
# and how many hours before now to show (0 to 12).
title: Kompromiss
hours: 12
history_hours: 3
```

The card says whether Kompromiss holds back or boosts heating, and by how much. It shows the real outdoor temperature next to the one sent to the heat pump and the indoor temperature against your target. Below that are two small charts: the planned heating adjustment for the next hours, and the electricity price coloured by whether it is above or below the average. To the left of now the adjustment chart shows what was sent, and the card says how close the indoor temperature stayed to the forecast made three hours earlier. Admins also get a link to the panel. To pause Kompromiss, use its switch entity.

The card gets its data from `kompromiss/overview`, the one websocket command that users who are not admins may use. It is read-only and sends only what the entities above and the price source already shows every user: temperatures, the plan, prices and the status. The panel's other commands, which read and change settings, stay admin-only. Refresh the browser once after installing or updating Kompromiss so the card loads.

To build the same overview from Home Assistant's own cards:

```yaml
type: vertical-stack
cards:
  - type: tile
    entity: sensor.kompromiss_status
    name: Kompromiss
  - type: markdown
    content: "{{ states('sensor.kompromiss_summary') }}"
  - type: tile
    entity: switch.kompromiss_enabled
    name: Control the heat pump
```

# Diagnostics
To get help tuning Kompromiss or finding a fault, download its diagnostics: open Kompromiss under Settings, Devices & services, open the menu (⋮) and choose Download diagnostics. The JSON file holds what someone without access to your Home Assistant needs:

* every setting with its default and range, and figures worked out from them, such as where the heat curve reaches the warmest supply water
* the status, current faults and Repairs issues
* what the panel shows now: the plan, the readings, and the supply water and reported temperature checks
* what was learned: the house's four rates and what they mean (how far the rooms follow the supply water, how fast the radiators or floor and the house respond), the supply curve and where it came from, the filter's estimates, the trust the forecasts earned and how far the plan may move the heat pump
* the last 48 hours of history, with the forecasts made 1, 3 and 6 hours ahead and how far off they were against assuming no change, and the whole month as compact columns. `scripts/replay.py` fits the house to such a file outside Home Assistant, to see what Kompromiss would learn from it
* with a heating setpoint sensor, the heat curve fitted to the setpoint the heat pump reported over that history, to compare with the heat curve setting
* the state of every entity Kompromiss reads or sets, and of its own

The file starts with a guide that explains the model, each setting and how to read the rest, so you can hand it as it is to an AI assistant and ask it to suggest better settings or to explain what goes wrong. It contains your entity IDs and names, but not your location or any password or token.

# Compatibility
Kompromiss supports the Home Assistant releases from the last twelve months, currently 2026.1 to 2026.12. CI runs the Python tests against each monthly release, installed from hashed requirements in `scripts/requirements`, and on the oldest Python the newest release accepts. Older releases might work but are not tested.

Each lane keeps Home Assistant's official package constraints for that release. Two kinds of change are made on top:

* Security overrides, listed in the matrix policy in `.github/workflows/check.yml`, raise a vulnerable pin to a fixed release. Only the affected constraint is replaced, and the dependency check allows only those mismatches.
* Compatibility pins hold back an unpinned transitive package that later broke an old release, such as `litellm<1.81` for Home Assistant 2026.1.

Home Assistant 2026.11 replaced pytest-homeassistant-custom-component with its own pytest-homeassistant plugin. Lanes from 2026.11 onwards use the new plugin; the tests run unchanged on both.

Roll the window forward once a month:

```sh
mise run ha:roll 2027.1   # rewrites the matrix, hacs.json, pyproject.toml, uv.lock and lane files
mise run ha:test --lane all
```

# Development
The toolchain is pinned in `mise.toml`: Python, Node 26, pnpm and uv. The newest Home Assistant lane is locked in `uv.lock`.

```sh
mise install
mise run setup       # uv sync and pnpm install
mise run test        # pytest, then the panel tests
mise run lint        # ruff, pylint, ESLint, oxlint and type checks
mise run format
mise run ha:check    # the HA matrix, uv.lock and hacs.json agree
mise run ha:test --lane ha-2026.1.0
```

The panel is written in TypeScript and Svelte with Kumo components and Tailwind. The compiled JavaScript in `custom_components/kompromiss/frontend/dist` is committed, so HACS installs work without a build step. Run `mise run build` before every push; CI fails when `dist` does not match the sources. See the [frontend notes](custom_components/kompromiss/frontend/README.md).

Translations are checked in CI. The integration's `translations/sv.json` and the panel's `frontend/src/lib/i18n/sv.json` must have the same keys and placeholders as their English files, Home Assistant must load every catalog, and every entity needs a translated name. Add new keys to the English file first.

# Technical notes
The house is a two-state grey-box model driven by temperatures, not powers: the supply water warms the emitter, the emitter warms the rooms, the rooms lose to the outdoors, and a disturbance in K/h stands for everything else. Kompromiss fits its four rates by maximum a posteriori estimation: the Kalman filter's innovation likelihood over the history plus a log-normal prior around a typical house, searched with Nelder–Mead in log-rate space. Each plan is a convex quadratic program solved with IPOPT through CasADi. If you are an expert in this field, please give us your feedback.

The default simulation time step is 15 minutes

# Credits
The inspiration from this tool comes from the Ngenic Tune commercial product as well as [PumpSteer](https://github.com/JohanAlvedal/PumpSteer) by Johan Älvedal.