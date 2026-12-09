<script lang="ts">
  import { adjustment, priceSegments, segmentAt } from "../chart.js";
  import {
    formatClock,
    formatNumber,
    formatHeat,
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

  // Only a plan that followed a weather forecast has outdoor temperatures.
  const showOutdoor = $derived(
    plan.some((step) => step.outdoor !== undefined && step.outdoor !== null),
  );

  // The radiators' or the slab's temperature, which the filter estimates.
  const showEmitter = $derived(
    plan.some((step) => step.emitter !== undefined && step.emitter !== null),
  );
</script>

<details class="kmp-table">
  <summary>{t("table_show")}</summary>
  <div class="kmp-table-scroll">
    <table>
      <thead>
        <tr>
          <th scope="col">{t("table_time")}</th>
          <th scope="col">{t("panel_change")}</th>
          {#if showOutdoor}
            <th scope="col">{t("series_forecast")}</th>
          {/if}
          <th scope="col">{t("series_sent")}</th>
          <th scope="col">{t("panel_indoor")}</th>
          <th scope="col">{t("series_heat")}</th>
          {#if showEmitter}
            <th scope="col">{t("series_emitter")}</th>
          {/if}
          {#if showPrice}
            <th scope="col">{t("series_price")}</th>
          {/if}
        </tr>
      </thead>
      <tbody>
        {#each plan as step (step.start)}
          <tr>
            <th scope="row">{formatClock(step.start, locale, hour12)}</th>
            <td>{formatSigned(adjustment(step.offset), locale)}&nbsp;°C</td>
            {#if showOutdoor}
              <td>{formatTemperature(step.outdoor, locale)}</td>
            {/if}
            <td>{formatTemperature(step.simulated_outdoor, locale)}</td>
            <td>{formatTemperature(step.indoor, locale)}</td>
            <td>{formatHeat(step.heat, locale)}</td>
            {#if showEmitter}
              <td>{formatTemperature(step.emitter, locale)}</td>
            {/if}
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
