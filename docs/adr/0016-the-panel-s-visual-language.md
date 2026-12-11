# 16. The panel's visual language

- Status: Accepted
- Date: 2026-12-09

## Context

The panel and card show many quantities on shared charts, in light, dark and custom Home Assistant themes.

## Decision

Kumo roles are mapped onto Home Assistant's theme variables. Each chart colour always means the same quantity and is validated for colour vision deficiency. Measured values are drawn in text ink, the told temperature and the outdoor temperature share one scale so the gap is the real adjustment, and prices are shaded against their time-weighted mean.

The details, by the code they apply to:

### `custom_components/kompromiss/frontend/src/app.css`

- `.kmp-root`: Kumo roles on Home Assistant's theme variables. HA switches these for light, dark and custom themes, so the panel follows whatever theme the user picked. Kumo's own neutrals fill the roles HA has no variable for; data-mode on .kmp-root selects their light or dark values.
- `--kmp-more: #d6393f;`: Chart series, validated as a set for colour vision deficiency on both surfaces. Each colour always means the same quantity.
- `--kmp-cheap: var(--kmp-price);`: Prices below and above their average: the price teal, and a gold that stays apart from it with any colour vision.
- `--kmp-measured: var(--primary-text-color, #212121);`: What was measured, drawn in the text colour so it reads as fact.
- `--kmp-return: var(--kmp-measured);`: The return water: a reading, dotted in the same ink so it stays apart from the measured supply and the dashed setpoint.
- `--kmp-setpoint: var(--kmp-measured);`: What the heat pump reports it aims for: a reading too, dashed in the same ink so it stays apart from the measured supply.
- `--kmp-past: color-mix(`: Tint behind the hours before now.
- `--kmp-sent: var(--primary-text-color, #212121);`: What the heat pump is told: plain ink, so the shaded gap to the dashed outdoor line carries the colour.
- `button:not([data-kumo-part])`: Native buttons that are not Kumo components get Kumo's secondary look.
- `input[type="checkbox"].switch`: A checkbox drawn as a switch, for settings that turn a feature on.
- `nav,`: Segmented view switcher, and the chart's smaller segmented choices.
- `.kmp-hero`: Forecast: the sentence underlines its values in the colours of their chart series, so it also works as a legend.
- `.kmp-value[data-series="outdoor"]`: The real outdoor temperature, measured or forecast.
- `.kmp-solved .kmp-next`: The countdown sits under the planned time; fixed-width digits keep it from shifting as it ticks.
- `.kmp-facts dd.muted`: A fact with nothing to report yet, such as no device chosen.
- `.kmp-check`: Why the heat pump is not doing what Kompromiss sends.
- `.kmp-checklist`: First-plan checklist: one step at a time. The rail fills in as steps finish, and sensor readings carry the marks they have in the forecast.
- `.kmp-setup fieldset`: Choosing sensors reuses the checklist rail: each question is a step.
- `.kmp-vote`: Indoor sensors: one row per sensor on a shared axis. A single line in the indoor colour runs down through every row at the middle reading. A dotted line marks the highest allowed. Once a room comes close to the lowest allowed, a red line marks it, with the colder side shaded red.
- `.kmp-vote li[data-below] .kmp-vote-dot`: Colder than the lowest allowed: a red dot, and the reading in red.
- `.kmp-vote[data-place="outdoor"]`: Outdoor sensors on the same rows as indoors. The middle line is dashed in the outdoor colour and its sensor is a ring, as the outdoor temperature is dashed everywhere else; the forecast for now is a dotted line, with the gap to the middle shaded.
- `.kmp-key.area`: A line over its tinted area, as in the adjustment panel.
- `.kmp-key.miss`: The filled gap between the measured and the forecast temperature.
- `.kmp-indoor-label`: Indoor sensors: the chosen ones as rows, with the picker for one more underneath.
- `.kmp-slider`: A slider between two named ends. The track fills from the low end up to the thumb, so which way is which shows at a glance.
- `.kmp-learning-steps`: What confidence still waits for, on the startup checklist's rail at a smaller size. A step that fills with time carries a meter; the markers stay still, since several steps can move at once.
- `.kmp-history`: Looking back: how much history the chart shows, which forecast it compares with, and how far off those forecasts were.
- `.kmp-confirm`: Asks before forgetting what was learned. A native dialog sits in the top layer above Home Assistant, and still inherits the panel's tokens.

