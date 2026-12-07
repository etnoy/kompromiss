<script lang="ts">
  import { Banner } from "kumo-svelte/components/banner";
  import ForecastChart from "./ForecastChart.svelte";
  import ForecastTable from "./ForecastTable.svelte";
  import StartupChecklist from "./StartupChecklist.svelte";
  import { adjustment } from "../chart.js";
  import {
    formatClock,
    formatNumber,
    formatPower,
    formatSigned,
    formatTemperature,
  } from "../format.js";
  import type { MessageKey, Translate } from "../i18n/translations.js";
  import type { Snapshot, SupplyStatus } from "../types.js";

  let {
    snapshot,
    t,
    locale,
    hour12,
  }: {
    snapshot: Snapshot;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  // Offsets this small do not change what the heat pump does.
  const THRESHOLD = 0.2;

  const now = $derived(snapshot.now);
  const target = $derived(Number(snapshot.settings.target_temperature));

  const minimum = $derived(
    Number(snapshot.settings.minimum_indoor_temperature),
  );

  const maximum = $derived(
    Number(snapshot.settings.maximum_indoor_temperature),
  );

  const hasPlan = $derived(
    snapshot.plan.length > 0 && now.simulated_outdoor !== null,
  );

  const heroKey = $derived.by(() => {
    const offset = now.offset ?? 0;

    if (offset < -THRESHOLD) {
      return "hero_colder";
    }

    return offset > THRESHOLD ? "hero_warmer" : "hero_same";
  });

  // Split the translated sentence around its placeholders so the values can
  // carry the same marks as the chart lines they belong to.
  function parts(template: string) {
    return template.split(/(\{\w+\})/).filter((part) => part !== "");
  }

  // The value sent to the heat pump wears the colour of the adjustment panel.
  const sentMark = $derived.by(() => {
    if (heroKey === "hero_colder") {
      return "more";
    }

    return heroKey === "hero_warmer" ? "less" : "";
  });

  const supply = $derived(snapshot.supply);
  const unexplained = $derived(snapshot.model.unexplained_heat);

  // Statuses that need explaining: the heat pump is not doing what it is sent.
  const supplyNotes: Partial<Record<SupplyStatus, MessageKey>> = {
    real_outdoor: "supply_note_real_outdoor",
    warmer: "supply_note_warmer",
    colder: "supply_note_colder",
  };

  const supplyNote = $derived.by(() => {
    const key = supplyNotes[supply.status];

    return key
      ? t(key, {
          measured: formatTemperature(supply.measured, locale),
          expected: formatTemperature(supply.expected, locale),
          real: formatTemperature(supply.expected_real, locale),
        })
      : null;
  });

  const heroParts = $derived(parts(t(heroKey)));
  const indoorParts = $derived(parts(t("hero_indoor")));

  const values = $derived<Record<string, { text: string; mark: string }>>({
    "{sent}": {
      text: formatTemperature(now.simulated_outdoor, locale),
      mark: sentMark,
    },
    "{actual}": {
      text: formatTemperature(now.outdoor, locale),
      mark: "measured",
    },
    "{indoor}": { text: formatTemperature(now.indoor, locale), mark: "indoor" },
    "{target}": { text: formatTemperature(target, locale), mark: "" },
  });
</script>

{#snippet sentence(items: string[])}
  {#each items as part, index (index)}
    {#if values[part]}
      <span
        class="kmp-value"
        class:mark={values[part].mark !== ""}
        data-series={values[part].mark}>{values[part].text}</span
      >
    {:else}
      {part}
    {/if}
  {/each}
{/snippet}

{#if hasPlan}
  <section class="kmp-hero" aria-live="polite">
    <p>{@render sentence(heroParts)}</p>
    <p>{@render sentence(indoorParts)}</p>
  </section>

  <dl class="kmp-facts">
    <div>
      <dt>{t("fact_change")}</dt>
      <dd>{formatSigned(adjustment(now.offset), locale)}&nbsp;°C</dd>
    </div>
    <div>
      <dt>{t("fact_power")}</dt>
      <dd>{formatPower(now.power, locale)}</dd>
    </div>
    {#if supply.status !== "no_sensor"}
      <div>
        <dt>{t("fact_heat_pump")}</dt>
        <dd>{t(`supply_${supply.status}`)}</dd>
      </div>
    {/if}
    {#if unexplained !== null}
      <div>
        <dt title={t("fact_unexplained_help")}>{t("fact_unexplained")}</dt>
        <dd>{formatSigned(unexplained / 1000, locale)}&nbsp;kW</dd>
      </div>
    {/if}
    <p class="kmp-solved">
      {#if snapshot.solved_at}
        {t("fact_solved", {
          time: formatClock(snapshot.solved_at * 1000, locale, hour12),
          ms: formatNumber(snapshot.computation_ms, locale, 0),
        })}
      {:else}
        {t("fact_not_solved")}
      {/if}
    </p>
  </dl>

  {#if supplyNote}
    <p class="kmp-check" role="status">{supplyNote}</p>
  {/if}
  {#if snapshot.model.learning === false && !supplyNote}
    <p class="kmp-check" role="status">{t("model_paused")}</p>
  {/if}

  <ForecastChart
    plan={snapshot.plan}
    prices={snapshot.prices}
    priceEnabled={snapshot.price.enabled}
    currency={snapshot.price.currency}
    {target}
    {minimum}
    {maximum}
    {t}
    {locale}
    {hour12}
  />

  <ForecastTable
    plan={snapshot.plan}
    prices={snapshot.prices}
    priceEnabled={snapshot.price.enabled}
    {t}
    {locale}
    {hour12}
  />
{:else}
  <StartupChecklist {snapshot} {t} {locale} />
{/if}

<div class="kmp-footnote">
  <Banner variant="secondary" size="sm" text={t("simulation_note")} />
</div>
