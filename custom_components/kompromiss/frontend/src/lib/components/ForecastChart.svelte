<script lang="ts">
  import {
    adjustment,
    definedValues,
    hourTicks,
    linear,
    linePath,
    niceDomain,
    priceSegments,
    segmentAt,
    segments,
    stepArea,
    stepPath,
    tickDigits,
    type Segment,
  } from "../chart.js";
  import {
    formatClock,
    formatNumber,
    formatPower,
    formatSigned,
    formatTemperature,
  } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import type { PlanStep, PricePoint } from "../types.js";

  let {
    plan,
    prices,
    priceEnabled,
    currency,
    target,
    minimum,
    maximum,
    t,
    locale,
    hour12,
  }: {
    plan: readonly PlanStep[];
    prices: readonly PricePoint[];
    priceEnabled: boolean;
    currency: string | null;
    target: number;
    minimum: number;
    maximum: number;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  // Left gutter holds the y tick labels; keep in step with --kmp-gutter.
  const GUTTER = 48;
  const RIGHT = 8;
  const TALL = 128;
  const SHORT = 80;

  // Clip paths need ids that are unique on the page.
  const uid = $props.id();

  let width = $state(720);
  let hovered = $state<number | null>(null);
  let pointerX = $state(0);

  const plotWidth = $derived(Math.max(width - GUTTER - RIGHT, 120));
  const start = $derived(Date.parse(plan[0]?.start ?? ""));
  const end = $derived(Date.parse(plan.at(-1)?.end ?? ""));
  const hours = $derived(Math.round((end - start) / 3_600_000));
  const x = $derived(linear([start, end], [GUTTER, GUTTER + plotWidth]));
  const ticks = $derived(hourTicks(start, end, plotWidth < 420 ? 4 : 2));

  // Up means the heat pump is told it is colder outside, so it heats more.
  const change = $derived(segments(plan, (step) => adjustment(step.offset)));
  const indoor = $derived(segments(plan, (step) => step.indoor));
  const outdoor = $derived(segments(plan, (step) => step.outdoor ?? null));
  const sent = $derived(segments(plan, (step) => step.simulated_outdoor));
  const power = $derived(segments(plan, (step) => step.power));
  const supply = $derived(segments(plan, (step) => step.supply ?? null));
  const price = $derived(priceSegments(prices, start, end));

  const hasForecast = $derived(definedValues(outdoor).length > 0);
  const hasSupply = $derived(definedValues(supply).length > 0);

  function scale(values: number[], minSpan: number, height: number) {
    const { domain, ticks: yTicks } = niceDomain(values, minSpan);

    return { y: linear(domain, [height - 1, 6]), ticks: yTicks, domain };
  }

  // Symmetric around zero, so heating more and holding back get equal room.
  const changeScale = $derived.by(() => {
    const largest = Math.max(
      ...definedValues(change).map((value) => Math.abs(value)),
      1,
    );

    return scale([-largest, largest], 2, TALL);
  });

  const indoorScale = $derived(
    scale([...definedValues(indoor), minimum, maximum], 2, TALL),
  );

  // The forecast and the temperature sent share one scale, so the gap between
  // them is the heating adjustment drawn at its real size.
  const outdoorScale = $derived(
    scale([...definedValues(outdoor), ...definedValues(sent)], 4, TALL),
  );

  // One shaded band per step between the forecast and what is sent: below the
  // forecast the heat pump is told it is colder, so it heats more.
  const gaps = $derived.by(() => {
    const bands: {
      index: number;
      way: "more" | "less";
      x: number;
      y: number;
      width: number;
      height: number;
    }[] = [];

    for (const [index, step] of plan.entries()) {
      const forecast = step.outdoor;
      const told = step.simulated_outdoor;

      if (
        forecast === undefined ||
        forecast === null ||
        told === null ||
        Math.abs(told - forecast) < 0.05
      ) {
        continue;
      }

      const left = x(Date.parse(step.start));
      const top = outdoorScale.y(Math.max(told, forecast));

      bands.push({
        index,
        way: told < forecast ? "more" : "less",
        x: left,
        y: top,
        width: Math.max(x(Date.parse(step.end)) - left, 1),
        height: Math.max(outdoorScale.y(Math.min(told, forecast)) - top, 1),
      });
    }

    return bands;
  });

  const supplyScale = $derived(scale(definedValues(supply), 4, SHORT));

  const powerScale = $derived.by(() => {
    const kilowatts = definedValues(power).map((value) => value / 1000);

    return scale([0, ...kilowatts], 1, SHORT);
  });

  const priceScale = $derived(scale(definedValues(price), 0.1, SHORT));

  const zero = $derived(changeScale.y(0));

  const selected = $derived(hovered === null ? undefined : plan[hovered]);

  const selectedChange = $derived(adjustment(selected?.offset ?? null));

  const selectedPrice = $derived.by(() => {
    if (!selected) {
      return;
    }

    return segmentAt(price, Date.parse(selected.start))?.value ?? undefined;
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

  function bar(item: Segment, y: (value: number) => number, height: number) {
    const left = x(item.start);
    const full = x(item.end) - left;
    // A 2px gap between bars, unless the bars are too thin to spare it.
    const gap = full > 4 ? 2 : 0;
    const top = y((item.value ?? 0) / 1000);

    return {
      x: left + gap / 2,
      y: Math.min(top, height - 1),
      width: Math.max(full - gap, 1),
      height: Math.max(height - 1 - top, 0),
    };
  }

  function track(event: PointerEvent & { currentTarget: HTMLElement }) {
    const local =
      event.clientX - event.currentTarget.getBoundingClientRect().left;

    if (local < GUTTER || local > GUTTER + plotWidth) {
      hovered = null;

      return;
    }

    const time = start + ((local - GUTTER) / plotWidth) * (end - start);

    const index = plan.findIndex(
      (step) => Date.parse(step.start) <= time && time < Date.parse(step.end),
    );

    hovered = index === -1 ? null : index;
    pointerX = local;
  }

  function keys(event: KeyboardEvent) {
    const last = plan.length - 1;
    const current = hovered ?? -1;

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
    hovered = next;
    pointerX = x(Date.parse(plan[hovered]?.start ?? "")) + 20;
  }

  const crosshair = $derived(
    selected
      ? x((Date.parse(selected.start) + Date.parse(selected.end)) / 2)
      : null,
  );

  // Keep the tooltip inside the chart: flip it left of the pointer near the edge.
  const tooltipLeft = $derived(
    pointerX + 16 + 224 > width
      ? Math.max(pointerX - 16 - 224, 0)
      : pointerX + 16,
  );

  const selectedWay = $derived(direction(selectedChange));

  const changeKey = {
    more: "series_more",
    less: "series_less",
    none: "series_none",
  } as const;

  const selectedLabel = $derived(t(changeKey[selectedWay ?? "none"]));

  // What a screen reader announces as the arrow keys move between steps.
  const readout = $derived.by(() => {
    if (!selected) {
      return t("chart_hint");
    }

    return [
      clock(Date.parse(selected.start)),
      `${selectedLabel} ${formatSigned(selectedChange, locale)} °C`,
      `${t("series_sent")} ${formatTemperature(selected.simulated_outdoor, locale)}`,
      ...(hasForecast
        ? [
            `${t("series_forecast")} ${formatTemperature(selected.outdoor ?? null, locale)}`,
          ]
        : []),
      `${t("panel_indoor")} ${formatTemperature(selected.indoor, locale)}`,
      `${t("series_supply")} ${formatTemperature(selected.supply ?? null, locale)}`,
      `${t("series_power")} ${formatPower(selected.power, locale)}`,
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
        ? formatSigned(tick, locale, tickDigits(yTicks))
        : formatNumber(tick, locale, tickDigits(yTicks))}</text
    >
  {/each}
{/snippet}

{#snippet cursor(height: number)}
  {#if crosshair !== null}
    <line
      x1={crosshair}
      x2={crosshair}
      y1="0"
      y2={height}
      stroke="var(--text-color-kumo-subtle)"
      stroke-width="1"
    />
  {/if}
{/snippet}

<!-- The chart reads values for the step under the pointer or the arrow keys. -->
<div
  class="kmp-chart"
  style:--kmp-gutter="{GUTTER}px"
  tabindex="0"
  role="slider"
  aria-label={t("chart_label", { hours })}
  aria-valuemin={0}
  aria-valuemax={Math.max(plan.length - 1, 0)}
  aria-valuenow={hovered ?? 0}
  aria-valuetext={readout}
  onkeydown={keys}
  onblur={() => (hovered = null)}
>
  <header class="kmp-chart-head">
    <h2>{t("chart_label", { hours })}</h2>
    <small>{t("chart_hint")}</small>
  </header>

  <div
    class="kmp-plot"
    role="presentation"
    bind:clientWidth={width}
    onpointermove={track}
    onpointerleave={() => (hovered = null)}
  >
    <figure class="kmp-panel">
      <figcaption class="kmp-panel-head">
        <h3>{t("panel_change")}, °C</h3>
        <ul class="kmp-legend">
          <li>
            <span class="kmp-key area" style:color="var(--kmp-more)"></span>{t(
              "series_more",
            )}
          </li>
          <li>
            <span class="kmp-key area" style:color="var(--kmp-less)"></span>{t(
              "series_less",
            )}
          </li>
        </ul>
      </figcaption>
      <svg {width} height={TALL} aria-hidden="true">
        <defs>
          <clipPath id="{uid}-above">
            <rect x="0" y="0" {width} height={zero} />
          </clipPath>
          <clipPath id="{uid}-below">
            <rect x="0" y={zero} {width} height={Math.max(TALL - zero, 0)} />
          </clipPath>
        </defs>
        {@render grid(changeScale.ticks, changeScale.y, TALL, true)}
        {#each [{ side: "above", color: "var(--kmp-more)" }, { side: "below", color: "var(--kmp-less)" }] as half (half.side)}
          <g clip-path="url(#{uid}-{half.side})">
            <path
              d={stepArea(change, x, changeScale.y, 0)}
              fill={half.color}
              opacity="0.2"
            />
            <path
              d={stepPath(change, x, changeScale.y)}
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
          y1={zero}
          y2={zero}
          stroke="var(--kmp-axis)"
        />
        {@render cursor(TALL)}
      </svg>
    </figure>

    {#if hasForecast}
      <figure class="kmp-panel">
        <figcaption class="kmp-panel-head">
          <h3>{t("panel_outdoor_sent")}, °C</h3>
          <ul class="kmp-legend">
            <li>
              <span class="kmp-key dashed" style:color="var(--kmp-outdoor)"
              ></span>{t("series_forecast")}
            </li>
            <li>
              <span class="kmp-key" style:color="var(--kmp-sent)"></span>{t(
                "series_sent",
              )}
            </li>
          </ul>
        </figcaption>
        <svg {width} height={TALL} aria-hidden="true">
          {@render grid(outdoorScale.ticks, outdoorScale.y, TALL)}
          {#each gaps as gap (gap.index)}
            <rect
              x={gap.x}
              y={gap.y}
              width={gap.width}
              height={gap.height}
              fill="var(--kmp-{gap.way})"
              opacity={hovered === gap.index ? 0.4 : 0.2}
            />
          {/each}
          <path
            d={stepPath(outdoor, x, outdoorScale.y)}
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
          {@render cursor(TALL)}
        </svg>
      </figure>
    {/if}

    <figure class="kmp-panel">
      <figcaption class="kmp-panel-head">
        <h3>{t("panel_projected_indoor")}, °C</h3>
        <ul class="kmp-legend">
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
        {#each [minimum, maximum] as edge (edge)}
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
        <path
          d={linePath(indoor, x, indoorScale.y)}
          fill="none"
          stroke="var(--kmp-indoor)"
          stroke-width="2"
          stroke-linejoin="round"
          stroke-linecap="round"
        />
        {@render cursor(TALL)}
      </svg>
    </figure>

    {#if hasSupply}
      <figure class="kmp-panel">
        <figcaption class="kmp-panel-head">
          <h3>{t("panel_projected_supply")}, °C</h3>
        </figcaption>
        <svg {width} height={SHORT} aria-hidden="true">
          {@render grid(supplyScale.ticks, supplyScale.y, SHORT)}
          <path
            d={stepPath(supply, x, supplyScale.y)}
            fill="none"
            stroke="var(--kmp-supply)"
            stroke-width="2"
            stroke-linejoin="round"
          />
          {@render cursor(SHORT)}
        </svg>
      </figure>
    {/if}

    <figure class="kmp-panel">
      <figcaption class="kmp-panel-head">
        <h3>{t("panel_power")}, kW</h3>
      </figcaption>
      <svg {width} height={SHORT} aria-hidden="true">
        {@render grid(powerScale.ticks, powerScale.y, SHORT)}
        {#each power as item, index (item.start)}
          {#if item.value !== null && item.value > 0}
            {@const rect = bar(item, powerScale.y, SHORT)}
            <rect
              x={rect.x}
              y={rect.y}
              width={rect.width}
              height={rect.height}
              rx={Math.min(2, rect.width / 2)}
              fill="var(--kmp-heat)"
              opacity={hovered === null || hovered === index ? 1 : 0.55}
            />
          {/if}
        {/each}
        <line
          x1={GUTTER}
          x2={GUTTER + plotWidth}
          y1={SHORT - 0.5}
          y2={SHORT - 0.5}
          stroke="var(--kmp-axis)"
        />
      </svg>
    </figure>

    <figure class="kmp-panel">
      <figcaption class="kmp-panel-head">
        <h3>
          {currency ? t("panel_price_unit", { currency }) : t("panel_price")}
        </h3>
      </figcaption>
      {#if !priceEnabled}
        <p class="kmp-note">{t("price_off")}</p>
      {:else if price.length === 0}
        <p class="kmp-note">{t("price_missing")}</p>
      {:else}
        <svg {width} height={SHORT} aria-hidden="true">
          {@render grid(priceScale.ticks, priceScale.y, SHORT)}
          <path
            d={stepPath(price, x, priceScale.y)}
            fill="none"
            stroke="var(--kmp-price)"
            stroke-width="2"
            stroke-linejoin="round"
          />
          {@render cursor(SHORT)}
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
    </svg>

    {#if selected}
      <div class="kmp-tooltip" style:left="{tooltipLeft}px">
        <strong
          >{clock(Date.parse(selected.start))}–{clock(
            Date.parse(selected.end),
          )}</strong
        >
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
          {#if hasForecast && selected.outdoor !== undefined && selected.outdoor !== null}
            <dt>{formatTemperature(selected.outdoor, locale)}</dt>
            <dd>
              <span class="kmp-key dashed" style:color="var(--kmp-outdoor)"
              ></span>{t("series_forecast")}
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
          <dt>{formatPower(selected.power, locale)}</dt>
          <dd>
            <span class="kmp-key block" style:color="var(--kmp-heat)"></span>{t(
              "series_power",
            )}
          </dd>
          {#if selectedPrice !== undefined && selectedPrice !== null}
            <dt>{formatNumber(selectedPrice, locale, priceDigits)}</dt>
            <dd>
              <span class="kmp-key" style:color="var(--kmp-price)"></span>{t(
                "series_price",
              )}
            </dd>
          {/if}
        </dl>
      </div>
    {/if}
  </div>
</div>
