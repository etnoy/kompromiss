<script lang="ts">
  import type { Snippet } from "svelte";
  import {
    adjustment,
    alongLine,
    bandPath,
    bands,
    combinedSegments,
    completeSum,
    definedValues,
    energy,
    gapArea,
    hourTicks,
    linear,
    linePath,
    median,
    niceDomain,
    priceSegments,
    recordedSegments,
    segmentAt,
    segments,
    stepArea,
    stepAt,
    stepPath,
    timeline,
    timeWeightedMean,
    withoutHandBack,
  } from "../chart.js";
  import type { Band, RecordedPoint, Segment, TimelineStep } from "../chart.js";
  import {
    formatClock,
    formatNumber,
    formatPower,
    formatSigned,
    formatTemperature,
  } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { priceDigits as stepDigits } from "../spend.js";
  import type { HistoryRow, PlanStep, PricePoint } from "../types.js";

  let {
    plan,
    history = [],
    lead = 3,
    pastHours = 0,
    prices,
    priceEnabled,
    currency,
    supplyNow = null,
    recordedOutdoor = [],
    recordedIndoor = [],
    recordedSent = [],
    recordedPower = [],
    recordedSupply = [],
    recordedSetpoint = [],
    recordedReturn = [],
    recordedTank = [],
    target,
    minimum,
    maximum,
    t,
    locale,
    hour12,
    lede,
  }: {
    plan: ReadonlyArray<PlanStep>;
    history?: ReadonlyArray<HistoryRow>;
    lead?: number;
    pastHours?: number;
    prices: ReadonlyArray<PricePoint>;
    priceEnabled: boolean;
    currency: string | null;
    supplyNow?: number | null;
    recordedOutdoor?: ReadonlyArray<ReadonlyArray<RecordedPoint>>;
    recordedIndoor?: ReadonlyArray<ReadonlyArray<RecordedPoint>>;
    recordedSent?: ReadonlyArray<RecordedPoint>;
    recordedPower?: ReadonlyArray<ReadonlyArray<RecordedPoint>>;
    recordedSupply?: ReadonlyArray<RecordedPoint>;
    recordedSetpoint?: ReadonlyArray<RecordedPoint>;
    recordedReturn?: ReadonlyArray<RecordedPoint>;
    recordedTank?: ReadonlyArray<RecordedPoint>;
    target: number;
    minimum: number;
    maximum: number;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
    lede?: Snippet;
  } = $props();

  const GUTTER = 48;
  const RIGHT = 8;
  const TALL = 128;
  const SHORT = 80;

  const uid = $props.id();

  let width = $state(720);

  let hovered = $state<{ time: number; pointer: boolean } | null>(null);

  let plotElement = $state<HTMLElement>();
  let cursorTop = $state(0);
  let cursorHeight = $state(0);
  let tooltipWidth = $state(224);

  const plotWidth = $derived(Math.max(width - GUTTER - RIGHT, 120));

  const steps = $derived(timeline(history, plan, lead, pastHours));
  const start = $derived(Date.parse(steps[0]?.start ?? ""));
  const now = $derived(Date.parse(plan[0]?.start ?? ""));
  const end = $derived(Date.parse(plan.at(-1)?.end ?? ""));
  const hours = $derived(Math.round((end - now) / 3_600_000));
  const hasPast = $derived(steps[0]?.past ?? false);
  const firstPlanned = $derived(steps.findIndex((step) => !step.past));
  const x = $derived(linear([start, end], [GUTTER, GUTTER + plotWidth]));
  const nowX = $derived(x(now));

  const ticks = $derived(
    hourTicks(start, end, plotWidth < 420 ? 4 : 2).filter(
      (tick) => !hasPast || Math.abs(x(tick) - nowX) > 28,
    ),
  );

  function pastSeries(
    recorded: ReadonlyArray<RecordedPoint>,
    pick: (step: TimelineStep) => number | null,
  ) {
    return hasPast && recorded.length > 0
      ? recordedSegments(recorded, start, now)
      : segments(
          steps.filter((step) => step.past),
          pick,
        );
  }

  function pastCombined(
    sensors: ReadonlyArray<ReadonlyArray<RecordedPoint>>,
    combine: (values: Array<number>, sensors: number) => number | null,
    pick: (step: TimelineStep) => number | null,
  ) {
    return hasPast &&
      sensors.length > 0 &&
      sensors.every((points) => points.length > 0)
      ? combinedSegments(sensors, combine, start, now)
      : segments(
          steps.filter((step) => step.past),
          pick,
        );
  }

  const planned = $derived(steps.filter((step) => !step.past));

  const measured = $derived(
    pastCombined(recordedIndoor, median, (step) => step.indoor),
  );

  const indoor = $derived(segments(planned, (step) => step.indoor));

  const predicted = $derived(
    segments(
      steps.filter((step) => step.past),
      (step) => step.predicted,
    ),
  );

  const hasPredicted = $derived(definedValues(predicted).length > 0);

  const forecastAhead = $derived(
    plan.some((step) => step.outdoor !== undefined && step.outdoor !== null),
  );

  function outdoorAt(step: TimelineStep) {
    if (step.past || forecastAhead) {
      return step.outdoor ?? null;
    }

    return step.simulated_outdoor === null || step.offset === null
      ? null
      : step.simulated_outdoor - step.offset;
  }

  const outdoor = $derived(pastCombined(recordedOutdoor, median, outdoorAt));

  const outdoorAhead = $derived(segments(planned, outdoorAt));

  const sentPast = $derived(
    pastSeries(withoutHandBack(recordedSent), (step) => step.simulated_outdoor),
  );

  const sentAhead = $derived(
    segments(planned, (step) => step.simulated_outdoor),
  );

  const sent = $derived([...sentPast, ...sentAhead]);

  const supply = $derived(
    segments(steps, (step) => (step.past ? (step.supply ?? null) : null)),
  );

  const plannedSupply = $derived([
    ...(supplyNow === null ? [] : [{ start: now, end: now, value: supplyNow }]),
    ...segments(
      steps.filter((step) => !step.past),
      (step) => step.supply ?? null,
    ),
  ]);

  const measuredSupply = $derived(
    pastSeries(recordedSupply, (step) => step.supply_measured),
  );

  const setpointSupply = $derived(
    pastSeries(recordedSetpoint, (step) => step.supply_setpoint),
  );

  const returnSupply = $derived(
    pastSeries(recordedReturn, (step) => step.supply_return),
  );

  const tankWater = $derived(pastSeries(recordedTank, (step) => step.tank));

  const hasTank = $derived(definedValues(tankWater).length > 0);

  function kilowatts(watts: number | null | undefined) {
    return watts === null || watts === undefined ? null : watts / 1000;
  }

  const measuredPower = $derived(
    pastCombined(recordedPower, completeSum, (step) => step.power_measured).map(
      (item) => ({ ...item, value: kilowatts(item.value) }),
    ),
  );

  const plannedPower = $derived(
    segments(steps, (step) => (step.past ? null : kilowatts(step.power))),
  );

  const expectedPower = $derived(
    segments(steps, (step) =>
      step.past ? kilowatts(step.power_expected) : null,
    ),
  );

  const hasMeasuredPower = $derived(definedValues(measuredPower).length > 0);

  const hasExpectedPower = $derived(definedValues(expectedPower).length > 0);

  const hasPlannedPower = $derived(definedValues(plannedPower).length > 0);

  const hasPower = $derived(hasMeasuredPower || hasPlannedPower);

  const plannedEnergy = $derived(energy(plannedPower));

  const powerScale = $derived(
    scale(
      [
        0,
        ...definedValues(measuredPower),
        ...definedValues(expectedPower),
        ...definedValues(plannedPower),
      ],
      0.5,
      SHORT,
    ),
  );

  const price = $derived([
    ...segments(
      steps.filter((step) => step.past),
      (step) => step.price,
    ),
    ...priceSegments(prices, now, end),
  ]);

  const hasForecast = $derived(
    definedValues(outdoor).length > 0 || forecastAhead,
  );

  const hasMeasuredSupply = $derived(definedValues(measuredSupply).length > 0);

  const hasSetpoint = $derived(definedValues(setpointSupply).length > 0);

  const hasReturn = $derived(definedValues(returnSupply).length > 0);

  const hasSupply = $derived(
    definedValues(supply).length > 0 ||
      definedValues(plannedSupply).length > 0 ||
      hasMeasuredSupply ||
      hasSetpoint ||
      hasReturn ||
      hasTank,
  );

  function scale(values: Array<number>, minSpan: number, height: number) {
    const { domain, ticks: yTicks } = niceDomain(values, minSpan);

    return { y: linear(domain, [height - 1, 6]), ticks: yTicks, domain };
  }

  const indoorScale = $derived(
    scale(
      [
        ...definedValues(indoor),
        ...definedValues(measured),
        ...definedValues(predicted),
        minimum,
        maximum,
      ],
      2,
      TALL,
    ),
  );

  const outdoorScale = $derived(
    scale(
      [
        ...definedValues(outdoor),
        ...definedValues(outdoorAhead),
        ...definedValues(sent),
      ],
      4,
      TALL,
    ),
  );

  const gaps = $derived([
    ...bands(sentPast, outdoor, 0.05),
    ...bands(sentAhead, outdoorAhead, 0.05),
  ]);

  function gapPaths(items: ReadonlyArray<Band>) {
    return (["more", "less"] as const).map((way) => ({
      way,
      d: bandPath(
        items.filter((item) => item.to < item.from === (way === "more")),
        x,
        outdoorScale.y,
      ),
    }));
  }

  const difference = $derived(
    gapArea(measured, alongLine(predicted, measured), x, indoorScale.y),
  );

  const supplyScale = $derived(
    scale(
      [
        ...definedValues(supply),
        ...definedValues(plannedSupply),
        ...definedValues(measuredSupply),
        ...definedValues(setpointSupply),
        ...definedValues(returnSupply),
        ...definedValues(tankWater),
      ],
      4,
      SHORT,
    ),
  );

  const priceScale = $derived(scale([0, ...definedValues(price)], 0.1, SHORT));

  const averagePrice = $derived(timeWeightedMean(price));

  const averageY = $derived(
    averagePrice === null ? SHORT : priceScale.y(averagePrice),
  );

  const selectedIndex = $derived(
    hovered === null ? -1 : stepAt(steps, hovered.time),
  );

  const selected = $derived(
    selectedIndex === -1 ? undefined : steps[selectedIndex],
  );

  const hoveredTime = $derived(hovered?.pointer ? hovered.time : null);

  const selectedTime = $derived(
    selected
      ? (hoveredTime ??
          (Date.parse(selected.start) + Date.parse(selected.end)) / 2)
      : null,
  );

  function pastAt(items: ReadonlyArray<Segment>, stepValue: number | null) {
    if (hoveredTime === null) {
      return stepValue;
    }

    const found = segmentAt(items, hoveredTime);

    return found === undefined ? stepValue : found.value;
  }

  const selectedIndoor = $derived(
    selected?.past
      ? pastAt(measured, selected.indoor)
      : (selected?.indoor ?? null),
  );

  const selectedOutdoor = $derived(
    selected?.past
      ? pastAt(outdoor, selected.outdoor ?? null)
      : (selected?.outdoor ?? null),
  );

  const selectedSent = $derived(
    selected?.past
      ? pastAt(sentPast, selected.simulated_outdoor)
      : (selected?.simulated_outdoor ?? null),
  );

  const selectedChange = $derived(adjustment(selected?.offset ?? null));

  const selectedGaps = $derived(
    selected
      ? gaps
          .map((gap) => ({
            ...gap,
            start: Math.max(gap.start, Date.parse(selected.start)),
            end: Math.min(gap.end, Date.parse(selected.end)),
          }))
          .filter((gap) => gap.end > gap.start)
      : [],
  );

  const selectedSupply = $derived(
    selected?.past ? pastAt(measuredSupply, selected.supply_measured) : null,
  );

  const selectedSetpoint = $derived(
    selected?.past ? pastAt(setpointSupply, selected.supply_setpoint) : null,
  );

  const selectedReturn = $derived(
    selected?.past ? pastAt(returnSupply, selected.supply_return) : null,
  );

  const selectedTank = $derived(
    selected?.past ? pastAt(tankWater, selected.tank) : null,
  );

  const selectedPower = $derived.by(() => {
    if (!selected?.past) {
      return selected?.power ?? null;
    }

    const kw = pastAt(measuredPower, kilowatts(selected.power_measured));

    return kw === null ? null : kw * 1000;
  });

  const selectedExpectedPower = $derived(
    selected?.past ? (selected.power_expected ?? null) : null,
  );

  const selectedPrice = $derived.by(() => {
    if (selectedTime === null) {
      return;
    }

    return segmentAt(price, selectedTime)?.value ?? undefined;
  });

  const selectedPriceText = $derived.by(() => {
    const number = formatNumber(selectedPrice, locale, priceDigits);

    return currency ? `${number}\u{A0}${currency}/kWh` : number;
  });

  const selectedPriceColor = $derived.by(() => {
    if (
      selectedPrice === undefined ||
      selectedPrice === null ||
      averagePrice === null
    ) {
      return "var(--kmp-price)";
    }

    return selectedPrice > averagePrice
      ? "var(--kmp-dear)"
      : "var(--kmp-cheap)";
  });

  const priceDigits = $derived(
    Math.max(...definedValues(price).map((value) => Math.abs(value)), 0) >= 10
      ? 1
      : 2,
  );

  function direction(value: number | null) {
    if (value === null || Math.abs(value) < 0.05) {
      return;
    }

    return value > 0 ? "more" : "less";
  }

  function measureCursor() {
    if (!plotElement) {
      return;
    }

    const plots = [...plotElement.querySelectorAll(".kmp-panel svg")];
    const first = plots[0]?.getBoundingClientRect();
    const last = plots.at(-1)?.getBoundingClientRect();

    if (!first || !last) {
      return;
    }

    const top = plotElement.getBoundingClientRect().top;
    cursorTop = first.top - top;
    cursorHeight = last.bottom - first.top;
  }

  function track(event: PointerEvent & { currentTarget: HTMLElement }) {
    const local =
      event.clientX - event.currentTarget.getBoundingClientRect().left;

    if (local < GUTTER || local > GUTTER + plotWidth) {
      hovered = null;

      return;
    }

    const time = start + ((local - GUTTER) / plotWidth) * (end - start);

    hovered = { time, pointer: true };
    measureCursor();
  }

  function keys(event: KeyboardEvent) {
    const last = steps.length - 1;
    const current = selectedIndex === -1 ? firstPlanned - 1 : selectedIndex;

    let next: number;

    switch (event.key) {
      case "ArrowRight": {
        next = Math.min(current + 1, last);
        break;
      }

      case "ArrowLeft": {
        next = Math.max(current - 1, 0);
        break;
      }

      case "Home": {
        next = 0;
        break;
      }

      case "End": {
        next = last;
        break;
      }

      case "Escape": {
        hovered = null;

        return;
      }

      default: {
        return;
      }
    }

    event.preventDefault();
    hovered = { time: Date.parse(steps[next]?.start ?? ""), pointer: false };
    measureCursor();
  }

  const crosshair = $derived(selectedTime === null ? null : x(selectedTime));

  const pointerX = $derived(
    hovered === null ? 0 : x(hovered.time) + (hovered.pointer ? 0 : 20),
  );

  const tooltipLeft = $derived(
    pointerX + 16 + tooltipWidth > width
      ? Math.max(pointerX - 16 - tooltipWidth, 0)
      : pointerX + 16,
  );

  const selectedWay = $derived(direction(selectedChange));

  const changeKey = {
    more: "series_more",
    less: "series_less",
    none: "series_none",
  } as const;

  const selectedLabel = $derived(t(changeKey[selectedWay ?? "none"]));

  const readout = $derived.by(() => {
    if (!selected || selectedTime === null) {
      return t("chart_hint");
    }

    const price =
      selectedPrice === undefined || selectedPrice === null
        ? []
        : [`${t("series_price")} ${selectedPriceText}`];

    if (selected.past) {
      return [
        clock(selectedTime),
        `${t("step_outdoor_sensor")} ${formatTemperature(selectedOutdoor, locale)}`,
        `${t(selected.paused ? "series_sent_paused" : "series_sent")} ${formatTemperature(selectedSent, locale)}`,
        `${t("panel_indoor")} ${formatTemperature(selectedIndoor, locale)}`,
        ...(hasPredicted
          ? [
              `${t("series_indoor_forecast", { lead })} ${formatTemperature(selected.predicted, locale)}`,
            ]
          : []),
        ...(hasMeasuredSupply
          ? [
              `${t("series_supply_measured")} ${formatTemperature(selectedSupply, locale)}`,
            ]
          : []),
        ...(hasReturn
          ? [
              `${t("series_return_measured")} ${formatTemperature(selectedReturn, locale)}`,
            ]
          : []),
        ...(hasSetpoint
          ? [
              `${t("series_heat_pump_setpoint")} ${formatTemperature(selectedSetpoint, locale)}`,
            ]
          : []),
        ...(hasTank
          ? [`${t("series_tank")} ${formatTemperature(selectedTank, locale)}`]
          : []),
        ...(selected.supply === undefined || selected.supply === null
          ? []
          : [
              `${t("series_supply_curve")} ${formatTemperature(selected.supply, locale)}`,
            ]),
        ...(hasMeasuredPower
          ? [
              `${t("series_power_measured")} ${formatPower(selectedPower, locale)}`,
            ]
          : []),
        ...(selectedExpectedPower === null
          ? []
          : [
              `${t("series_power_expected")} ${formatPower(selectedExpectedPower, locale)}`,
            ]),
        ...price,
      ].join(", ");
    }

    return [
      t("tooltip_forecast", { time: clock(selectedTime) }),
      `${selectedLabel} ${formatSigned(selectedChange, locale)} °C`,
      `${t("series_sent")} ${formatTemperature(selected.simulated_outdoor, locale)}`,
      ...(forecastAhead
        ? [
            `${t("series_outdoors")} ${formatTemperature(selected.outdoor ?? null, locale)}`,
          ]
        : []),
      `${t("panel_indoor")} ${formatTemperature(selected.indoor, locale)}`,
      `${t("series_supply")} ${formatTemperature(selected.supply ?? null, locale)}`,
      ...(selectedPower === null
        ? []
        : [
            `${t("series_power_planned")} ${formatPower(selectedPower, locale)}`,
          ]),
      ...price,
    ].join(", ");
  });

  function clock(time: number) {
    return formatClock(time, locale, hour12);
  }
