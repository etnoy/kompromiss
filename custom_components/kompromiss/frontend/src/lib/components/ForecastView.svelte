<script lang="ts">
  import { Banner } from "kumo-svelte/components/banner";
  import ForecastChart from "./ForecastChart.svelte";
  import ForecastTable from "./ForecastTable.svelte";
  import IndoorVote from "./IndoorVote.svelte";
  import LearnedModel from "./LearnedModel.svelte";
  import MeasuredSavings from "./MeasuredSavings.svelte";
  import OutdoorVote from "./OutdoorVote.svelte";
  import StartupChecklist from "./StartupChecklist.svelte";
  import {
    formatClock,
    formatCountdown,
    formatNumber,
    formatTemperature,
  } from "../format.js";
  import { isMessageKey } from "../i18n/translations.js";
  import type { MessageKey, Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";
  import { recordedPoints } from "../chart.js";
  import type {
    History,
    RecordedStates,
    Snapshot,
    SupplyStatus,
  } from "../types.js";

  let {
    snapshot,
    session,
    t,
    locale,
    hour12,
  }: {
    snapshot: Snapshot;
    session: PanelSession;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  const HISTORY_HOURS = 24;

  const LEAD = 3;

  const ENOUGH = 4;

  const REFRESH = 60_000;

  let history = $state<History | null>(null);
  let historyError = $state<string | null>(null);

  let recorded = $state<RecordedStates | null>(null);

  let loadedEntry = "";
  let loadedAt = 0;

  $effect(() => {
    const entryId = snapshot.entry_id;
    void snapshot.solved_at;

    if (entryId !== loadedEntry) {
      history = null;
      historyError = null;
      recorded = null;
      loadedAt = 0;
    }

    const wait = Math.max(0, loadedAt + REFRESH - Date.now());

    const timer = setTimeout(() => {
      loadedEntry = entryId;
      loadedAt = Date.now();
      void loadHistory(entryId);
    }, wait);

    return () => clearTimeout(timer);
  });

  async function loadRecorded(entryId: string, entityIds: Array<string>) {
    try {
      const reply =
        entityIds.length > 0
          ? await session.recorded(
              entityIds,
              new Date(Date.now() - HISTORY_HOURS * 3_600_000),
            )
          : null;

      if (loadedEntry === entryId) {
        recorded = reply;
      }
    } catch {
      if (loadedEntry === entryId) {
        recorded = null;
      }
    }
  }

  async function loadHistory(entryId: string) {
    void loadRecorded(
      entryId,
      [
        ...snapshot.sensors.outdoor,
        ...snapshot.sensors.indoor,
        snapshot.output.entity_id,
        ...(snapshot.power?.entity_ids ?? []),
        supply.entity_id,
        supply.return_entity_id ?? null,
        supply.setpoint_entity_id ?? null,
        snapshot.tank?.entity_id ?? null,
      ].filter((entityId): entityId is string => entityId !== null),
    );

    try {
      const reply = await session.history(entryId, HISTORY_HOURS);

      if (loadedEntry !== entryId) {
        return;
      }

      history = reply;
      historyError = null;
    } catch (error) {
      if (loadedEntry !== entryId) {
        return;
      }

      historyError = error instanceof Error ? error.message : String(error);
    }
  }

  const accuracy = $derived(
    history?.accuracy.find((item) => item.lead === LEAD),
  );

  const accuracyText = $derived.by(() => {
    if (!history || !accuracy) {
      return null;
    }

    if (
      accuracy.count < ENOUGH ||
      accuracy.mean_abs === null ||
      accuracy.bias === null
    ) {
      return t("accuracy_collecting", { lead: LEAD });
    }

    const measured = t("accuracy", {
      hours: HISTORY_HOURS,
      lead: LEAD,
      error: formatTemperature(accuracy.mean_abs, locale),
    });

    const still = accuracy.no_change_mean_abs;

    const sentence =
      still === null || still === undefined
        ? measured
        : `${measured} ${t("accuracy_no_change", {
            still: formatTemperature(still, locale),
          })}`;

    if (Math.abs(accuracy.bias) < 0.05) {
      return sentence;
    }

    const lean = t(accuracy.bias > 0 ? "accuracy_warmer" : "accuracy_colder", {
      bias: formatTemperature(Math.abs(accuracy.bias), locale),
    });

    return `${sentence} ${lean}`;
  });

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

  function parts(template: string) {
    return template.split(/(\{\w+\})/).filter((part) => part !== "");
  }

  const sentMark = $derived.by(() => {
    if (heroKey === "hero_colder") {
      return "more";
    }

    return heroKey === "hero_warmer" ? "less" : "";
  });

  const supply = $derived(snapshot.supply);

  const supplyNotes: Partial<Record<SupplyStatus, MessageKey>> = {
    catching_up: "supply_note_catching_up",
    warmer: "supply_note_warmer",
    colder: "supply_note_colder",
  };

  const supplyNote = $derived.by(() => {
    const key = supplyNotes[supply.status];

    return key
      ? t(key, {
          water: t(supply.input === "return" ? "water_return" : "water_supply"),
          measured: formatTemperature(supply.measured, locale),
          expected: formatTemperature(supply.expected, locale),
          real: formatTemperature(supply.expected_real, locale),
        })
      : null;
  });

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
      ? t("plan_next", { countdown: formatCountdown(left) })
      : t("plan_next_due");
  });

  const output = $derived(snapshot.output);

  const outputNote = $derived(
    output.entity_id && !paused && !output.error && output.source === "fallback"
      ? t("output_note_fallback", {
          value: formatTemperature(output.value, locale),
        })
      : null,
  );

  const TEMPERATURES = new Set(["value", "expected"]);

  function problemText(key: string, values: Record<string, string>) {
    const title = `problem_${key}_title`;
    const text = `problem_${key}_text`;

    if (!isMessageKey(title) || !isMessageKey(text)) {
      return null;
    }

    const shown = Object.fromEntries(
      Object.entries(values).map(([name, value]) => [
        name,
        TEMPERATURES.has(name) && value !== "" && Number.isFinite(Number(value))
          ? formatTemperature(Number(value), locale)
          : value,
      ]),
    );

    return { key, title: t(title), text: t(text, shown) };
  }

  const problems = $derived(
    (snapshot.problems ?? [])
      .map((problem) => problemText(problem.key, problem.values))
      .filter((problem) => problem !== null),
  );

  const heroParts = $derived(parts(t(heroKey)));

  const power = $derived(snapshot.power ?? null);

  function recordedFor(entityId: string | null | undefined) {
    return recordedPoints(entityId ? recorded?.[entityId] : undefined);
  }

  const recordedPower = $derived(
    (power?.entity_ids ?? []).map((entityId) => {
      const scale = power?.scales?.[entityId];

      return scale === undefined
        ? []
        : recordedFor(entityId).map((point) => ({
            time: point.time,
            value: point.value === null ? null : point.value * scale,
          }));
    }),
  );

  const tank = $derived(snapshot.tank ?? null);

  const values = $derived<Record<string, { text: string; mark: string }>>({
    "{offset}": {
      text: formatTemperature(Math.abs(now.offset ?? 0), locale),
      mark: sentMark,
    },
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

{#snippet problemBox()}
  {#if problems.length > 0}
    <section class="kmp-problems" role="alert">
      {#each problems as problem (problem.key)}
        <div>
          <h2>{problem.title}</h2>
          <p>{problem.text}</p>
        </div>
      {/each}
    </section>
  {/if}
{/snippet}

{#if hasPlan}
  <section class="kmp-hero" aria-live="polite">
    <p>{@render sentence(heroParts)}</p>
  </section>

  {@render problemBox()}

  {#if outputNote}
    <p class="kmp-check" role="status">{outputNote}</p>
  {/if}
  {#if supplyNote}
    <p class="kmp-check" role="status">{supplyNote}</p>
  {/if}
  {#if snapshot.learning.probing}
    <p class="kmp-check" role="status">{t("learning_probing")}</p>
  {/if}
  {#if snapshot.price.enabled && snapshot.price.followed === false}
    <p class="kmp-check" role="status">{t("prices_missing_plan")}</p>
  {:else if snapshot.price.enabled && snapshot.learning.price_share === 0 && Number(snapshot.settings.savings) > 0}
    <p class="kmp-check" role="status">{t("prices_wait_for_confidence")}</p>
  {/if}

  <ForecastChart
    plan={snapshot.plan}
    history={history?.rows ?? []}
    lead={LEAD}
    pastHours={HISTORY_HOURS}
    prices={snapshot.prices}
    priceEnabled={snapshot.price.enabled}
    currency={snapshot.price.source?.currency ?? null}
    supplyNow={supply.measured}
    recordedOutdoor={snapshot.sensors.outdoor.map((entityId) =>
      recordedFor(entityId),
    )}
    recordedIndoor={snapshot.sensors.indoor.map((entityId) =>
      recordedFor(entityId),
    )}
    recordedSent={recordedFor(output.entity_id)}
    {recordedPower}
    recordedSupply={recordedFor(supply.entity_id)}
    recordedReturn={recordedFor(supply.return_entity_id)}
    recordedSetpoint={recordedFor(supply.setpoint_entity_id)}
    recordedTank={recordedFor(tank?.entity_id)}
    {target}
    {minimum}
    {maximum}
    {t}
    {locale}
    {hour12}
  >
    {#snippet lede()}
      {#if historyError}
        <p class="kmp-check" role="status">
          {t("history_failed", { error: historyError })}
        </p>
      {:else if accuracyText}
        <p class="kmp-accuracy">
          {accuracyText}
        </p>
      {/if}
    {/snippet}
  </ForecastChart>

  {#if snapshot.measured_savings}
    <MeasuredSavings
      spend={snapshot.measured_savings}
      currency={snapshot.price.source?.currency ?? null}
      {t}
      {locale}
    />
  {/if}

  {#if snapshot.indoor_sensors.length > 1 && now.indoor !== null}
    <IndoorVote
      readings={snapshot.indoor_sensors}
      middle={now.indoor}
      minimum={Number.isFinite(minimum) ? minimum : null}
      maximum={Number.isFinite(maximum) ? maximum : null}
      {t}
      {locale}
    />
  {/if}

  {#if snapshot.outdoor_sensors.length > 1 && now.outdoor !== null}
    <OutdoorVote
      readings={snapshot.outdoor_sensors}
      middle={now.outdoor}
      forecast={snapshot.weather.now ?? null}
      {t}
      {locale}
    />
  {/if}

  <LearnedModel learning={snapshot.learning} {t} {locale} {hour12} />

  <ForecastTable
    plan={snapshot.plan}
    prices={snapshot.prices}
    priceEnabled={snapshot.price.enabled}
    {t}
    {locale}
    {hour12}
  />
{:else}
  {@render problemBox()}
  <StartupChecklist {snapshot} {t} {locale} />
{/if}

<div class="kmp-footnote">
  <Banner variant="secondary" size="sm" text={t("simulation_note")} />
</div>

<p class="kmp-solved">
  {#if snapshot.solved_at}
    {t("plan_updated", {
      time: formatClock(snapshot.solved_at * 1000, locale, hour12, true),
      ms: formatNumber(snapshot.computation_ms, locale, 0),
    })}
  {:else}
    {t("plan_not_updated")}
  {/if}
  {#if nextPlan}
    {nextPlan}
  {/if}
</p>
