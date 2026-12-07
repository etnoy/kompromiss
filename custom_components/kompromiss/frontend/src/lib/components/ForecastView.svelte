<script lang="ts">
  import { Banner } from "kumo-svelte/components/banner";
  import ForecastChart from "./ForecastChart.svelte";
  import ForecastTable from "./ForecastTable.svelte";
  import IndoorVote from "./IndoorVote.svelte";
  import StartupChecklist from "./StartupChecklist.svelte";
  import { adjustment } from "../chart.js";
  import {
    formatClock,
    formatCountdown,
    formatNumber,
    formatPower,
    formatSigned,
    formatTemperature,
  } from "../format.js";
  import type { MessageKey, Translate } from "../i18n/translations.js";
  import type { Snapshot, SupplyStatus } from "../types.js";
  import { forecastTrend } from "../weather.js";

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

  const paused = $derived(snapshot.enabled === false);

  const hasPlan = $derived(
    snapshot.plan.length > 0 && now.simulated_outdoor !== null,
  );

  const heroKey = $derived.by(() => {
    if (paused) {
      return "hero_paused";
    }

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

  // Ticks once a second for the countdown to the next plan.
  let clock = $state(Date.now());

  $effect(() => {
    const timer = setInterval(() => {
      clock = Date.now();
    }, 1000);

    return () => clearInterval(timer);
  });

  const nextPlan = $derived.by(() => {
    if (snapshot.next_plan_at === null) {
      return null;
    }

    const left = snapshot.next_plan_at * 1000 - clock;

    return left > 0
      ? t("fact_next", { countdown: formatCountdown(left) })
      : t("fact_next_due");
  });

  const output = $derived(snapshot.output);

  // What the device shows, in the facts row.
  const outputFact = $derived.by(() => {
    if (!output.entity_id) {
      return t("output_none");
    }

    if (output.error === "unavailable") {
      return t("output_unavailable");
    }

    return output.error
      ? t("output_failed")
      : formatTemperature(output.value, locale);
  });

  // Anything about the device that needs explaining.
  const outputNote = $derived.by(() => {
    // While paused the hero already says the heat pump runs on its own.
    if (!output.entity_id || paused) {
      return null;
    }

    if (output.error === "unavailable") {
      return t("output_note_unavailable", { entity: output.entity_id });
    }

    if (output.error) {
      return t("output_note_failed", {
        entity: output.entity_id,
        error: output.error,
      });
    }

    return output.source === "fallback"
      ? t("output_note_fallback", {
          value: formatTemperature(output.value, locale),
        })
      : null;
  });

  const reported = $derived(snapshot.reported);

  const reportedNote = $derived(
    reported.status === "differs"
      ? t("reported_note_differs", {
          value: formatTemperature(reported.value, locale),
          expected: formatTemperature(reported.expected, locale),
        })
      : null,
  );

  // Where the weather is heading, when the plan follows a forecast.
  const trend = $derived(forecastTrend(snapshot.plan));

  const trendParts = $derived(trend ? parts(t(`forecast_${trend.kind}`)) : []);

  const planHours = $derived(
    Math.round(
      (Date.parse(snapshot.plan.at(-1)?.end ?? "") -
        Date.parse(snapshot.plan[0]?.start ?? "")) /
        3_600_000,
    ),
  );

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
    "{forecast}": {
      text: formatTemperature(trend?.value ?? null, locale),
      mark: "outdoor",
    },
    "{time}": {
      text: trend ? formatClock(trend.start, locale, hour12) : "",
      mark: "",
    },
    "{hours}": { text: String(planHours), mark: "" },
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
    {#if trend && !paused}
      <p>{@render sentence(trendParts)}</p>
    {/if}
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
    <div>
      <dt>{t("fact_output")}</dt>
      <dd class:muted={!output.entity_id || output.error !== null}>
        {outputFact}
      </dd>
    </div>
    {#if reported.status !== "no_sensor"}
      <div>
        <dt>{t("fact_reported")}</dt>
        <dd class:muted={reported.status === "unavailable"}>
          {reported.status === "unavailable"
            ? t("output_unavailable")
            : formatTemperature(reported.value, locale)}
        </dd>
      </div>
    {/if}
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
          time: formatClock(snapshot.solved_at * 1000, locale, hour12, true),
          ms: formatNumber(snapshot.computation_ms, locale, 0),
        })}
      {:else}
        {t("fact_not_solved")}
      {/if}
      {#if nextPlan}
        <span class="kmp-next" title={t("fact_next_help")}>{nextPlan}</span>
      {/if}
    </p>
  </dl>

  {#if outputNote}
    <p class="kmp-check" role="status">{outputNote}</p>
  {/if}
  {#if reportedNote}
    <p class="kmp-check" role="status">{reportedNote}</p>
  {/if}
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

  {#if snapshot.indoor_sensors.length > 1 && now.indoor !== null}
    <IndoorVote
      readings={snapshot.indoor_sensors}
      middle={now.indoor}
      {t}
      {locale}
    />
  {/if}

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
