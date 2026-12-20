---
title: Dashboard
description: Kompromiss entities, its dashboard card and an overview built from Home Assistant's own cards.
---

# Dashboard

## Entities

The entity IDs below are for the first Kompromiss. If you have more than one Kompromiss, the entity IDs of the others start with their names. Refer to [More than one heat pump](../install/installation.md#more-than-one-heat-pump).

- `sensor.kompromiss_status` shows the status: Active, Planning only, Paused, Waiting, Not set up or Error. Planning only means that you did not select a device. The `reason` attribute gives the cause, for example `error_output_unavailable`. The `detail` attribute contains the error text, if there is one. The `note` attribute is `no_prices` when there are no prices.
- `sensor.kompromiss_summary` gives the same data in one sentence, in English or Swedish.
- `switch.kompromiss_enabled` pauses Kompromiss. When the switch is off, the heat pump gets the real outdoor temperature. The switch keeps its state after a restart.
- `sensor.kompromiss_indoor_temperature` is the median of the indoor sensors. Refer to [Indoor sensors](how-it-works.md#indoor-sensors).
- `binary_sensor.kompromiss_room_below_lowest_allowed` is on when a room is below the lowest allowed temperature for too long. Refer to [The lowest allowed temperature](how-it-works.md#the-lowest-allowed-temperature).
- `sensor.kompromiss_actual_outdoor_temperature` is the real outdoor temperature, the median of the outdoor sensors. Refer to [Outdoor sensors](how-it-works.md#outdoor-sensors). `sensor.kompromiss_simulated_outdoor_temperature` is the temperature that the heat pump gets. `sensor.kompromiss_temperature_offset` is the difference between the two.
- `sensor.kompromiss_cost_versus_average_price` compares what the heat pump's electricity cost over the last 7 days with what the same amount of electricity would have cost used evenly over each day. A negative value is a saving, and a positive value is an extra cost. For example, -8 % means that the heating cost 8 % less than at even use. The attributes give the hours measured, the energy in kWh, the cost, the cost at even use, and that cost per kWh. The sensor needs power sensors and prices. Hours when the power meter was stuck or gave no reading are left out. The Cost view of the panel measures the same way, by day, week and month, and says how many hours it left out.

`sensor.kompromiss_model_confidence` is the confidence of the learned thermal model, from 0 to 100 %. The panel shows the same score.

The projected indoor temperature, the projected heat, the MPC computation time, the model confidence, the time of the last plan (`sensor.kompromiss_plan_updated`) and the time of the next plan (`sensor.kompromiss_next_plan`) are diagnostic entities. Home Assistant shows them under Diagnostic on the device page.

## The saving over time

With power sensors and prices, Kompromiss also keeps the saving as a long-term statistic in the Home Assistant recorder, named after the Kompromiss with "price timing saving" at the end, in the currency of the prices. It is not an entity. Each hour holds what the timing saved in that hour against even use over the day, the same numbers as the Cost view. The first time, Kompromiss fills in the last 30 days. After that, every quarter hour, it writes the last 7 days again, because new power statistics from the recorder can still change them. Each saving stays in the hour where it happened. A negative hour cost more than the average.

Show it with a statistics graph card. In the card editor, search for "price timing saving". This card shows the saving of each day of the last month:

```yaml
type: statistics-graph
title: Price timing saving
entities:
  - kompromiss:price_timing_saving_<entry id>
chart_type: bar
stat_types:
  - change
period: day
days_to_show: 30
```

Set `period` to `week` or `month` for a bar per week or per month. The statistic ID ends with the entry ID of the Kompromiss in lower case. The diagnostics list it under `spend.statistic_id`.

## The Kompromiss card

Kompromiss has its own card. Find it in the card picker, or add it in YAML:

```yaml
type: custom:kompromiss-card
# Optional: the card's name, how many hours of the plan to show (1 to 48),
# and how many hours before now to show (0 to 12).
title: Kompromiss
hours: 12
history_hours: 3
# Optional: which Kompromiss to show, if you have more than one.
entry_id: 01J0EXAMPLE0ENTRY0ID000000
```

Without `entry_id`, the card shows the first Kompromiss. To find the entry ID, go to Settings, Devices & services, Kompromiss, and select the Kompromiss. The ID is at the end of the address in the browser, after `config_entry=`.

![The Kompromiss card: the change to the heat, the indoor temperature and the target, and small charts of the offset and the price, with 3 hours before now](/img/screenshots/card.png)

The card shows these items:

- the change to the heat
- the outdoor temperature and the simulated temperature
- the indoor temperature and the target
- small charts of the plan and the price

The card reads data from `kompromiss/overview`. This is the only websocket command that users who are not admins can use. The command only reads data. It sends only data that the entities and the price source also show.

After you install or update Kompromiss, refresh the browser one time.

## A card from Home Assistant cards

You can also make an overview from the cards of Home Assistant:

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