### `custom_components/kompromiss/frontend/src/card.css`

- `:host`: Dashboard card. Colours follow the panel: each one always means the same quantity, so the card reads like a small piece of the panel. Everything else comes from the Home Assistant theme.
- `.kc-gap`: The real and the sent outdoor temperature on one scale. The band between them is the adjustment, in the colour the panel gives it.
- `.kc-sentence + .kc-sentence::before`: Sentences that share a line, separated the way text would be.
- `.kc-value[data-series="outdoor"]`: The real outdoor temperature, dashed as in the panel.
- `.kc-plan-past`: The hours before now: what was sent.

### `custom_components/kompromiss/frontend/src/lib/chart.ts`

- Module: Geometry for the forecast chart. Kept free of DOM and Svelte so it can be tested.
- `linear` › `niceStep`: Round tick steps to 1, 2 or 5 times a power of ten.
- `niceStep` › `NiceDomain`: Extend [min, max] to whole tick steps, keeping at least minSpan so a flat series does not fill the panel with noise.
- `niceDomain` › `tickDigits`: Decimals that tell neighbouring ticks apart, and no more.
- `segments` › `RecordedPoint`: A state Home Assistant recorded: when it began, and its value, or null for one that is not a number, such as unavailable.
- `segments` › `recordedPoints`: One entity's recorded states, oldest first.
- `recordedPoints` › `recordedSegments`: Recorded states as means over `width`, each state weighted by how long it held. The last state holds until `until`. A slot with less than half of it covered by numbers is null, which breaks the line.
- In `recordedSegments`: Skip to the state in force when the slot starts.
- `recordedSegments` › `usualSpacing`: The most common time between price points, or an hour with fewer than two. Price areas differ in resolution, and Sweden moved from hours to quarter hours, so nothing assumes either.
- `usualSpacing` › `priceSegments`: Price points clipped to the plan window. A missing end means the point lasts until the next one starts, or the usual spacing for the last point.
- `priceSegments` › `adjustment`: How much more the heat pump heats than it would on its own, in degrees of outdoor temperature. The offset raises the temperature the heat pump is told, so a positive offset means less heat.
- `adjustment` › `timeWeightedMean`: The mean of the segments' values, each weighted by how long it lasts, or null without any. Prices may come per hour or per quarter, so a plain mean would count an hour as much as a quarter.
- `definedValues` › `stepPath`: A step line: flat across each segment, vertical between them, broken at gaps.
- `stepPath` › `stepArea`: The area between a step line and a baseline, one closed shape per unbroken run of segments.
- `stepArea` › `linePath`: A line through each segment's midpoint, broken at gaps.
- `linePath` › `gapArea`: The area between two midpoint lines over the same steps, one closed shape per run of steps where both have a value. Draws how far apart they are.
- `segmentAt` › `hourTicks`: Whole hours inside the window, every `every` hours.
- `hourTicks` › `TimelineStep`: One step on the chart: a quarter hour of history before now, or a step of the plan. Past steps use the plan's fields for what happened: indoor is the measurement, simulated_outdoor what the heat pump was told and outdoor the measured outdoor temperature.
- `hourTicks` › `predicted`: What the plan made `lead` hours earlier expected indoors.
- `hourTicks` › `price`: The price at the time; the plan's prices come from the price list.
- `hourTicks` › `supply_measured`: The measured supply water temperature; supply is what the heat curve gives for what the heat pump was told.
- `hourTicks` › `supply_setpoint`: The supply temperature the heat pump reported it aimed for: its own heat curve for what it read.
- `iso` › `timeline`: History for the `pastHours` before the plan starts, then the plan. History is clipped so it never overlaps the plan.

### `custom_components/kompromiss/frontend/src/lib/components/ForecastChart.svelte`

