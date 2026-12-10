<script lang="ts">
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import {
    BIN_PIXELS,
    MAX_BINS,
    PARTIAL_HOURS,
    SPEND_BINS,
    SPEND_TICKS,
    TICK_PIXELS,
    TIP_GAP,
    direction,
    labelSide,
    priceBins,
    priceDigits,
  } from "../spend.js";
  import type { MeasuredSavings } from "../types.js";

  let {
    spend,
    currency,
    t,
    locale,
  }: {
    spend: MeasuredSavings;
    currency: string | null;
    t: Translate;
    locale: string;
  } = $props();

  let width = $state(0);
  let active = $state<number | null>(null);

  const paidPrice = $derived(spend.cost / spend.energy);

  const verdict = $derived(direction(spend.saved, spend.flat_cost));

  const plot = $derived(
    priceBins(
      spend.quarters,
      width > 0
        ? Math.min(MAX_BINS, Math.max(12, Math.round(width / BIN_PIXELS)))
        : SPEND_BINS,
      width > 0 ? Math.max(3, Math.floor(width / TICK_PIXELS)) : SPEND_TICKS,
    ),
  );

  const digits = $derived(plot ? priceDigits(plot.width) : 2);

  const unit = $derived(
    currency ? `\u{A0}${t("spend_unit", { currency })}` : "",
  );

  function money(value: number) {
    const amount = formatNumber(value, locale, 2);

    return currency ? `${amount}\u{A0}${currency}` : amount;
  }

  const shareText = $derived(
    spend.share === null
      ? money(Math.abs(spend.saved))
      : `${formatNumber(Math.abs(spend.share) * 100, locale, 0)}\u{A0}%`,
  );

  const headline = $derived(
    t(`spend_${verdict}`)
      .split(/(\{share\})/)
      .filter((part) => part !== ""),
  );

  const partial = $derived(spend.hours < PARTIAL_HOURS);

  function hours(value: number) {
    return formatNumber(value, locale, value < 10 ? 1 : 0);
  }

  const bin = $derived(
    plot && active !== null ? (plot.bins[active] ?? null) : null,
  );

  const range = $derived(
    bin
      ? `${formatNumber(bin.from, locale, digits)}–${formatNumber(bin.to, locale, digits)}${unit}`
      : "",
  );

  const binEnergy = $derived(
    bin ? `${formatNumber(bin.energy, locale, 1)}\u{A0}kWh` : "",
  );

  const binHours = $derived(bin ? `${hours(bin.quarters / 4)}\u{A0}h` : "");

  const readout = $derived(
    bin
      ? `${range}: ${binEnergy} ${t("spend_tip_energy", {
          share: formatNumber(bin.share * 100, locale, 0),
        })}, ${binHours} ${t("spend_tip_hours")}`
      : t("chart_hint"),
  );

  let tipWidth = $state(0);

  let scrolled = $state(0);
  let visible = $state(0);

  const tipLeft = $derived.by(() => {
    if (!plot || !bin) {
      return 0;
    }

    const start = scrolled;
    const end = scrolled + (visible || width);
    const after = (plot.at(bin.to) / 100) * width + TIP_GAP;

    if (after + tipWidth <= end) {
      return after;
    }

    const before = (plot.at(bin.from) / 100) * width - TIP_GAP - tipWidth;

    return Math.max(start, before >= start ? before : end - tipWidth);
  });

  function edge(at: number, room: number) {
    if (at < room) {
      return "start";
    }

    return at > 100 - room ? "end" : undefined;
  }

  function track(event: PointerEvent & { currentTarget: HTMLElement }) {
    if (!plot) {
      return;
    }

    const box = event.currentTarget.getBoundingClientRect();
    const share = (event.clientX - box.left) / box.width;

    active =
      share < 0 || share > 1
        ? null
        : Math.min(plot.bins.length - 1, Math.floor(share * plot.bins.length));
  }

  function leave(event: PointerEvent) {
    if (event.pointerType === "mouse") {
      active = null;
    }
  }

  function keys(event: KeyboardEvent) {
    if (!plot) {
      return;
    }

    const last = plot.bins.length - 1;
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

<section class="kmp-spend" aria-labelledby="kmp-spend-title">
  <h3 id="kmp-spend-title">{t("spend_title")}</h3>
  <p class="kmp-spend-headline">
    {#each headline as part, index (index)}
      {#if part === "{share}"}
        <span class="kmp-value mark" data-direction={verdict}>{shareText}</span>
      {:else}
        {part}
      {/if}
    {/each}
  </p>
  {#if partial}
    <p class="kmp-spend-detail">
      {t("spend_partial", { hours: hours(spend.hours) })}
    </p>
  {/if}

  {#if plot}
    {@const paidAt = plot.at(paidPrice)}
    {@const averageAt = plot.at(spend.average_price)}
    <div
      class="kmp-spend-scroll"
      bind:clientWidth={visible}
      onscroll={(event) => (scrolled = event.currentTarget.scrollLeft)}
    >
      <figure
        class="kmp-spend-plot"
        data-direction={verdict}
        style:--paid="{paidAt}%"
        style:--average="{averageAt}%"
        bind:clientWidth={width}
      >
        <p class="kmp-spend-label" data-line="average">
          <span data-side={labelSide(averageAt, paidAt)}
            >{t("spend_average", {
              price: formatNumber(spend.average_price, locale, 2),
            })}</span
          >
        </p>
        <p class="kmp-spend-label" data-line="paid">
          <span data-side={labelSide(paidAt, averageAt)}
            >{t("spend_paid", {
              price: formatNumber(paidPrice, locale, 2),
            })}</span
          >
        </p>
        <div
          class="kmp-spend-bars"
          tabindex="0"
          role="slider"
          aria-label={t("spend_plot")}
          aria-valuemin={0}
          aria-valuemax={plot.bins.length - 1}
          aria-valuenow={active ?? 0}
          aria-valuetext={readout}
          data-active={active === null ? undefined : ""}
          onkeydown={keys}
          onblur={() => (active = null)}
          onpointerdown={track}
          onpointermove={track}
          onpointerleave={leave}
        >
          <span class="kmp-spend-gap"></span>
          {#each plot.ticks as tick (tick.price)}
            <span class="kmp-spend-grid" style:left="{tick.at}%"></span>
          {/each}
          {#each plot.bins as item, index (index)}
            <span
              class="kmp-spend-bar"
              data-price={(item.from + item.to) / 2 < spend.average_price
                ? "cheap"
                : "dear"}
              data-active={index === active ? "" : undefined}
              style:--height={item.height}
            ></span>
          {/each}
          {#if bin}
            <div
              class="kmp-tooltip kmp-spend-tip"
              style:left="{tipLeft}px"
              bind:offsetWidth={tipWidth}
            >
              <strong>{range}</strong>
              <dl>
                <dt>{binEnergy}</dt>
                <dd>
                  {t("spend_tip_energy", {
                    share: formatNumber(bin.share * 100, locale, 0),
                  })}
                </dd>
                <dt>{binHours}</dt>
                <dd>{t("spend_tip_hours")}</dd>
              </dl>
            </div>
          {/if}
        </div>
        <figcaption class="kmp-spend-axis">
          <span class="kmp-spend-ticks" aria-hidden="true">
            {#each plot.ticks as tick (tick.price)}
              <span style:left="{tick.at}%" data-edge={edge(tick.at, 3)}
                >{formatNumber(
                  tick.price,
                  locale,
                  priceDigits(plot.step),
                )}</span
              >
            {/each}
          </span>
          <span class="kmp-spend-unit"
            >{currency
              ? t("panel_price_unit", { currency })
              : t("panel_price")}</span
          >
        </figcaption>
      </figure>
    </div>
  {/if}
</section>
