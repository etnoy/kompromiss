---
title: Dashboard
description: Kompromiss entities, its dashboard card and an overview built from Home Assistant's own cards.
---

# Dashboard

## Entities

- `sensor.kompromiss_status` is Active, Planning only (no device chosen), Paused, Waiting, Not set up or Error. Its `reason` attribute names the cause, such as `error_output_unavailable`, and `detail` holds any error text. `note` is `no_prices` while prices are missing.
- `sensor.kompromiss_summary` says the same in a sentence, in English or Swedish.
- `switch.kompromiss_enabled` pauses Kompromiss. While off, the heat pump gets the real outdoor temperature. The switch survives restarts.
- `sensor.kompromiss_indoor_temperature` is the median of the indoor sensors. See [Indoor sensors](how-it-works.md#indoor-sensors).
- `binary_sensor.kompromiss_room_below_lowest_allowed` is on while a room is held below the lowest allowed. See [The lowest allowed temperature](how-it-works.md#the-lowest-allowed-temperature).

## The Kompromiss card

Kompromiss has its own card. Look for it in the card picker, or add it in YAML:

```yaml
type: custom:kompromiss-card
# Optional: the card's name, how many hours of the plan to show (1 to 48),
# and how many hours before now to show (0 to 12).
title: Kompromiss
hours: 12
history_hours: 3
```

The card shows the heating adjustment, the outdoor and sent temperatures, the indoor temperature against the target, and small charts of the plan and the price.

It reads from `kompromiss/overview`, the one websocket command open to users who are not admins. That command is read-only and sends nothing the entities and the price source do not already show.

Refresh the browser once after installing or updating.

## Built from Home Assistant's cards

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
