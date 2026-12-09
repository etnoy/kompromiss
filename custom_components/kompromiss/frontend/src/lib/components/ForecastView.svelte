<script lang="ts">
  import { Banner } from "kumo-svelte/components/banner";
  import ForecastChart from "./ForecastChart.svelte";
  import ForecastTable from "./ForecastTable.svelte";
  import IndoorVote from "./IndoorVote.svelte";
  import StartupChecklist from "./StartupChecklist.svelte";
  import {
    formatClock,
    formatCountdown,
    formatNumber,
    formatHeat,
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

  // The history covers a day; the chart shows as much of it as chosen.
  const HISTORY_HOURS = 24;

  const PAST_CHOICES = [0, 6, 24];

  const LEAD_CHOICES = [1, 3, 6];

  // Accuracy needs a few quarter hours before it means anything.
  const ENOUGH = 4;

  // The history changes one quarter hour at a time, so fetching it after
  // every plan, but not more than once a minute, keeps it current.
  const REFRESH = 60_000;

  // The choices are remembered per browser. Storage may be unavailable, as in
  // a private window, and then the defaults apply.
  function remembered(key: string, choices: number[], fallback: number) {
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
    } catch {
      // Not remembered; the choice still applies until the page reloads.
    }
  }

  let pastHours = $state(remembered("kompromiss.past", PAST_CHOICES, 6));
  let lead = $state(remembered("kompromiss.lead", LEAD_CHOICES, 3));
  let history = $state<History | null>(null);
  let historyError = $state<string | null>(null);

  // The supply and setpoint sensors as Home Assistant recorded them, finer
  // than the history's quarter hours. Null without a recorder.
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
    // Read so a new plan fetches the history again.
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

  async function loadRecorded(entryId: string, entityIds: string[]) {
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
      // Without the recorder the chart draws the quarter hours.
      if (loadedEntry === entryId) {
        recorded = null;
      }
    }
  }

  async function loadHistory(entryId: string) {
    void loadRecorded(
      entryId,
      [supply.entity_id, supply.setpoint_entity_id ?? null].filter(
        (entityId): entityId is string => entityId !== null,
      ),
    );

    try {
      const reply = await session.history(entryId, HISTORY_HOURS);

      // Another entry may have been chosen while this one loaded.
      if (loadedEntry !== entryId) {
        return;
      }

      history = reply;
      historyError = null;
    } catch (cause) {
      if (loadedEntry !== entryId) {
        return;
      }

      historyError = cause instanceof Error ? cause.message : String(cause);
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

    // Against assuming the temperature stays where it was, which is hard to
    // beat in a slow house.
    const still = accuracy.no_change_mean_abs;

    const sentence =
      still === null || still === undefined
        ? measured
        : `${measured} ${t("accuracy_no_change", {
            still: formatTemperature(still, locale),
          })}`;

    // A lean smaller than a sensor's resolution is not worth a sentence.
    if (Math.abs(accuracy.bias) < 0.05) {
      return sentence;
    }

    const lean = t(accuracy.bias > 0 ? "accuracy_warmer" : "accuracy_colder", {
      bias: formatTemperature(Math.abs(accuracy.bias), locale),
    });

    return `${sentence} ${lean}`;
  });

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

  // The adjustment wears the colour of the adjustment panel.
  const sentMark = $derived.by(() => {
    if (heroKey === "hero_colder") {
      return "more";
    }

    return heroKey === "hero_warmer" ? "less" : "";
  });

  const supply = $derived(snapshot.supply);

  // K/h the room warms from what the model does not explain.
  const disturbance = $derived(snapshot.learning.filter.disturbance);

  // Statuses that need explaining: the heat pump is not, or not yet, doing
  // what it is sent.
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

  const heroParts = $derived(parts(t(heroKey)));

  // What trust waits for now, in a few words; null at full trust.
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

    return t("learning_short_trust", {
      trust: formatNumber(learning.trust * 100, locale, 0),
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
    {#if snapshot.savings !== null && snapshot.savings !== undefined}
      <div>
        <dt title={t("fact_savings_help")}>{t("fact_savings")}</dt>
        <dd>{formatNumber(snapshot.savings * 100, locale, 0)}&nbsp;%</dd>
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
    <p class="kmp-check" role="status">{t("prices_wait_for_trust")}</p>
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
    recordedSupply={recordedPoints(
      supply.entity_id === null ? undefined : recorded?.[supply.entity_id],
    )}
    recordedSetpoint={recordedPoints(
      supply.setpoint_entity_id
        ? recorded?.[supply.setpoint_entity_id]
        : undefined,
    )}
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