</script>

{#snippet grid(
  yTicks: number[],
  y: (value: number) => number,
  height: number,
  signed = false,
)}
  {#each ticks as tick (tick)}
    <line
      x1={x(tick)}
      x2={x(tick)}
      y1="0"
      y2={height}
      stroke="var(--kmp-grid)"
    />
  {/each}
  {#each yTicks as tick (tick)}
    <line
      x1={GUTTER}
      x2={GUTTER + plotWidth}
      y1={y(tick)}
      y2={y(tick)}
      stroke="var(--kmp-grid)"
    />
    <text x={GUTTER - 8} y={y(tick)} dy="0.32em" text-anchor="end"
      >{signed
        ? formatSigned(tick, locale, stepDigits(yTicks[1] - yTicks[0]))
        : formatNumber(tick, locale, stepDigits(yTicks[1] - yTicks[0]))}</text
    >
  {/each}
{/snippet}

{#snippet past(height: number)}
  {#if hasPast}
    <rect
      x={GUTTER}
      y="0"
      width={Math.max(nowX - GUTTER, 0)}
      {height}
      fill="var(--kmp-past)"
    />
    <line
      x1={nowX}
      x2={nowX}
      y1="0"
      y2={height}
      stroke="var(--kmp-axis)"
      stroke-dasharray="2 2"
    />
  {/if}
{/snippet}

<div class="kmp-chart" style:--kmp-gutter="{GUTTER}px">
  {@render lede?.()}

  <div
    class="kmp-plot"
    tabindex="0"
    role="slider"
    aria-label={hasPast
      ? t("chart_label_history", { past: pastHours, hours })
      : t("chart_label", { hours })}
    aria-valuemin={0}
    aria-valuemax={Math.max(steps.length - 1, 0)}
    aria-valuenow={Math.max(selectedIndex, 0)}
    aria-valuetext={readout}
    bind:this={plotElement}
    bind:clientWidth={width}
    onkeydown={keys}
    onblur={() => (hovered = null)}
    onpointermove={track}
    onpointerleave={() => (hovered = null)}
  >
    {#if hasForecast}
      <figure class="kmp-panel">
        <figcaption class="kmp-panel-head">
          <h3>
            {t(
              forecastAhead && !hasPast
                ? "panel_outdoor_sent"
                : "panel_outdoor_and_sent",
            )}, °C
          </h3>
          <ul class="kmp-legend">
            {#if hasPast}
              <li>
                <span class="kmp-key" style:color="var(--kmp-outdoor)"
                ></span>{t("series_measured")}
              </li>
            {/if}
            <li>
              <span class="kmp-key dashed" style:color="var(--kmp-outdoor)"
              ></span>{t(forecastAhead ? "series_forecast" : "series_assumed")}
            </li>
            <li>
              <span class="kmp-key" style:color="var(--kmp-sent)"></span>{t(
                "series_sent",
              )}
            </li>
            <li>
              <span class="kmp-key area" style:color="var(--kmp-more)"
              ></span>{t("series_more")}
            </li>
            <li>
              <span class="kmp-key area" style:color="var(--kmp-less)"
              ></span>{t("series_less")}
            </li>
          </ul>
        </figcaption>
        <svg {width} height={TALL} aria-hidden="true">
          {@render grid(outdoorScale.ticks, outdoorScale.y, TALL)}
          {@render past(TALL)}
          {#each gapPaths(gaps) as gap (gap.way)}
            <path d={gap.d} fill="var(--kmp-{gap.way})" opacity="0.2" />
          {/each}
          {#each gapPaths(selectedGaps) as gap (gap.way)}
            <path d={gap.d} fill="var(--kmp-{gap.way})" opacity="0.25" />
          {/each}
          <path
            d={stepPath(outdoor, x, outdoorScale.y)}
            fill="none"
            stroke="var(--kmp-outdoor)"
            stroke-width="2"
            stroke-linejoin="round"
          />
          <path
            d={stepPath(outdoorAhead, x, outdoorScale.y)}
            fill="none"
            stroke="var(--kmp-outdoor)"
            stroke-width="2"
            stroke-dasharray="5 4"
            stroke-linejoin="round"
          />
          <path
            d={stepPath(sent, x, outdoorScale.y)}
            fill="none"
            stroke="var(--kmp-sent)"
            stroke-width="2"
            stroke-linejoin="round"
          />
        </svg>
      </figure>
    {/if}

    <figure class="kmp-panel">
      <figcaption class="kmp-panel-head">
        <h3>
          {t(hasPast ? "panel_indoor" : "panel_projected_indoor")}, °C
        </h3>
        <ul class="kmp-legend">
          {#if hasPast}
            <li>
              <span class="kmp-key" style:color="var(--kmp-measured)"></span>{t(
                "series_measured",
              )}
            </li>
          {/if}
          {#if hasPredicted}
            <li>
              <span class="kmp-key dashed" style:color="var(--kmp-indoor)"
              ></span>{t("series_indoor_forecast", { lead })}
            </li>
            <li>
              <span class="kmp-key miss"></span>{t("series_miss_area")}
            </li>
          {/if}
          <li>
            <span class="kmp-key" style:color="var(--kmp-indoor)"></span>{t(
              "series_planned",
            )}
          </li>
          <li><span class="kmp-key dashed"></span>{t("series_target")}</li>
          <li><span class="kmp-key dotted"></span>{t("series_minimum")}</li>
          <li><span class="kmp-key dotted"></span>{t("series_maximum")}</li>
        </ul>
      </figcaption>
      <svg {width} height={TALL} aria-hidden="true">
        {@render grid(indoorScale.ticks, indoorScale.y, TALL)}
        {@render past(TALL)}
        <rect
          x={GUTTER}
          width={plotWidth}
          y={indoorScale.y(maximum)}
          height={Math.max(indoorScale.y(minimum) - indoorScale.y(maximum), 0)}
          fill="var(--kmp-indoor)"
          opacity="0.08"
        />
        <line
          x1={GUTTER}
          x2={GUTTER + plotWidth}
          y1={indoorScale.y(target)}
          y2={indoorScale.y(target)}
          stroke="var(--kmp-ink-muted)"
          stroke-dasharray="6 4"
        />
        {#each [minimum, maximum] as edge, index (index)}
          <line
            x1={GUTTER}
            x2={GUTTER + plotWidth}
            y1={indoorScale.y(edge)}
            y2={indoorScale.y(edge)}
            stroke="var(--kmp-ink-muted)"
            stroke-dasharray="1.5 3"
            stroke-width="1.5"
            stroke-linecap="round"
          />
        {/each}
        <path d={difference} fill="var(--kmp-indoor)" opacity="0.22" />
        <path
          d={linePath(predicted, x, indoorScale.y)}
          fill="none"
          stroke="var(--kmp-indoor)"
          stroke-width="1.5"
          stroke-dasharray="4 3"
          stroke-linejoin="round"
        />
        <path
          d={linePath(measured, x, indoorScale.y)}
          fill="none"
          stroke="var(--kmp-measured)"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        <path
          d={linePath(indoor, x, indoorScale.y)}
          fill="none"
          stroke="var(--kmp-indoor)"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
      </svg>
    </figure>

    {#if hasSupply}
      <figure class="kmp-panel">
        <figcaption class="kmp-panel-head">
          <h3>
            {t(hasPast ? "panel_supply" : "panel_projected_supply")}, °C
          </h3>
          {#if hasMeasuredSupply || hasReturn || hasSetpoint || hasTank}
            <ul class="kmp-legend">
              {#if hasMeasuredSupply}
                <li>
                  <span class="kmp-key" style:color="var(--kmp-measured)"
                  ></span>{t(hasReturn ? "series_supply" : "series_measured")}
                </li>
              {/if}
              {#if hasReturn}
                <li>
                  <span class="kmp-key dotted" style:color="var(--kmp-return)"
                  ></span>{t("series_return")}
                </li>
              {/if}
              {#if hasSetpoint}
                <li>
                  <span class="kmp-key dashed" style:color="var(--kmp-setpoint)"
                  ></span>{t("series_heat_pump_setpoint")}
                </li>
              {/if}
              {#if hasTank}
                <li>
                  <span class="kmp-key" style:color="var(--kmp-tank)"></span>{t(
                    "series_tank",
                  )}
                </li>
              {/if}
              <li>
                <span class="kmp-key" style:color="var(--kmp-supply)"></span>{t(
                  "series_heat_curve",
                )}
              </li>
            </ul>
          {/if}
        </figcaption>
        <svg {width} height={SHORT} aria-hidden="true">
          {@render grid(supplyScale.ticks, supplyScale.y, SHORT)}
          {@render past(SHORT)}
          <path
            d={stepPath(supply, x, supplyScale.y)}
            fill="none"
            stroke="var(--kmp-supply)"
            stroke-width="2"
            stroke-linejoin="round"
          />
          <path
            d={linePath(plannedSupply, x, supplyScale.y)}
            fill="none"
            stroke="var(--kmp-supply)"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <path
            d={linePath(setpointSupply, x, supplyScale.y)}
            fill="none"
            stroke="var(--kmp-setpoint)"
            stroke-width="2"
            stroke-dasharray="5 3"
            stroke-linejoin="round"
          />
          <path
            d={linePath(returnSupply, x, supplyScale.y)}
            fill="none"
            stroke="var(--kmp-return)"
            stroke-width="2"
            stroke-dasharray="0.1 4"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <path
            d={linePath(tankWater, x, supplyScale.y)}
            fill="none"
            stroke="var(--kmp-tank)"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
          <path
            d={linePath(measuredSupply, x, supplyScale.y)}
            fill="none"
            stroke="var(--kmp-measured)"
            stroke-width="2"
            stroke-linejoin="round"
            stroke-linecap="round"
          />
        </svg>
      </figure>
    {/if}

    {#if hasPower}
      <figure class="kmp-panel">
        <figcaption class="kmp-panel-head">
          <h3>{t("panel_power")}, kW</h3>
          <ul class="kmp-legend">
            {#if hasMeasuredPower}
              <li>
                <span class="kmp-key" style:color="var(--kmp-measured)"
                ></span>{t("series_measured")}
              </li>
            {/if}
            {#if hasExpectedPower}
              <li>
                <span class="kmp-key dashed" style:color="var(--kmp-power)"
                ></span>{t("series_expected")}
              </li>
            {/if}
            {#if hasPlannedPower}
              <li>
                <span class="kmp-key" style:color="var(--kmp-power)"></span>{t(
                  "series_planned_energy",
                  { energy: formatNumber(plannedEnergy, locale, 0) },
                )}
              </li>
            {:else}
              <li>{t("power_learning")}</li>
            {/if}
          </ul>
        </figcaption>
        <svg {width} height={SHORT} aria-hidden="true">
          {@render grid(powerScale.ticks, powerScale.y, SHORT)}
          {@render past(SHORT)}
          <path
            d={stepPath(measuredPower, x, powerScale.y)}
            fill="none"
            stroke="var(--kmp-measured)"
            stroke-width="2"
            stroke-linejoin="round"
          />
          <path
            d={stepPath(expectedPower, x, powerScale.y)}
            fill="none"
            stroke="var(--kmp-power)"
            stroke-width="1.5"
            stroke-dasharray="5 4"
            stroke-linejoin="round"
          />
          <path
            d={stepPath(plannedPower, x, powerScale.y)}
            fill="none"
            stroke="var(--kmp-power)"
            stroke-width="2"
            stroke-linejoin="round"
          />
        </svg>
      </figure>
    {/if}

    <figure class="kmp-panel">
      <figcaption class="kmp-panel-head">
        <h3>
          {currency ? t("panel_price_unit", { currency }) : t("panel_price")}
        </h3>
        {#if priceEnabled && averagePrice !== null}
          <ul class="kmp-legend">
            <li>
              <span class="kmp-key area" style:color="var(--kmp-dear)"
              ></span>{t("series_price_dear")}
            </li>
            <li>
              <span class="kmp-key dashed"></span>{t("series_price_average", {
                value: formatNumber(averagePrice, locale, priceDigits),
              })}
            </li>
            <li>
              <span class="kmp-key area" style:color="var(--kmp-cheap)"
              ></span>{t("series_price_cheap")}
            </li>
          </ul>
        {/if}
      </figcaption>
      {#if !priceEnabled}
        <p class="kmp-note">{t("price_off")}</p>
      {:else if averagePrice === null}
        <p class="kmp-note">{t("price_missing")}</p>
      {:else}
        <svg {width} height={SHORT} aria-hidden="true">
          <defs>
            <clipPath id="{uid}-dear">
              <rect x="0" y="0" {width} height={averageY} />
            </clipPath>
            <clipPath id="{uid}-cheap">
              <rect
                x="0"
                y={averageY}
                {width}
                height={Math.max(SHORT - averageY, 0)}
              />
            </clipPath>
          </defs>
          {@render grid(priceScale.ticks, priceScale.y, SHORT)}
          {@render past(SHORT)}
          {#each [{ side: "dear", color: "var(--kmp-dear)" }, { side: "cheap", color: "var(--kmp-cheap)" }] as half (half.side)}
            <g clip-path="url(#{uid}-{half.side})">
              <path
                d={stepArea(price, x, priceScale.y, averagePrice)}
                fill={half.color}
                opacity="0.22"
              />
              <path
                d={stepPath(price, x, priceScale.y)}
                fill="none"
                stroke={half.color}
                stroke-width="2"
                stroke-linejoin="round"
              />
            </g>
          {/each}
          <line
            x1={GUTTER}
            x2={GUTTER + plotWidth}
            y1={averageY}
            y2={averageY}
            stroke="var(--kmp-ink-muted)"
            stroke-dasharray="6 4"
          />
        </svg>
      {/if}
    </figure>

    <svg {width} height="20" aria-hidden="true">
      {#each ticks as tick (tick)}
        <text
          x={x(tick)}
          y="14"
          text-anchor={x(tick) > GUTTER + plotWidth - 24 ? "end" : "middle"}
          font-size="11"
          fill="var(--text-color-kumo-subtle)">{clock(tick)}</text
        >
      {/each}
      {#if hasPast}
        <text
          x={nowX}
          y="14"
          text-anchor="middle"
          font-size="11"
          font-weight="600"
          fill="var(--text-color-kumo-default)">{t("card_now")}</text
        >
      {/if}
    </svg>

    {#if crosshair !== null}
      <div
        class="kmp-crosshair"
        style:left="{crosshair}px"
        style:top="{cursorTop}px"
        style:height="{cursorHeight}px"
      ></div>
    {/if}

    {#if selected && selectedTime !== null}
      <div
        class="kmp-tooltip"
        style:left="{tooltipLeft}px"
        bind:offsetWidth={tooltipWidth}
      >
        <strong
          >{selected.past
            ? clock(selectedTime)
            : t("tooltip_forecast", { time: clock(selectedTime) })}</strong
        >
        {#if selected.past}
          <dl>
            {#if hasForecast}
              <dt>{formatTemperature(selectedOutdoor, locale)}</dt>
              <dd>
                <span class="kmp-key" style:color="var(--kmp-outdoor)"
                ></span>{t("step_outdoor_sensor")}
              </dd>
            {/if}
            <dt>{formatTemperature(selectedSent, locale)}</dt>
            <dd>
              <span class="kmp-key" style:color="var(--kmp-sent)"></span>{t(
                selected.paused ? "series_sent_paused" : "series_sent",
              )}
            </dd>
            <dt>{formatTemperature(selectedIndoor, locale)}</dt>
            <dd>
              <span class="kmp-key" style:color="var(--kmp-measured)"></span>{t(
                "panel_indoor",
              )}
            </dd>
            {#if hasPredicted}
              <dt>{formatTemperature(selected.predicted, locale)}</dt>
              <dd>
                <span class="kmp-key dashed" style:color="var(--kmp-indoor)"
                ></span>{t("series_indoor_forecast", { lead })}
              </dd>
            {/if}
            {#if selectedSupply !== null}
              <dt>{formatTemperature(selectedSupply, locale)}</dt>
              <dd>
                <span class="kmp-key" style:color="var(--kmp-measured)"
                ></span>{t("series_supply_measured")}
              </dd>
            {/if}
            {#if selectedReturn !== null}
              <dt>{formatTemperature(selectedReturn, locale)}</dt>
              <dd>
                <span class="kmp-key dotted" style:color="var(--kmp-return)"
                ></span>{t("series_return_measured")}
              </dd>
            {/if}
            {#if selectedSetpoint !== null}
              <dt>{formatTemperature(selectedSetpoint, locale)}</dt>
              <dd>
                <span class="kmp-key dashed" style:color="var(--kmp-setpoint)"
                ></span>{t("series_heat_pump_setpoint")}
              </dd>
            {/if}
            {#if selectedTank !== null}
              <dt>{formatTemperature(selectedTank, locale)}</dt>
              <dd>
                <span class="kmp-key" style:color="var(--kmp-tank)"></span>{t(
                  "series_tank",
                )}
              </dd>
            {/if}
            {#if hasSupply && selected.supply !== undefined && selected.supply !== null}
              <dt>{formatTemperature(selected.supply, locale)}</dt>
              <dd>
                <span class="kmp-key" style:color="var(--kmp-supply)"></span>{t(
                  "series_supply_curve",
                )}
              </dd>
            {/if}
            {#if selectedPower !== null}
              <dt>{formatPower(selectedPower, locale)}</dt>
              <dd>
                <span class="kmp-key" style:color="var(--kmp-measured)"
                ></span>{t("series_power_measured")}
              </dd>
            {/if}
            {#if selectedExpectedPower !== null}
              <dt>{formatPower(selectedExpectedPower, locale)}</dt>
              <dd>
                <span class="kmp-key dashed" style:color="var(--kmp-power)"
                ></span>{t("series_power_expected")}
              </dd>
            {/if}
            {#if selectedPrice !== undefined && selectedPrice !== null}
              <dt>{selectedPriceText}</dt>
              <dd>
                <span class="kmp-key" style:color={selectedPriceColor}
                ></span>{t("series_price")}
              </dd>
            {/if}
          </dl>
        {:else}
          <dl>
            <dt>{formatSigned(selectedChange, locale)}&nbsp;°C</dt>
            <dd>
              <span
                class="kmp-key area"
                style:color={selectedWay
                  ? `var(--kmp-${selectedWay})`
                  : "var(--kmp-axis)"}
              ></span>{selectedLabel}
            </dd>
            <dt>{formatTemperature(selected.simulated_outdoor, locale)}</dt>
            <dd>
              <span
                class="kmp-key"
                class:none={!hasForecast}
                style:color="var(--kmp-sent)"
              ></span>{t("series_sent")}
            </dd>
            {#if forecastAhead && selected.outdoor !== undefined && selected.outdoor !== null}
              <dt>{formatTemperature(selected.outdoor, locale)}</dt>
              <dd>
                <span class="kmp-key dashed" style:color="var(--kmp-outdoor)"
                ></span>{t("series_outdoors")}
              </dd>
            {/if}
            <dt>{formatTemperature(selected.indoor, locale)}</dt>
            <dd>
              <span class="kmp-key" style:color="var(--kmp-indoor)"></span>{t(
                "panel_indoor",
              )}
            </dd>
            {#if hasSupply && selected.supply !== undefined && selected.supply !== null}
              <dt>{formatTemperature(selected.supply, locale)}</dt>
              <dd>
                <span class="kmp-key" style:color="var(--kmp-supply)"></span>{t(
                  "series_supply",
                )}
              </dd>
            {/if}
            {#if selectedPower !== null}
              <dt>{formatPower(selectedPower, locale)}</dt>
              <dd>
                <span class="kmp-key" style:color="var(--kmp-power)"></span>{t(
                  "series_power_planned",
                )}
              </dd>
            {/if}
            {#if selectedPrice !== undefined && selectedPrice !== null}
              <dt>{selectedPriceText}</dt>
              <dd>
                <span class="kmp-key" style:color={selectedPriceColor}
                ></span>{t("series_price")}
              </dd>
            {/if}
          </dl>
        {/if}
      </div>
    {/if}
  </div>
</div>
