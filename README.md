<img src="https://raw.githubusercontent.com/etnoy/kompromiss/main/graphics/icon-1000.png" alt="https://github.com/etnoy/kompromiss" width="200"/>

**kompromiss** *(noun)* - the Swedish word for compromise and similar to **kompressor**, the Swedish word for compressor that drives our heat pumps. Heating a house will always be a compromise between comfort, cost and environmental impact, hence the name. 

The [documentation site](https://kompromiss-docs.jogenfors.workers.dev/) covers installation, the panel, the dashboard and how the house model works.

---

# Warning

Kompromiss is experimental and you use it at your own risk. An incorrect setup can damage your heat pump or your house.

Your heating will also depend on Home Assistant and on the device that feeds the heat pump. Kompromiss sends the real outdoor temperature when it has no plan and when Home Assistant shuts down cleanly, but it cannot do anything if Home Assistant crashes or the device loses its connection. Find out what your device does then, and keep an eye on the indoor temperature.

# Features
Kompromiss plans the heating hours ahead with model predictive control, and steers the heat pump by changing the outdoor temperature it reads.

* One slider from comfort to savings. At comfort the plan holds the target and ignores prices. Towards savings it lets the house swing around the target within the allowed range, warmer ahead of dear hours and cooler through them, so it heats when electricity is cheap. The average stays at the target: the slider trades steadiness for price, not warmth
* Learns the house from its history, so there are no thermal properties to enter. The model starts from a typical house with radiators or floor heating and refits every six hours to up to a month of history. A fit is used only if it forecasts the indoor temperature better than the typical house
* Earns its control. At first the plan may send at most 6 °C from the real outdoor temperature. The range grows as its six-hour forecasts beat assuming nothing changes, and shrinks again if the last day's forecasts stop doing so. While there is little to learn from, it nudges the heat up and down a few degrees for a few hours at a time. The forecast view says what it waits for, and Settings, House model lists each step with how far it has come and, where time alone settles it, how long is left. Turn off "Grow into control" under Settings, Planner to give the plan the whole range at once
* Tracks warming the model does not explain, such as sun, people or an open window, with a Kalman filter on the indoor readings. What it has learned survives restarts. "Forget and start over" under Settings, House model clears it
* Plans around electricity prices from the official Nord Pool or Tibber integration, or any sensor with today's and tomorrow's prices in its attributes (Nordpool from HACS, Energi Data Service, ENTSO-e and similar). Prices per hour or quarter hour, per kWh or MWh, in any currency all work. With fewer than eight hours of prices, the plan aims for comfort alone. Heat at warm supply water counts as dearer, since the heat pump makes less heat per kWh then
* Follows the median of one or more indoor sensors. With three or more, one room warmed by the sun or a fire cannot move it. `sensor.kompromiss_indoor_temperature` shows the median, with each reading in its `sensors` attribute and any more than 1.5 °C off in `outliers`
* Keeps every room above the lowest allowed. When one stays below it for 30 minutes, Kompromiss stops holding back heat until every room is 0.3 °C above it again. `binary_sensor.kompromiss_room_below_lowest_allowed` is on meanwhile, with the rooms in its `rooms` attribute. An indoor sensor that stops reporting for 30 minutes shows up in Repairs
* A supply water sensor is optional but recommended. The model learns the heat pump's real curve from it, so a heat curve setting that is off does not overheat the house. Supply far above what the heat pump aims for is taken as hot water
* Never sends colder than where the heat curve reaches the warmest supply water (55 °C by default), so the plan does not count on the electric add-on heater. Set the heat curve's slope and value at 0 °C to match the heat pump
* An optional heating setpoint sensor tells a heat pump at its limit from one that ignores the sent temperature
* Sets a number entity, such as an Ohmigo Ohm on WiFi, after every plan and every 60 seconds, so the Ohmigo's safety timer runs out only if Home Assistant stops sending. Without a plan, and when Home Assistant shuts down, it sends the real outdoor temperature
* Optionally reads the outdoor temperature the heat pump reports and warns when it stays more than 1 °C off for 10 minutes

# Roadmap ideas
* Easy for developers to add their own control algorithms

# Requirements
* Home Assistant 2026.1 or newer
* HACS
* A device in place of the heat pump's outdoor sensor that shows up as a number entity, such as an Ohmigo Ohm on WiFi
* An outdoor temperature sensor and one or more indoor temperature sensors
* For price planning: the official Nord Pool or Tibber integration, or a price sensor

# Installation
* Add the repository to HACS and download the integration
* Add the integration to Home Assistant
* Open Kompromiss from its page under Settings, Devices & services, and choose your sensors
* Watch the plan for a while. When you trust it, choose your device under Settings, Heat pump input

# Admin panel
The panel opens from the integration's page under Settings, Devices & services. It has no sidebar entry. The forecast view shows the plan: the expected indoor temperature, the temperature sent to the heat pump, the heat, and prices. Left of now it shows what happened, with the measured indoor temperature next to what a plan made one, three or six hours earlier expected. Plans made while paused are left out. A month of history is kept in Home Assistant's `.storage` folder.

# Dashboard
* `sensor.kompromiss_status` is Active, Planning only (no device chosen), Paused, Waiting, Not set up or Error. Its `reason` attribute names the cause, such as `error_output_unavailable`, and `detail` holds any error text. `note` is `no_prices` while prices are missing
* `sensor.kompromiss_summary` says the same in a sentence, in English or Swedish
* `switch.kompromiss_enabled` pauses Kompromiss. While off, the heat pump gets the real outdoor temperature. The switch survives restarts

Kompromiss has its own card. Look for it in the card picker, or add it in YAML:

```yaml
type: custom:kompromiss-card
# Optional: the card's name, how many hours of the plan to show (1 to 48),
# and how many hours before now to show (0 to 12).
title: Kompromiss
hours: 12
history_hours: 3
```

The card shows the heating adjustment, the outdoor and sent temperatures, the indoor temperature against the target, and small charts of the plan and the price. It reads from `kompromiss/overview`, the one websocket command open to users who are not admins. That command is read-only and sends nothing the entities and the price source do not already show. Refresh the browser once after installing or updating.

Or build an overview from Home Assistant's own cards:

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
Download diagnostics from the menu (⋮) on Kompromiss's page under Settings, Devices & services. The file holds:

* every setting with its default and range
* the status, faults and Repairs issues
* what the panel shows now
* what was learned: the house's four rates and what they mean, the supply curve and its source, the filter's estimates and the trust the forecasts earned
* the last 48 hours of history with the 1, 3 and 6 hour forecasts, and the whole month as compact columns. `scripts/replay.py` fits the house to such a file outside Home Assistant
* with a heating setpoint sensor, the heat curve fitted to the setpoint
* the state of every entity Kompromiss reads or sets

It starts with a guide to the model and the settings, so you can hand it to an AI assistant as is. It contains your entity IDs and names, but not your location, passwords or tokens.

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
The house is a two-state grey-box model driven by temperatures, not powers: the supply water warms the emitter, the emitter warms the rooms, the rooms lose to the outdoors, and a disturbance in K/h stands for everything else. Kompromiss fits its four rates by maximum a posteriori estimation: the Kalman filter's innovation likelihood over the history plus a log-normal prior around a typical house, searched with Nelder–Mead in log-rate space. Each plan is a convex quadratic program, built once with CasADi and solved with OSQP in a worker thread, with IPOPT as the fallback. Feedback from experts in this field is welcome.

The default time step is 15 minutes, and a new plan is made every step. Sensor changes in between update the readings. They plan sooner only when they change what to do: readings run out or come back, or a room turns too cold or warm again.

# Credits
The inspiration from this tool comes from the Ngenic Tune commercial product as well as [PumpSteer](https://github.com/JohanAlvedal/PumpSteer) by Johan Älvedal.