- `history`: Quarter hours before now, from kompromiss/history.
- `lead`: Which forecast to compare the past with, in hours before.
- `supplyNow`: The supply water measured now, where the planned supply starts.
- `recordedSupply`: Every reading Home Assistant recorded of the supply and setpoint sensors. Without them the quarter hours' means are drawn.
- `tools`: Choices shown in the chart's header, and a line under it.
- `GUTTER`: Left gutter holds the y tick labels; keep in step with --kmp-gutter.
- `uid`: Clip paths need ids that are unique on the page.
- `hoveredTime`: Where the pointer is, in time. Null when the arrow keys chose the step.
- `plotWidth` › `steps`: The past, then the plan. Everything below works on these steps.
- `nowX` › `ticks`: Leave room for the "Now" label on the time axis.
- `hasPredicted` › `forecastAhead`: Plan rows carry an outdoor temperature only when a weather forecast was used.
- `forecastAhead` › `outdoorAt`: The outdoor temperature a step is drawn against: measured before now, then the forecast, or without one what the plan assumed.
- `outdoorAhead` › `sent`: What the heat pump was told before now, and what the plan sends after.
- `sent` › `supply`: What the heat curve gave for what the heat pump was told before now, and what the supply sensor measured.
- `supply` › `plannedSupply`: The supply water ahead: from what is measured now toward what the heat curve gives for each planned step, drawn like the planned indoor temperature, which starts from the indoor reading.
- `plannedSupply` › `pastSupply`: The past at the sensors' own resolution where Home Assistant recorded it, in minutes; otherwise in quarter hours.
- `measuredSupply` › `setpointSupply`: What the heat pump reported it aimed for before now, with that sensor.
- `indoorScale` › `outdoorScale`: The outdoor temperature and the temperature sent share one scale, so the gap between them is the heating adjustment drawn at its real size.
- `outdoorScale` › `gaps`: One shaded band per step between the outdoor temperature and what is sent: below it the heat pump is told it is colder, so it heats more.
- `priceScale`: Starts at zero, or below it for negative prices, so a price's height reads as its size and a small spread does not look like a large one.
- `priceScale` › `averagePrice`: Hours dearer than the average of those shown are shaded gold above it, cheaper ones teal below it, so the plan's cheap and dear hours stand out.
- `selectedChange` › `pastAt`: A past line's value under the pointer: the recorded supply sensors have a value for each minute, the rest one for the whole step.
- `selectedPrice` › `selectedPriceColor`: The tooltip's price key wears the colour of its side of the average.
- `selectedPrice` › `selectedPriceText`: The tooltip's price carries its unit, the currency per kWh, when the price sensor gives a currency.
- `measureCursor` › `plots`: The cursor is one line over all panels, from the top of the first plot to the bottom of the last, so it is not cut where the panel headings sit.
- `keys` › `current`: The arrow keys start from now.
- `keys` › `selectedTime`: The cursor follows the pointer, or marks the middle of a step chosen with the arrow keys. The tooltip shows this time rather than the step's window, whose length depends on the history and the plan.
- `crosshair` › `tooltipLeft`: Keep the tooltip inside the chart: flip it left of the pointer near the edge, using its measured width, since labels and units vary.
- `selectedLabel` › `readout`: What a screen reader announces as the arrow keys move between steps.
- In `clock`: The past is tinted and ends at a line marking now.
- In `clock`: The plot reads values for the step under the pointer or the arrow keys.

### `custom_components/kompromiss/frontend/src/lib/components/ForecastTable.svelte`

- `showPrice` › `showOutdoor`: Only a plan that followed a weather forecast has outdoor temperatures.
- `showOutdoor` › `showEmitter`: The radiators' or the slab's temperature, which the filter estimates.

### `custom_components/kompromiss/frontend/src/lib/components/ForecastView.svelte`

