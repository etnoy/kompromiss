<script lang="ts">
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { TIP_GAP, niceTicks, priceDigits } from "../spend.js";
  import { totals, utc } from "../timing.js";
  import type { PeriodKind } from "../timing.js";
  import type { SpendDay } from "../types.js";

  let {
    kind,
    calendar,
    days,
    currency,
    t,
    locale,
    onpick,
  }: {
    kind: PeriodKind;
    calendar: ReadonlyArray<string>;
    days: ReadonlyArray<SpendDay>;
    currency: string | null;
    t: Translate;
    locale: string;
    onpick: (date: string) => void;
  } = $props();

  const byDate = $derived(new Map(days.map((day) => [day.date, day])));

  const scale = $derived(
    niceTicks(
      Math.min(...days.map((day) => day.low)),
      Math.max(...days.map((day) => day.high)),
      4,
    ),
  );

  const bottom = $derived(scale.values[0] ?? 0);
  const top = $derived(scale.values.at(-1) ?? 1);

  function at(price: number) {
    return ((price - bottom) / (top - bottom || 1)) * 100;
  }

  const unit = $derived(currency ? t("spend_unit", { currency }) : "");

  const weekday = $derived(
    new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: "UTC" }),
  );

  const fullDate = $derived(
    new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }),
  );

  function price(value: number | null) {
    const text = formatNumber(value, locale, 2);

    return unit ? `${text}\u{A0}${unit}` : text;
  }

  function money(value: number) {
    const text = formatNumber(value, locale, 2);

    return currency ? `${text}\u{A0}${currency}` : text;
  }

  function hours(value: number) {
    return formatNumber(value, locale, value < 10 ? 1 : 0);
  }

  const columns = $derived(
    calendar.map((date) => {
      const day = byDate.get(date) ?? null;
      const sum = day ? totals([day]) : null;

      return { date, day, sum };
    }),
  );

  let active = $state<number | null>(null);
  let width = $state(0);
  let tipWidth = $state(0);

  const shown = $derived(active === null ? null : (columns[active] ?? null));

  const tipLeft = $derived.by(() => {
    if (active === null || columns.length === 0) {
      return 0;
    }

    const column = width / columns.length;
    const after = (active + 1) * column + TIP_GAP;

    return after + tipWidth <= width
      ? after
      : Math.max(0, active * column - TIP_GAP - tipWidth);
  });

  function label(date: string) {
    const name = fullDate.format(utc(date));

    return name.charAt(0).toLocaleUpperCase(locale) + name.slice(1);
  }

  function describe(column: (typeof columns)[number]) {
    if (!column.sum) {
      return `${label(column.date)}: ${t("timing_column_empty")}`;
    }

    if (column.sum.hours <= 0) {
      return `${label(column.date)}: ${t("timing_column_stuck")}`;
    }

    const stuck =
      column.sum.stuck > 0
        ? `, ${t("timing_tip_stuck", { hours: hours(column.sum.stuck) })}`
        : "";

    return `${label(column.date)}: ${t("timing_column", {
      paid: price(column.sum.paid),
      average: price(column.day?.mean ?? null),
      saved: `${money(Math.abs(column.sum.saved))} ${t(
        column.sum.saved < 0 ? "timing_tip_more" : "timing_tip_less",
      )}`,
    })}${stuck}`;
  }
</script>

<figure class="kmp-ladder" data-kind={kind}>
  <figcaption class="kmp-ladder-key">
    <span data-key="range">{t("timing_legend_range")}</span>
    <span data-key="average">{t("timing_legend_average")}</span>
    <span data-key="paid">{t("timing_legend_paid")}</span>
  </figcaption>
  <div class="kmp-ladder-scroll">
    <div class="kmp-ladder-frame">
      <span class="kmp-ladder-unit"
        >{unit
          ? t("panel_price_unit", { currency: currency ?? "" })
          : t("panel_price")}</span
      >
      <div
        class="kmp-ladder-plot"
        role="group"
        aria-label={t("timing_ladder_plot")}
        bind:clientWidth={width}
      >
        {#each scale.values as value (value)}
          <span class="kmp-ladder-grid" style:bottom="{at(value)}%"
            ><span>{formatNumber(value, locale, priceDigits(scale.step))}</span
            ></span
          >
        {/each}
        {#each columns as column, index (column.date)}
          <button
            type="button"
            class="kmp-ladder-day"
            disabled={!column.day}
            aria-label={describe(column)}
            data-active={index === active ? "" : undefined}
            onpointerenter={() => (active = index)}
            onpointerleave={() => (active = null)}
            onfocus={() => (active = index)}
            onblur={() => (active = null)}
            onclick={() => onpick(column.date)}
          >
            {#if column.day && column.sum}
              <span
                class="kmp-ladder-range"
                style:--from="{at(column.day.low)}%"
                style:--to="{at(column.day.high)}%"
              ></span>
              <span
                class="kmp-ladder-average"
                style:bottom="{at(column.day.mean)}%"
              ></span>
              {#if column.sum.paid !== null}
                <span
                  class="kmp-ladder-paid"
                  data-price={column.sum.saved < 0 ? "dear" : "cheap"}
                  style:bottom="{at(column.sum.paid)}%"
                ></span>
              {/if}
            {/if}
          </button>
        {/each}
        {#if shown}
          <div
            class="kmp-tooltip kmp-ladder-tip"
            style:left="{tipLeft}px"
            bind:offsetWidth={tipWidth}
          >
            <strong>{label(shown.date)}</strong>
            {#if shown.sum && shown.sum.hours <= 0}
              <p>{t("timing_column_stuck")}</p>
            {:else if shown.sum}
              <dl>
                <dt>{price(shown.sum.paid)}</dt>
                <dd>{t("timing_tip_paid")}</dd>
                <dt>{price(shown.day?.mean ?? null)}</dt>
                <dd>{t("timing_tip_average")}</dd>
                <dt>{money(Math.abs(shown.sum.saved))}</dt>
                <dd>
                  {t(
                    shown.sum.saved < 0 ? "timing_tip_more" : "timing_tip_less",
                  )}
                </dd>
                <dt>{formatNumber(shown.sum.energy, locale, 1)}&nbsp;kWh</dt>
                <dd>{t("timing_tip_used")}</dd>
              </dl>
              {#if shown.sum.stuck > 0}
                <p>
                  {t("timing_tip_stuck", { hours: hours(shown.sum.stuck) })}
                </p>
              {/if}
            {:else}
              <p>{t("timing_column_empty")}</p>
            {/if}
          </div>
        {/if}
      </div>
      <div class="kmp-ladder-axis" aria-hidden="true">
        {#each columns as column (column.date)}
          <span>
            {#if kind === "week"}
              <span>{weekday.format(utc(column.date))}</span>
            {/if}
            <span>{Number(column.date.slice(8))}</span>
            {#if kind === "week" && column.sum && column.sum.hours > 0}
              <span class="kmp-ladder-saved">{money(column.sum.saved)}</span>
            {/if}
          </span>
        {/each}
      </div>
    </div>
  </div>
</figure>
