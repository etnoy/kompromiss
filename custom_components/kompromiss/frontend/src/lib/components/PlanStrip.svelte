<script lang="ts">
  import type { PlanPoint } from "../card.js";
  import { formatClock } from "../format.js";
  import type { Translate } from "../i18n/translations.js";

  let {
    indoor,
    power,
    prices,
    past = [],
    forecast = [],
    pastHours = 0,
    now,
    hours,
    minimum,
    maximum,
    target,
    t,
    locale,
    hour12,
  }: {
    indoor: PlanPoint[];
    power: PlanPoint[];
    // Empty unless prices steer the plan.
    prices: PlanPoint[];
    // Measured indoor temperature before now, and what the plan made three
    // hours earlier expected.
    past?: PlanPoint[];
    forecast?: PlanPoint[];
    pastHours?: number;
    now: number;
    hours: number;
    minimum: number | null;
    maximum: number | null;
    target: number | null;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  // The drawing is 100 units wide. Indoor temperature takes the top, heat the
  // strip below it and the electricity price, when there is one, the bottom.
  const INDOOR_TOP = 3;
  const INDOOR_BOTTOM = 37;
  const HEAT_TOP = 42;
  const HEAT_BOTTOM = 58;
  const PRICE_TOP = 64;
  const PRICE_BOTTOM = 76;

  const end = $derived(
    Math.min(
      now + hours * 3_600_000,
      Math.max(...indoor.map((point) => point.end), now + 3_600_000),
    ),
  );

  // The strip starts before now only when there is something to show there.
  const begin = $derived(
    past.length > 0 && pastHours > 0 ? now - pastHours * 3_600_000 : now,
  );

  function x(time: number) {
    return (
      ((Math.min(Math.max(time, begin), end) - begin) / (end - begin)) * 100
    );
  }

  const nowAt = $derived(x(now));

  const range = $derived.by(() => {
    const values = [...indoor, ...past, ...forecast].map(
      (point) => point.value,
    );

    for (const value of [minimum, maximum, target]) {
      if (value !== null) {
        values.push(value);
      }
    }

    return { low: Math.min(...values) - 0.4, high: Math.max(...values) + 0.4 };
  });

  function y(value: number) {
    const share = (value - range.low) / (range.high - range.low);

    return INDOOR_BOTTOM - share * (INDOOR_BOTTOM - INDOOR_TOP);
  }

  // A point at the middle of each step, and the first value held from now.
  const line = $derived.by(() => {
    if (indoor.length === 0) {
      return "";
    }

    const points = [
      `${nowAt} ${y(indoor[0].value)}`,
      ...indoor.map(
        (point) => `${x((point.start + point.end) / 2)} ${y(point.value)}`,
      ),
    ];

    return `M${points.join(" L")}`;
  });

  // A line through the middle of each step, broken where steps are missing.
  function trace(points: readonly PlanPoint[]) {
    let path = "";
    let previous: number | undefined;

    for (const point of points) {
      const command = previous === point.start ? "L" : "M";
      path += `${command}${x((point.start + point.end) / 2)} ${y(point.value)}`;
      previous = point.end;
    }

    return path;
  }

  const pastLine = $derived(trace(past));

  // Between the measured and the forecast temperature, where both exist.
  const miss = $derived.by(() => {
    const forecastAt = new Map(forecast.map((point) => [point.start, point]));
    let path = "";
    let run: PlanPoint[] = [];

    const close = () => {
      if (run.length > 1) {
        const top = run.map(
          (point) => `${x((point.start + point.end) / 2)} ${y(point.value)}`,
        );

        const bottom = run
          .toReversed()
          .map(
            (point) =>
              `${x((point.start + point.end) / 2)} ${y(forecastAt.get(point.start)?.value ?? point.value)}`,
          );

        path += `M${[...top, ...bottom].join(" L")}Z`;
      }

      run = [];
    };

    for (const point of past) {
      const previous = run.at(-1);

      if (
        !forecastAt.has(point.start) ||
        (previous && previous.end !== point.start)
      ) {
        close();
      }

      if (forecastAt.has(point.start)) {
        run.push(point);
      }
    }

    close();

    return path;
  });

  const forecastLine = $derived(trace(forecast));

  const most = $derived(Math.max(...power.map((point) => point.value), 1));

  const bars = $derived(
    power
      .filter((point) => point.value > 0)
      .map((point) => {
        const left = x(point.start);
        const width = x(point.end) - left;
        const height = (point.value / most) * (HEAT_BOTTOM - HEAT_TOP);

        return {
          x: left + width * 0.1,
          width: width * 0.8,
          y: HEAT_BOTTOM - height,
          height,
        };
      }),
  );

  // A step line from cheapest to dearest over the hours shown.
  const priceLine = $derived.by(() => {
    if (prices.length === 0) {
      return "";
    }

    const values = prices.map((point) => point.value);
    const low = Math.min(...values);
    const spread = Math.max(...values) - low || 1;

    const level = (value: number) =>
      PRICE_BOTTOM - ((value - low) / spread) * (PRICE_BOTTOM - PRICE_TOP);

    return prices
      .map(
        (point, index) =>
          `${index === 0 ? "M" : "L"}${x(point.start)} ${level(point.value)} H${x(point.end)}`,
      )
      .join(" ");
  });

  const height = $derived(prices.length > 0 ? PRICE_BOTTOM + 2 : HEAT_BOTTOM);

  const ticks = $derived.by(() => {
    const last = {
      at: 100,
      align: "end",
      text: formatClock(end, locale, hour12),
    };

    if (begin === now) {
      return [
        { at: 0, align: "start", text: t("card_now") },
        {
          at: 50,
          align: "middle",
          text: formatClock((now + end) / 2, locale, hour12),
        },
        last,
      ];
    }

    const ticks = [{ at: nowAt, align: "middle", text: t("card_now") }, last];

    // The start of the strip, unless it would run into "Now".
    return nowAt > 18
      ? [
          { at: 0, align: "start", text: formatClock(begin, locale, hour12) },
          ...ticks,
        ]
      : ticks;
  });

  const label = $derived(
    [
      t(prices.length > 0 ? "card_chart_label_prices" : "card_chart_label", {
        hours,
      }),
      begin === now ? "" : t("card_chart_past", { past: pastHours }),
    ]
      .join(" ")
      .trim(),
  );
</script>

<figure class="kc-plan">
  <svg
    viewBox={`0 0 100 ${height}`}
    data-prices={prices.length > 0}
    preserveAspectRatio="none"
    role="img"
    aria-label={label}
  >
    {#if begin !== now}
      <rect
        class="kc-plan-past"
        x="0"
        y={INDOOR_TOP - 3}
        width={nowAt}
        height={INDOOR_BOTTOM - INDOOR_TOP + 6}
      />
      <line class="kc-plan-now" x1={nowAt} x2={nowAt} y1="0" y2={height} />
    {/if}
    {#if minimum !== null && maximum !== null}
      <rect
        class="kc-plan-band"
        x="0"
        width="100"
        y={y(maximum)}
        height={y(minimum) - y(maximum)}
      />
    {/if}
    {#if target !== null}
      <line
        class="kc-plan-target"
        x1="0"
        x2="100"
        y1={y(target)}
        y2={y(target)}
      />
    {/if}
    <line
      class="kc-plan-floor"
      x1="0"
      x2="100"
      y1={HEAT_BOTTOM}
      y2={HEAT_BOTTOM}
    />
    {#each bars as bar, index (index)}
      <rect
        class="kc-plan-heat"
        x={bar.x}
        y={bar.y}
        width={bar.width}
        height={bar.height}
      />
    {/each}
    {#if miss}
      <path class="kc-plan-miss" d={miss} />
    {/if}
    {#if forecastLine}
      <path class="kc-plan-forecast" d={forecastLine} />
    {/if}
    {#if pastLine}
      <path class="kc-plan-measured" d={pastLine} />
    {/if}
    <path class="kc-plan-indoor" d={line} />
    {#if priceLine}
      <path class="kc-plan-price" d={priceLine} />
    {/if}
  </svg>
  <div class="kc-plan-ticks" aria-hidden="true">
    {#each ticks as tick (tick.at)}
      <span data-align={tick.align} style={`left: ${tick.at}%`}
        >{tick.text}</span
      >
    {/each}
  </div>
</figure>
