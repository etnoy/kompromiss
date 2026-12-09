<script lang="ts">
  import type { PlanPoint } from "../card.js";
  import { timeWeightedMean } from "../chart.js";
  import { formatClock } from "../format.js";
  import type { Translate } from "../i18n/translations.js";

  let {
    adjustment,
    prices,
    past = [],
    pastHours = 0,
    now,
    hours,
    t,
    locale,
    hour12,
  }: {
    adjustment: Array<PlanPoint>;
    prices: Array<PlanPoint>;
    past?: Array<PlanPoint>;
    pastHours?: number;
    now: number;
    hours: number;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  const uid = $props.id();

  const ADJUSTMENT_TOP = 2;
  const ADJUSTMENT_BOTTOM = 30;
  const PRICE_TOP = 38;
  const PRICE_BOTTOM = 56;

  const end = $derived(
    Math.min(
      now + hours * 3_600_000,
      Math.max(...adjustment.map((point) => point.end), now + 3_600_000),
    ),
  );

  const begin = $derived(
    past.length > 0 && pastHours > 0 ? now - pastHours * 3_600_000 : now,
  );

  function x(time: number) {
    return (
      ((Math.min(Math.max(time, begin), end) - begin) / (end - begin)) * 100
    );
  }

  const nowAt = $derived(x(now));

  const steps = $derived([
    ...past
      .filter((point) => point.start < now)
      .map((point) => ({ ...point, end: Math.min(point.end, now) })),
    ...adjustment
      .filter((point) => point.end > now)
      .map((point) => ({ ...point, start: Math.max(point.start, now) })),
  ]);

  const reach = $derived(
    Math.max(2, ...steps.map((point) => Math.abs(point.value))) * 1.1,
  );

  const zero = (ADJUSTMENT_TOP + ADJUSTMENT_BOTTOM) / 2;

  function adjustmentY(value: number) {
    return zero - (value / reach) * (zero - ADJUSTMENT_TOP);
  }

  function trace(
    points: ReadonlyArray<PlanPoint>,
    level: (value: number) => number,
    base: number,
  ) {
    let line = "";
    let area = "";
    let previous: number | undefined;

    for (const point of points) {
      const left = x(point.start);
      const right = x(point.end);
      const top = level(point.value);

      if (previous === point.start) {
        line += `V${top}H${right}`;
        area += `V${top}H${right}`;
      } else {
        if (area) {
          area += `V${base}Z`;
        }

        line += `M${left} ${top}H${right}`;
        area += `M${left} ${base}V${top}H${right}`;
      }

      previous = point.end;
    }

    return { line, area: area ? `${area}V${base}Z` : "" };
  }

  const adjustmentTrace = $derived(trace(steps, adjustmentY, zero));

  const priceShown = $derived(
    prices
      .filter((point) => point.end > begin && point.start < end)
      .map((point) => ({
        ...point,
        start: Math.max(point.start, begin),
        end: Math.min(point.end, end),
      })),
  );

  const average = $derived(timeWeightedMean(priceShown));

  const priceLevel = $derived.by(() => {
    const values = priceShown.map((point) => point.value);
    const low = Math.min(...values);
    const spread = Math.max(...values) - low || 1;

    return (value: number) =>
      PRICE_BOTTOM - ((value - low) / spread) * (PRICE_BOTTOM - PRICE_TOP);
  });

  const averageY = $derived(average === null ? null : priceLevel(average));

  const priceTrace = $derived.by(() => {
    return averageY === null ? null : trace(priceShown, priceLevel, averageY);
  });

  const hasPrices = $derived(priceTrace !== null);
  const height = $derived((hasPrices ? PRICE_BOTTOM : ADJUSTMENT_BOTTOM) + 2);

  const halves = $derived([
    {
      id: `${uid}-more`,
      class: "kc-plan-more",
      y: 0,
      height: zero,
    },
    {
      id: `${uid}-less`,
      class: "kc-plan-less",
      y: zero,
      height: ADJUSTMENT_BOTTOM + 2 - zero,
    },
  ]);

  const priceHalves = $derived(
    averageY === null
      ? []
      : [
          {
            id: `${uid}-dear`,
            class: "kc-plan-dear",
            y: PRICE_TOP - 2,
            height: averageY - PRICE_TOP + 2,
          },
          {
            id: `${uid}-cheap`,
            class: "kc-plan-cheap",
            y: averageY,
            height: PRICE_BOTTOM + 2 - averageY,
          },
        ],
  );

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

    return nowAt > 18
      ? [
          { at: 0, align: "start", text: formatClock(begin, locale, hour12) },
          ...ticks,
        ]
      : ticks;
  });

  const legend = $derived([
    { kind: "more", text: t("series_more") },
    { kind: "less", text: t("series_less") },
    ...(hasPrices
      ? [
          { kind: "dear", text: t("series_price_dear") },
          { kind: "cheap", text: t("series_price_cheap") },
        ]
      : []),
  ]);

  const label = $derived(
    [
      t(hasPrices ? "card_chart_label_prices" : "card_chart_label", {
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
    data-prices={hasPrices}
    preserveAspectRatio="none"
    role="img"
    aria-label={label}
  >
    <defs>
      {#each [...halves, ...priceHalves] as half (half.id)}
        <clipPath id={half.id}>
          <rect
            x="0"
            y={half.y}
            width="100"
            height={Math.max(half.height, 0)}
          />
        </clipPath>
      {/each}
    </defs>
    {#if begin !== now}
      <rect class="kc-plan-past" x="0" y="0" width={nowAt} {height} />
      <line class="kc-plan-now" x1={nowAt} x2={nowAt} y1="0" y2={height} />
    {/if}
    <line class="kc-plan-zero" x1="0" x2="100" y1={zero} y2={zero} />
    {#each halves as half (half.id)}
      <g class={half.class} clip-path={`url(#${half.id})`}>
        <path class="kc-plan-area" d={adjustmentTrace.area} />
        <path class="kc-plan-step" d={adjustmentTrace.line} />
      </g>
    {/each}
    {#if priceTrace && averageY !== null}
      {#each priceHalves as half (half.id)}
        <g class={half.class} clip-path={`url(#${half.id})`}>
          <path class="kc-plan-area" d={priceTrace.area} />
          <path class="kc-plan-step" d={priceTrace.line} />
        </g>
      {/each}
      <line
        class="kc-plan-average"
        x1="0"
        x2="100"
        y1={averageY}
        y2={averageY}
      />
    {/if}
  </svg>
  <div class="kc-plan-ticks" aria-hidden="true">
    {#each ticks as tick (tick.at)}
      <span data-align={tick.align} style={`left: ${tick.at}%`}
        >{tick.text}</span
      >
    {/each}
  </div>
  <ul class="kc-plan-legend" aria-hidden="true">
    {#each legend as item (item.kind)}
      <li data-kind={item.kind}><span></span>{item.text}</li>
    {/each}
  </ul>
</figure>
