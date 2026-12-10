<script lang="ts">
  import { Banner } from "kumo-svelte/components/banner";
  import ForecastChart from "./ForecastChart.svelte";
  import ForecastTable from "./ForecastTable.svelte";
  import IndoorVote from "./IndoorVote.svelte";
  import LearnedModel from "./LearnedModel.svelte";
  import StartupChecklist from "./StartupChecklist.svelte";
  import {
    formatClock,
    formatCountdown,
    formatNumber,
    formatHeat,
    formatPower,
    formatSigned,
    formatTemperature,
  } from "../format.js";
  import type { MessageKey, Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";
  import {
    checksHoursLeft,
    historyHoursLeft,
    learningSteps,
  } from "../learning.js";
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

  const PAST_CHOICES = [0, 6, 24];

  const LEAD_CHOICES = [1, 3, 6];

  const ENOUGH = 4;

  const REFRESH = 60_000;

  function remembered(key: string, choices: Array<number>, fallback: number) {
    try {
      const stored = globalThis.localStorage.getItem(key);

      return stored !== null && choices.includes(Number(stored))
        ? Number(stored)
        : fallback;
    } catch {
      return fallback;
    }
  }

  function remember(key: string, value: number) {
    try {
      globalThis.localStorage.setItem(key, String(value));
    } catch {}
  }

  let pastHours = $state(remembered("kompromiss.past", PAST_CHOICES, 6));
  let lead = $state(remembered("kompromiss.lead", LEAD_CHOICES, 3));
  let history = $state<History | null>(null);
  let historyError = $state<string | null>(null);

  let recorded = $state<RecordedStates | null>(null);

  function choosePast(hours: number) {
    pastHours = hours;
    remember("kompromiss.past", hours);
  }

  function chooseLead(hours: number) {
    lead = hours;
    remember("kompromiss.lead", hours);
  }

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
        snapshot.sensors.outdoor,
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
    history?.accuracy.find((item) => item.lead === lead),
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
      return t("accuracy_collecting", { lead });
    }

    const measured = t("accuracy", {
      hours: HISTORY_HOURS,
      lead,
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

  const disturbance = $derived(snapshot.learning.filter.disturbance);

  const supplyNotes: Partial<Record<SupplyStatus, MessageKey>> = {
    catching_up: "supply_note_catching_up",
    real_outdoor: "supply_note_real_outdoor",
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
      ? t("fact_next", { countdown: formatCountdown(left) })
      : t("fact_next_due");
  });

  const output = $derived(snapshot.output);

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

  const outputNote = $derived.by(() => {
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

  const heroParts = $derived(parts(t(heroKey)));

  const learningFact = $derived.by(() => {
    const learning = snapshot.learning;

    if (learning.authority === null) {
      return null;
    }

    const waiting = learningSteps(learning).find(
      (item) => item.phase !== "done",
    );

    switch (waiting?.step) {
      case "history": {
        return t("learning_short_history", {
          left: formatNumber(historyHoursLeft(learning), locale, 0),
        });
      }

      case "variation": {
        return t("learning_short_variation");
      }

      case "fit": {
        const at = learning.progress.next_fit_at;

        if (at !== null) {
          return t("learning_short_fit", {
            time: formatClock(at * 1000, locale, hour12),
          });
        }

        break;
      }

      case "forecasts": {
        return t("learning_short_forecasts", {
          left: formatNumber(checksHoursLeft(learning), locale, 0),
        });
      }

      default: {
        break;
      }
    }

    return t("learning_short_confidence", {
      confidence: formatNumber(learning.confidence * 100, locale, 0),
    });
  });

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

  const savingsText = $derived.by(() => {
    const share = snapshot.savings;

    if (share === null || share === undefined) {
      return null;
    }

    const percent = `${formatNumber(share * 100, locale, 0)}\u{A0}%`;
    const amount = snapshot.savings_amount;
    const currency = snapshot.price.source?.currency;

    return amount === null || amount === undefined || !currency
      ? percent
      : t("fact_savings_amount", {
          percent,
          amount: formatNumber(amount, locale, 2),
          currency,
        });
  });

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

{#if hasPlan}
  <section class="kmp-hero" aria-live="polite">
    <p>{@render sentence(heroParts)}</p>
  </section>

  <dl class="kmp-facts">
    <div>
      <dt>{t("fact_outdoor")}</dt>
      <dd>{formatTemperature(now.outdoor, locale)}</dd>
    </div>
    <div>
      <dt>{t("fact_heat")}</dt>
      <dd>{formatHeat(now.heat, locale)}</dd>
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
    {#if power && power.entity_ids.length > 0}
      <div>
        <dt>{t("fact_power")}</dt>
        <dd class:muted={power.watts === null}>
          {power.watts === null
            ? t("output_unavailable")
            : formatPower(power.watts, locale)}
        </dd>
      </div>
    {/if}
    {#if tank?.entity_id}
      <div>
        <dt>{t("fact_tank")}</dt>
        <dd class:muted={tank.temperature === null}>
          {tank.heating
            ? t("fact_tank_heating", {
                temperature: formatTemperature(tank.temperature, locale),
              })
            : formatTemperature(tank.temperature, locale)}
        </dd>
      </div>
    {/if}
    <div>
      <dt title={t("fact_unexplained_help")}>{t("fact_unexplained")}</dt>
      <dd>{formatSigned(disturbance, locale)}&nbsp;°C/h</dd>
    </div>
    {#if learningFact}
      <div>
        <dt title={t("fact_learning_help")}>{t("fact_learning")}</dt>
        <dd>{learningFact}</dd>
      </div>
    {/if}
    {#if savingsText}
      <div>
        <dt title={t("fact_savings_help")}>{t("fact_savings")}</dt>
        <dd>{savingsText}</dd>
      </div>
    {/if}
    {#if snapshot.energy !== null && snapshot.energy !== undefined}
      <div>
        <dt title={t("fact_energy_help")}>{t("fact_energy")}</dt>
        <dd>{formatNumber(snapshot.energy, locale, 1)}&nbsp;kWh</dd>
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
        <span class="kmp-next">{nextPlan}</span>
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
    {lead}
    {pastHours}
    prices={snapshot.prices}
    priceEnabled={snapshot.price.enabled}
    currency={snapshot.price.source?.currency ?? null}
    supplyNow={supply.measured}
    recordedOutdoor={recordedFor(snapshot.sensors.outdoor)}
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
    {#snippet tools()}
      <div class="kmp-history">
        <div class="kmp-history-choice">
          <span id="kmp-past-label">{t("history_past")}</span>
          <div
            class="kmp-segmented"
            role="group"
            aria-labelledby="kmp-past-label"
          >
            {#each PAST_CHOICES as hours (hours)}
              <button
                type="button"
                aria-pressed={pastHours === hours}
                onclick={() => choosePast(hours)}
                >{hours === 0
                  ? t("history_off")
                  : t("history_hours", { hours })}</button
              >
            {/each}
          </div>
        </div>
        <div class="kmp-history-choice">
          <span aria-hidden="true">{t("history_lead")}</span>
          <div
            class="kmp-segmented"
            role="group"
            aria-label={t("history_lead_label")}
          >
            {#each LEAD_CHOICES as hours (hours)}
              <button
                type="button"
                aria-pressed={lead === hours}
                onclick={() => chooseLead(hours)}
                >{t("history_hours", { hours })}</button
              >
            {/each}
          </div>
          <span aria-hidden="true">{t("history_lead_after")}</span>
        </div>
      </div>
    {/snippet}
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

  <LearnedModel
    learning={snapshot.learning}
    waterInput={snapshot.supply.input ?? null}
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
