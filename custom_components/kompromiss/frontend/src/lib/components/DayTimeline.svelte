<script lang="ts">
  import { formatClock, formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { TIP_GAP, niceTicks, priceDigits } from "../spend.js";
  import { quarterSlots } from "../timing.js";
  import type { SpendDay } from "../types.js";

  let {
    day,
    average,
    currency,
    t,
    locale,
    hour12,
  }: {
    day: SpendDay;
    average: number;
    currency: string | null;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  const LABEL_EVERY = 12;

  const slots = $derived(quarterSlots(day));

  const scale = $derived(niceTicks(Math.min(0, day.low), day.high, 3));

  const bottom = $derived(scale.values[0] ?? 0);
  const top = $derived(scale.values.at(-1) ?? 1);

  function at(price: number) {
    return ((price - bottom) / (top - bottom || 1)) * 100;
  }

  const most = $derived(Math.max(0, ...slots.map((slot) => slot?.energy ?? 0)));

  const unit = $derived(currency ? t("spend_unit", { currency }) : "");

  const marks = $derived(
    slots.flatMap((_, index) =>
      index % LABEL_EVERY === 0
        ? {
            index,
            text: formatClock((day.start + index * 900) * 1000, locale, hour12),
          }
        : [],
    ),
  );

  let active = $state<number | null>(null);
  let width = $state(0);
  let tipWidth = $state(0);

  const slot = $derived(active === null ? null : (slots[active] ?? null));

  function price(value: number) {
    const text = formatNumber(value, locale, 2);

    return unit ? `${text}\u{A0}${unit}` : text;
  }

  function energy(value: number | null) {
    return value === null
      ? t("timing_tip_unknown")
      : `${formatNumber(value, locale, 2)}\u{A0}kWh`;
  }

  function span(start: number) {
    return `${formatClock(start * 1000, locale, hour12)}–${formatClock(
      (start + 900) * 1000,
      locale,
      hour12,
    )}`;
  }

  const readout = $derived(
    slot
      ? `${span(slot.start)}: ${price(slot.price)}, ${slot.energy === null ? energy(null) : `${energy(slot.energy)} ${t("timing_tip_used")}`}`
      : t("chart_hint"),
  );

  const tipLeft = $derived.by(() => {
    if (active === null || slots.length === 0) {
      return 0;
    }

    const column = width / slots.length;
    const after = (active + 1) * column + TIP_GAP;

    return after + tipWidth <= width
      ? after
      : Math.max(0, active * column - TIP_GAP - tipWidth);
  });

  function track(event: PointerEvent & { currentTarget: HTMLElement }) {
    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;

    active =
      share < 0 || share > 1
        ? null
        : Math.min(slots.length - 1, Math.floor(share * slots.length));
  }

  function leave(event: PointerEvent) {
    if (event.pointerType === "mouse") {
      active = null;
    }
  }

  function keys(event: KeyboardEvent) {
    const last = slots.length - 1;
    const current = active ?? -1;
    let next: number;

    switch (event.key) {
      case "ArrowRight": {
        next = Math.min(current + 1, last);
        break;
      }

      case "ArrowLeft": {
        next = current < 0 ? last : Math.max(current - 1, 0);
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
        active = null;

        return;
      }

      default: {
        return;
      }
    }

    event.preventDefault();
    active = next;
  }
</script>

<div class="kmp-day-scroll">
  <figure
    class="kmp-day"
    style:--zero="{at(0)}%"
    style:--average="{at(average)}%"
  >
    <figcaption class="kmp-day-caption">
      <span>{unit ? t("timing_price_lane", { unit }) : t("panel_price")}</span>
      <span class="kmp-day-key" data-key="average"
        >{t("timing_legend_average")}
        {formatNumber(average, locale, 2)}</span
      >
    </figcaption>
    <div
      class="kmp-day-plot"
      tabindex="0"
      role="slider"
      aria-label={t("timing_day_plot")}
      aria-valuemin={0}
      aria-valuemax={slots.length - 1}
      aria-valuenow={active ?? 0}
      aria-valuetext={readout}
      data-active={active === null ? undefined : ""}
      bind:clientWidth={width}
      onkeydown={keys}
      onblur={() => (active = null)}
      onpointerdown={track}
      onpointermove={track}
      onpointerleave={leave}
    >
      <div class="kmp-day-lane" data-lane="price">
        {#each scale.values as value (value)}
          <span class="kmp-day-grid" style:bottom="{at(value)}%"
            ><span>{formatNumber(value, locale, priceDigits(scale.step))}</span
            ></span
          >
        {/each}
        <span class="kmp-day-average"></span>
        {#each slots as item, index (index)}
          <span
            class="kmp-day-column"
            data-active={index === active ? "" : undefined}
          >
            {#if item}
              <span
                class="kmp-day-price"
                data-price={item.price > average ? "dear" : "cheap"}
                style:--from="{Math.min(at(item.price), at(0))}%"
                style:--to="{Math.max(at(item.price), at(0))}%"
              ></span>
            {/if}
          </span>
        {/each}
      </div>
      <div class="kmp-day-axis" aria-hidden="true">
        {#each marks as mark (mark.index)}
          <span style:left="{(mark.index / slots.length) * 100}%"
            >{mark.text}</span
          >
        {/each}
      </div>
      <div class="kmp-day-lane" data-lane="energy">
        {#each slots as item, index (index)}
          <span
            class="kmp-day-column"
            data-active={index === active ? "" : undefined}
          >
            {#if item?.energy === null}
              <span class="kmp-day-energy" data-stuck=""></span>
            {:else if item && most > 0}
              <span
                class="kmp-day-energy"
                data-price={item.price > average ? "dear" : "cheap"}
                style:--height={item.energy / most}
              ></span>
            {/if}
          </span>
        {/each}
        {#if most > 0}
          <span class="kmp-day-most">{energy(most)}</span>
        {/if}
      </div>
      {#if slot}
        <div
          class="kmp-tooltip kmp-day-tip"
          style:left="{tipLeft}px"
          bind:offsetWidth={tipWidth}
        >
          <strong>{span(slot.start)}</strong>
          <dl>
            <dt>{price(slot.price)}</dt>
            <dd>{t("timing_tip_price")}</dd>
            {#if slot.energy === null}
              <dt>{energy(null)}</dt>
            {:else}
              <dt>{energy(slot.energy)}</dt>
              <dd>{t("timing_tip_used")}</dd>
            {/if}
          </dl>
        </div>
      {/if}
    </div>
    <p class="kmp-day-caption" data-lane="energy">
      {t("timing_energy_lane")}
    </p>
  </figure>
</div>
