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

  const pastSteps = $derived(steps.filter((step) => step.past));
  const planned = $derived(steps.filter((step) => !step.past));

  function pastCombined(
    sensors: ReadonlyArray<ReadonlyArray<RecordedPoint>>,
    combine: (values: Array<number>, sensors: number) => number | null,
    pick: (step: TimelineStep) => number | null,
  ) {
    return hasPast &&
      sensors.length > 0 &&
      sensors.every((points) => points.length > 0)
      ? combinedSegments(sensors, combine, start, now)
      : segments(pastSteps, pick);
  }

  const measured = $derived(
    pastCombined(recordedIndoor, median, (step) => step.indoor),
  );

  const indoor = $derived(segments(planned, (step) => step.indoor));

  const predicted = $derived(segments(pastSteps, (step) => step.predicted));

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
    pastCombined(
      [withoutHandBack(recordedSent)],
      median,
      (step) => step.simulated_outdoor,
    ),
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
    ...segments(planned, (step) => step.supply ?? null),
  ]);

  const measuredSupply = $derived(
    pastCombined([recordedSupply], median, (step) => step.supply_measured),
  );

  const setpointSupply = $derived(
    pastCombined([recordedSetpoint], median, (step) => step.supply_setpoint),
  );

  const returnSupply = $derived(
    pastCombined([recordedReturn], median, (step) => step.supply_return),
  );

  const tankWater = $derived(
    pastCombined([recordedTank], median, (step) => step.tank),
  );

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
    ...segments(pastSteps, (step) => step.price),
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

  const selectedPrice = $derived(
    selectedTime === null
      ? null
      : (segmentAt(price, selectedTime)?.value ?? null),
  );

  const selectedPriceText = $derived.by(() => {
    if (selectedPrice === null) {
      return null;
    }

    const number = formatNumber(selectedPrice, locale, priceDigits);

    return currency ? `${number}\u{A0}${currency}/kWh` : number;
  });

  const selectedPriceColor = $derived.by(() => {
    if (selectedPrice === null || averagePrice === null) {
      return "price";
    }

    return selectedPrice > averagePrice ? "dear" : "cheap";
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

  const selectedTitle = $derived.by(() => {
    if (!selected || selectedTime === null) {
      return null;
    }

    const time = clock(selectedTime);

    return selected.past ? time : t("tooltip_forecast", { time });
  });

  function row(label: string, value: string | null, color: string, kind = "") {
    return { label, value, color, kind };
  }

  function rowsFor(step: TimelineStep) {
    const degrees = (value: number | null) => formatTemperature(value, locale);

    const known = (value: number | null) =>
      value === null ? null : degrees(value);

    const watts = (value: number | null) =>
      value === null ? null : formatPower(value, locale);

    const curve = known(step.supply ?? null);
    const price = row(t("series_price"), selectedPriceText, selectedPriceColor);

    if (step.past) {
      return [
        row(
          t("step_outdoor_sensor"),
          hasForecast ? degrees(selectedOutdoor) : null,
          "outdoor",
        ),
        row(
          t(step.paused ? "series_sent_paused" : "series_sent"),
          degrees(selectedSent),
          "sent",
        ),
        row(t("panel_indoor"), degrees(selectedIndoor), "measured"),
        row(
          t("series_indoor_forecast", { lead }),
          hasPredicted ? degrees(step.predicted) : null,
          "indoor",
          "dashed",
        ),
        row(t("series_supply_measured"), known(selectedSupply), "measured"),
        row(
          t("series_return_measured"),
          known(selectedReturn),
          "return",
          "dotted",
        ),
        row(
          t("series_heat_pump_setpoint"),
          known(selectedSetpoint),
          "setpoint",
          "dashed",
        ),
        row(t("series_tank"), known(selectedTank), "tank"),
        row(t("series_supply_curve"), curve, "supply"),
        row(t("series_power_measured"), watts(selectedPower), "measured"),
        row(
          t("series_power_expected"),
          watts(selectedExpectedPower),
          "power",
          "dashed",
        ),
        price,
      ];
    }

    return [
      row(
        t(changeKey[selectedWay ?? "none"]),
        `${formatSigned(selectedChange, locale)}\u{A0}°C`,
        selectedWay ?? "axis",
        "area",
      ),
      row(
        t("series_sent"),
        degrees(selectedSent),
        "sent",
        hasForecast ? "" : "none",
      ),
      row(t("series_outdoors"), known(selectedOutdoor), "outdoor", "dashed"),
      row(t("panel_indoor"), degrees(selectedIndoor), "indoor"),
      row(t("series_supply"), curve, "supply"),
      row(t("series_power_planned"), watts(selectedPower), "power"),
      price,
    ];
  }

  const rows = $derived(
    selected ? rowsFor(selected).filter((item) => item.value !== null) : [],
  );

  const readout = $derived(
    selectedTitle === null
      ? t("chart_hint")
      : [
          selectedTitle,
          ...rows.map((item) => `${item.label} ${item.value}`),
        ].join(", "),
  );

  function clock(time: number) {
    return formatClock(time, locale, hour12);
  }
</script>

{#snippet grid(yTicks: number[], y: (value: number) => number, height: number)}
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
      >{formatNumber(tick, locale, stepDigits(yTicks[1] - yTicks[0]))}</text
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

{#snippet legend(label: string, color: string, kind = "")}
  <li>
    <span class={["kmp-key", kind]} style:color="var(--kmp-{color})"
    ></span>{label}
  </li>
{/snippet}

{#snippet trace(
  d: string,
  color: string,
  {
    dash,
    width = 2,
    cap,
  }: { dash?: string; width?: number; cap?: "round" } = {},
)}
  <path
    {d}
    fill="none"
    stroke="var(--kmp-{color})"
    stroke-width={width}
    stroke-dasharray={dash}
    stroke-linejoin="round"
    stroke-linecap={cap}
  />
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
              {@render legend(t("series_measured"), "outdoor")}
            {/if}
            {@render legend(
              t(forecastAhead ? "series_forecast" : "series_assumed"),
              "outdoor",
              "dashed",
            )}
            {@render legend(t("series_sent"), "sent")}
            {@render legend(t("series_more"), "more", "area")}
            {@render legend(t("series_less"), "less", "area")}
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
          {@render trace(stepPath(outdoor, x, outdoorScale.y), "outdoor")}
          {@render trace(stepPath(outdoorAhead, x, outdoorScale.y), "outdoor", {
            dash: "5 4",
          })}
          {@render trace(stepPath(sent, x, outdoorScale.y), "sent")}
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
            {@render legend(t("series_measured"), "measured")}
          {/if}
          {#if hasPredicted}
            {@render legend(
              t("series_indoor_forecast", { lead }),
              "indoor",
              "dashed",
            )}
            <li>
              <span class="kmp-key miss"></span>{t("series_miss_area")}
            </li>
          {/if}
          {@render legend(t("series_planned"), "indoor")}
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
        {@render trace(linePath(predicted, x, indoorScale.y), "indoor", {
          dash: "4 3",
          width: 1.5,
        })}
        {@render trace(linePath(measured, x, indoorScale.y), "measured", {
          cap: "round",
        })}
        {@render trace(linePath(indoor, x, indoorScale.y), "indoor", {
          cap: "round",
        })}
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
                {@render legend(
                  t(hasReturn ? "series_supply" : "series_measured"),
                  "measured",
                )}
              {/if}
              {#if hasReturn}
                {@render legend(t("series_return"), "return", "dotted")}
              {/if}
              {#if hasSetpoint}
                {@render legend(
                  t("series_heat_pump_setpoint"),
                  "setpoint",
                  "dashed",
                )}
              {/if}
              {#if hasTank}
                {@render legend(t("series_tank"), "tank")}
              {/if}
              {@render legend(t("series_heat_curve"), "supply")}
            </ul>
          {/if}
        </figcaption>
        <svg {width} height={SHORT} aria-hidden="true">
          {@render grid(supplyScale.ticks, supplyScale.y, SHORT)}
          {@render past(SHORT)}
          {@render trace(stepPath(supply, x, supplyScale.y), "supply")}
          {@render trace(linePath(plannedSupply, x, supplyScale.y), "supply", {
            cap: "round",
          })}
          {@render trace(
            linePath(setpointSupply, x, supplyScale.y),
            "setpoint",
            { dash: "5 3" },
          )}
          {@render trace(linePath(returnSupply, x, supplyScale.y), "return", {
            dash: "0.1 4",
            cap: "round",
          })}
          {@render trace(linePath(tankWater, x, supplyScale.y), "tank", {
            cap: "round",
          })}
          {@render trace(
            linePath(measuredSupply, x, supplyScale.y),
            "measured",
            { cap: "round" },
          )}
        </svg>
      </figure>
    {/if}

    {#if hasPower}
      <figure class="kmp-panel">
        <figcaption class="kmp-panel-head">
          <h3>{t("panel_power")}, kW</h3>
          <ul class="kmp-legend">
            {#if hasMeasuredPower}
              {@render legend(t("series_measured"), "measured")}
            {/if}
            {#if hasExpectedPower}
              {@render legend(t("series_expected"), "power", "dashed")}
            {/if}
            {#if hasPlannedPower}
              {@render legend(
                t("series_planned_energy", {
                  energy: formatNumber(plannedEnergy, locale, 0),
                }),
                "power",
              )}
            {:else}
              <li>{t("power_learning")}</li>
            {/if}
          </ul>
        </figcaption>
        <svg {width} height={SHORT} aria-hidden="true">
          {@render grid(powerScale.ticks, powerScale.y, SHORT)}
          {@render past(SHORT)}
          {@render trace(stepPath(measuredPower, x, powerScale.y), "measured")}
          {@render trace(stepPath(expectedPower, x, powerScale.y), "power", {
            dash: "5 4",
            width: 1.5,
          })}
          {@render trace(stepPath(plannedPower, x, powerScale.y), "power")}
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
            {@render legend(t("series_price_dear"), "dear", "area")}
            <li>
              <span class="kmp-key dashed"></span>{t("series_price_average", {
                value: formatNumber(averagePrice, locale, priceDigits),
              })}
            </li>
            {@render legend(t("series_price_cheap"), "cheap", "area")}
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
          {#each ["dear", "cheap"] as side (side)}
            <g clip-path="url(#{uid}-{side})">
              <path
                d={stepArea(price, x, priceScale.y, averagePrice)}
                fill="var(--kmp-{side})"
                opacity="0.22"
              />
              {@render trace(stepPath(price, x, priceScale.y), side)}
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

    {#if selectedTitle !== null}
      <div
        class="kmp-tooltip"
        style:left="{tooltipLeft}px"
        bind:offsetWidth={tooltipWidth}
      >
        <strong>{selectedTitle}</strong>
        <dl>
          {#each rows as item, index (index)}
            <dt>{item.value}</dt>
            <dd>
              <span
                class={["kmp-key", item.kind]}
                style:color="var(--kmp-{item.color})"
              ></span>{item.label}
            </dd>
          {/each}
        </dl>
      </div>
    {/if}
  </div>
</div>
