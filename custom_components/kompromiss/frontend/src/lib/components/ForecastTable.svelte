<script lang="ts">
  import { priceSegments, segmentAt } from "../chart.js";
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
    t,
    locale,
    hour12,
  }: {
    plan: readonly PlanStep[];
    prices: readonly PricePoint[];
    priceEnabled: boolean;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  const price = $derived(
    priceSegments(
      prices,
      Date.parse(plan[0]?.start ?? ""),
      Date.parse(plan.at(-1)?.end ?? ""),
    ),
  );

  const showPrice = $derived(priceEnabled && price.length > 0);
</script>

<details class="kmp-table">
  <summary>{t("table_show")}</summary>
  <div class="kmp-table-scroll">
    <table>
      <thead>
        <tr>
          <th scope="col">{t("table_time")}</th>
          <th scope="col">{t("panel_indoor")}</th>
          <th scope="col">{t("series_sent")}</th>
          <th scope="col">{t("series_offset")}</th>
          <th scope="col">{t("series_power")}</th>
          <th scope="col">{t("series_medium")}</th>
          {#if showPrice}
            <th scope="col">{t("series_price")}</th>
          {/if}
        </tr>
      </thead>
      <tbody>
        {#each plan as step (step.start)}
          <tr>
            <th scope="row">{formatClock(step.start, locale, hour12)}</th>
            <td>{formatTemperature(step.indoor, locale)}</td>
            <td>{formatTemperature(step.simulated_outdoor, locale)}</td>
            <td>{formatSigned(step.offset, locale)}&nbsp;°C</td>
            <td>{formatPower(step.power, locale)}</td>
            <td>{formatTemperature(step.medium, locale)}</td>
            {#if showPrice}
              <td
                >{formatNumber(
                  segmentAt(price, Date.parse(step.start))?.value,
                  locale,
                  2,
                )}</td
              >
            {/if}
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
</details>
