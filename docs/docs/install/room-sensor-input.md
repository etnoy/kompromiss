---
title: Room sensor input
description: Steer the heat pump through its room sensor input and keep the real outdoor sensor connected.
---

# Room sensor input

:::caution[Experimental]

This mode is new and has not run on a real heat pump yet. It was written for an IVT Greenline HT Plus with a Rego 637. Watch the heat pump closely for the first days.

:::

Kompromiss usually takes the place of the heat pump's outdoor sensor. Many heat pumps also have an input for a room sensor. If you connect the device there instead, the real outdoor sensor stays on the heat pump, and:

- The heat pump always knows the real outdoor temperature. Its own logic, such as summer stop, frost protection and when the add-on heater may start, keeps working, and its display shows the real value.
- If Home Assistant stops, the device's safety value can be the room temperature set on the heat pump. The heat pump then runs on its own heat curve with the real outdoor temperature, and you don't need a relay for that.

Kompromiss still plans in outdoor degrees. Before it sends a value, it turns the planned change into a room temperature:

```
room sent = room temperature set on the heat pump + (simulated − real outdoor) / outdoor degrees per room degree
```

A colder simulated temperature becomes a colder room reading, so the heat pump heats more.

## How much control a room sensor gives

About the room sensor influence setting, the IVT user manual says that "the room sensor only fine-tunes the heat curve". It gives no formula and no limit. The room input may therefore move the heat pump less far than the outdoor input can. Measure it on your heat pump before you trust it.

## Connect the device

1. Connect the device, such as an Ohmigo Ohm on WiFi, to the heat pump's room sensor input. On an IVT Rego 637 this is terminal GT5. Connect the real outdoor sensor to the outdoor input again (GT2 on the IVT).
2. On an IVT, all sensors use the same resistance table, so the Ohmigo needs no other setting.
3. Turn the room sensor on in the heat pump. On a Rego 637, acknowledge T5 in menu 5.13, "Inkopplade extra givare i drift".
4. Set the room temperature on the heat pump, menu 1.10 on a Rego 637. 20 °C works. This is the zero point: when the device sends exactly this value, the heat pump follows its own heat curve.
5. Set the room sensor influence high, menu 1.11 on a Rego 637. The factory value is 5. A higher value gives Kompromiss more control.
6. Set the device's safety value to the same room temperature, so the heat pump runs on its own heat curve if Home Assistant stops.

## Set up Kompromiss

In Settings, Heat pump input:

1. Choose **Room sensor input**.
2. Enter the room temperature you set on the heat pump.
3. Enter **Outdoor degrees per room degree**. The next section shows how to measure it. Until you have, keep the default of 6. A value that is too high only makes Kompromiss steer less. A value that is too low makes it steer harder than planned.
4. If Home Assistant can read the room temperature that the heat pump sees (GT5 on an IVT), choose it as the heat pump's room reading. Kompromiss then warns if it differs from what was sent.

Below the fields, the panel shows how far the room value moves for 6 °C of outdoor change. Once Kompromiss is sending, it also shows the value it sends right now.

## Measure outdoor degrees per room degree

You need a sensor in Home Assistant for the heat pump's own target, such as the return temperature target on an IVT. Kompromiss must not set the device while you measure, so clear the device in Kompromiss's settings first.

1. Set the device by hand to the room temperature set on the heat pump, for example 20.0 °C. Wait until the target is steady and write it down.
2. Set the device 2 °C lower, 18.0 °C. Wait again. If the target jumps and then stays put, the heat pump applies the room sensor at once. If it keeps creeping for an hour or more, the heat pump adds the room deviation up over time, and this mode will steer poorly.
3. Divide the change in the target by 2. This is how much the target moves per room degree.
4. Find how much the target moves per outdoor degree on your heat curve. Read two points off the heat curve graph in the heat pump's manual. On an IVT with curve 4, the return target is about 35 °C at 0 °C outside and 40 °C at −10 °C, so about 0.5 °C per outdoor degree.
5. Divide the first number by the second. For example, if the target rose 6 °C for 2 room degrees, that is 3 °C per room degree. With 0.5 °C per outdoor degree, enter 6.
6. Try 16 °C and 14 °C as well. If the target stops moving past some point, the heat pump limits the room sensor. The plan can't move the heat pump further than that.
7. Set the device back to the zero point, select it in Kompromiss again, and save.

## When Kompromiss stops

When you pause Kompromiss, when it has no plan, or when you clear the device, the device gets the room temperature set on the heat pump. The heat pump then runs on its own heat curve. When Home Assistant stops, the device keeps the last value, as with the outdoor input, until its safety timer runs out.
