<script lang="ts">
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { FULL_DAY_HOURS, direction, labelSide, priceBins } from "../spend.js";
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

  const paidPrice = $derived(spend.cost / spend.energy);

  const verdict = $derived(direction(spend.saved, spend.flat_cost));

  const plot = $derived(priceBins(spend.quarters));

  function money(value: number) {
    const amount = formatNumber(value, locale, 2);

    return currency ? `${amount}\u{A0}${currency}` : amount;
  }

  function price(value: number) {
    const amount = formatNumber(value, locale, 2);

    return currency
      ? `${amount}\u{A0}${t("spend_unit", { currency })}`
      : amount;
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

  const partial = $derived(spend.hours < FULL_DAY_HOURS);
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
  <p class="kmp-spend-detail">
    {t("spend_detail", {
      energy: `${formatNumber(spend.energy, locale, 1)}\u{A0}kWh`,
      cost: money(spend.cost),
      paid: price(paidPrice),
      average: price(spend.average_price),
      flat: money(spend.flat_cost),
    })}
    {#if partial}
      {t("spend_partial", {
        hours: formatNumber(
          spend.hours,
          locale,
          Number.isSafeInteger(spend.hours) ? 0 : 1,
        ),
      })}
    {/if}
  </p>

  {#if plot}
    {@const paidAt = plot.at(paidPrice)}
    {@const averageAt = plot.at(spend.average_price)}
    <figure
      class="kmp-spend-plot"
      data-direction={verdict}
      style:--paid="{paidAt}%"
      style:--average="{averageAt}%"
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
      <div class="kmp-spend-bars" role="img" aria-label={t("spend_plot")}>
        <span class="kmp-spend-gap"></span>
        {#each plot.bins as bin, index (index)}
          <span
            class="kmp-spend-bar"
            data-price={(bin.from + bin.to) / 2 < spend.average_price
              ? "cheap"
              : "dear"}
            style:--height={bin.height}
          ></span>
        {/each}
      </div>
      <figcaption class="kmp-spend-axis">
        <span>{formatNumber(plot.low, locale, 2)}</span>
        <span
          >{formatNumber(plot.high, locale, 2)}{currency
            ? `\u{A0}${t("spend_unit", { currency })}`
            : ""}</span
        >
      </figcaption>
    </figure>
  {/if}
</section>