- `HISTORY_HOURS`: The history covers a day; the chart shows as much of it as chosen.
- `ENOUGH`: Accuracy needs a few quarter hours before it means anything.
- `REFRESH`: The history changes one quarter hour at a time, so fetching it after every plan, but not more than once a minute, keeps it current.
- `remembered`: The choices are remembered per browser. Storage may be unavailable, as in a private window, and then the defaults apply.
- In `remember`: Not remembered; the choice still applies until the page reloads.
- `remember` › `recorded`: The supply and setpoint sensors as Home Assistant recorded them, finer than the history's quarter hours. Null without a recorder.
- In `chooseLead`: Read so a new plan fetches the history again.
- In `loadRecorded`: Without the recorder the chart draws the quarter hours.
- In `loadHistory`: Another entry may have been chosen while this one loaded.
- `accuracyText` › `still`: Against assuming the temperature stays where it was, which is hard to beat in a slow house.
- In `accuracyText`: A lean smaller than a sensor's resolution is not worth a sentence.
- `accuracyText` › `THRESHOLD`: Offsets this small do not change what the heat pump does.
- `heroKey` › `parts`: Split the translated sentence around its placeholders so the values can carry the same marks as the chart lines they belong to.
- `parts` › `sentMark`: The adjustment wears the colour of the adjustment panel.
- `supply` › `disturbance`: K/h the room warms from what the model does not explain.
- `disturbance` › `supplyNotes`: Statuses that need explaining: the heat pump is not, or not yet, doing what it is sent.
- `supplyNote` › `clock`: Ticks once a second for the countdown to the next plan.
- `output` › `outputFact`: What the device shows, in the facts row.
- In `outputNote`: While paused the hero already says the heat pump runs on its own.
- `heroParts` › `learningFact`: What confidence waits for now, in a few words; null at full confidence.

### `custom_components/kompromiss/frontend/src/lib/components/HeatCurve.svelte`

- Module: Water temperature the heat pump aims for at each outdoor temperature, redrawn as the slope and intercept fields change. With a supply water sensor, a dot shows the measured supply at the temperature Kompromiss sent: on the curve when the heat pump follows it. Where the curve passes the warmest supply water, a dashed line marks it and the shaded range of temperatures Kompromiss can send starts there.
- `outdoor` › `supplyLimit`: Where the supply water limit moves the cold end of what is sent, or null when it does not.

### `custom_components/kompromiss/frontend/src/lib/components/OutdoorGap.svelte`

- `right` › `sentOnRight`: When the heat pump is told it is warmer, the sent mark is on the right.
- In `sentOnRight`: Each label sits outside its mark, in the space beside the pair.

### `custom_components/kompromiss/frontend/src/lib/components/OverviewCard.svelte`

- `connection` › `overview`: Undefined until the first reply; null when there is none to show.
- `mode` › `planning`: The plan reaches, or would reach, the heat pump.
- `heading` › `detail`: A sentence under the heading where the gap does not tell the story.
- `detail` › `now`: Ticks once a minute so the plan window moves along.
- `pastForecast` › `prices`: Prices over the same hours as the strip.
- `prices` › `forecastMiss`: The furthest the measured temperature strayed from the forecast made three hours before, over the hours shown before now.
- `forecastMiss` › `parts`: Splits a translated sentence around its placeholders so values can carry the colour of the chart series they belong to, as in the panel.
- `parts` › `openPanel`: The panel has no sidebar entry. Navigate the way Home Assistant's own links do, without reloading the page.

### `custom_components/kompromiss/frontend/src/lib/components/PlanStrip.svelte`

- `offsets`: How much warmer the heat pump is told it is than it is, in degrees; positive when it holds back.
- `prices`: Empty unless prices steer the plan.
- `past`: The offset sent before now.
- `OFFSET_TOP`: The drawing is 100 units wide. The offset takes the top, with holding back above its zero line as in the panel's temperature chart, where the sent temperature then runs above the outdoor one, and the electricity price, when there is one, the bottom.
- `end` › `begin`: The strip starts before now only when there is something to show there.
- `nowAt` › `steps`: What was sent up to now, then the plan from now.
- `steps` › `reach`: The same distance either side of zero, so holding back and heating more look alike in size.
- `offsetY` › `trace`: A step line through the points, broken where steps are missing, and the area between it and the base.
- `height` › `halves`: Above the line is clipped to one colour, below it to the other.
- In `ticks`: The start of the strip, unless it would run into "Now".

### `custom_components/kompromiss/frontend/src/lib/format.ts`

- Module: Number and time formatting that follows the Home Assistant user's locale.
- `formatNumber` › `negative`: Rounding can turn a tiny negative into "-0.0"; treat it as zero.
- `formatTemperature` › `formatHeat`: Heat is in percent of what holds the target at today's outdoor temperature: the house model has no watts.
- `formatClock` › `hour12Preference`: HA stores the user's clock preference as "12", "24", "language" or "system".
- `hour12Preference` › `formatCountdown`: A countdown as m:ss, never below zero.

## Consequences

New views reuse the series colours. A sentence can double as a legend by underlining values in their series' colours.
