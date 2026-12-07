<script lang="ts">
  import type { PlanPoint } from "../card.js";
  import { formatClock } from "../format.js";
  import type { Translate } from "../i18n/translations.js";

  let {
    indoor,
    power,
    prices,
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

  function x(time: number) {
    return ((Math.min(Math.max(time, now), end) - now) / (end - now)) * 100;
  }

  const range = $derived.by(() => {
    const values = indoor.map((point) => point.value);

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
      `0 ${y(indoor[0].value)}`,
      ...indoor.map(
        (point) => `${x((point.start + point.end) / 2)} ${y(point.value)}`,
      ),
    ];

    return `M${points.join(" L")}`;
  });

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

  const ticks = $derived([
    { at: 0, text: t("card_now") },
    { at: 50, text: formatClock((now + end) / 2, locale, hour12) },
    { at: 100, text: formatClock(end, locale, hour12) },
  ]);
</script>

<figure class="kc-plan">
  <svg
    viewBox={`0 0 100 ${height}`}
    data-prices={prices.length > 0}
    preserveAspectRatio="none"
    role="img"
    aria-label={t(
      prices.length > 0 ? "card_chart_label_prices" : "card_chart_label",
      { hours },
    )}
  >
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
    <path class="kc-plan-indoor" d={line} />
    {#if priceLine}
      <path class="kc-plan-price" d={priceLine} />
    {/if}
  </svg>
  <div class="kc-plan-ticks" aria-hidden="true">
    {#each ticks as tick (tick.at)}
      <span data-at={tick.at} style={`left: ${tick.at}%`}>{tick.text}</span>
    {/each}
  </div>
</figure>
