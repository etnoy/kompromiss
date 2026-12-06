<script lang="ts">
  import { formatTemperature } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import {
    checklist,
    explain,
    priceHours,
    type ChecklistItem,
  } from "../readiness.js";
  import type { Snapshot } from "../types.js";

  let {
    snapshot,
    t,
    locale,
  }: {
    snapshot: Snapshot;
    t: Translate;
    locale: string;
  } = $props();

  const items = $derived(checklist(snapshot.readiness));
  const area = $derived(String(snapshot.settings.electricity_price_area ?? ""));

  function label({ step }: ChecklistItem) {
    switch (step.step) {
      case "outdoor_sensor": {
        return t("step_outdoor_sensor");
      }

      case "indoor_sensor": {
        return t("step_indoor_sensor");
      }

      case "prices": {
        return t("step_prices", { area });
      }

      case "plan": {
        return t("step_plan");
      }
    }
  }

  // A finished sensor shows its reading with the mark it has in the forecast.
  function reading({ step }: ChecklistItem) {
    if (step.step === "outdoor_sensor") {
      return {
        text: formatTemperature(snapshot.now.outdoor, locale),
        series: "measured",
      };
    }

    if (step.step === "indoor_sensor") {
      return {
        text: formatTemperature(snapshot.now.indoor, locale),
        series: "indoor",
      };
    }

    return null;
  }

  function details(item: ChecklistItem) {
    if (item.phase === "done") {
      return item.step.step === "prices"
        ? [t("prices_done", { hours: priceHours(snapshot.prices) })]
        : [];
    }

    return item.phase === "pending"
      ? []
      : explain(item.step, area).map(({ key, values }) => t(key, values));
  }

  function sensorName({ step }: ChecklistItem) {
    if (!step.entity_id) {
      return null;
    }

    return step.name && step.name !== step.entity_id
      ? `${step.name}, ${step.entity_id}`
      : step.entity_id;
  }
</script>

<section class="kmp-checklist" aria-labelledby="kmp-checklist-title">
  <h2 id="kmp-checklist-title">{t("checklist_title")}</h2>
  <p class="kmp-checklist-intro">{t("checklist_intro")}</p>

  <ol aria-live="polite">
    {#each items as item (item.step.step)}
      {@const value = item.phase === "done" ? reading(item) : null}
      {@const lines = details(item)}
      {@const sensor = sensorName(item)}
      <li
        data-phase={item.phase}
        aria-current={item.phase === "current" || item.phase === "failed"
          ? "step"
          : undefined}
      >
        <span class="kmp-marker" aria-hidden="true">
          {#if item.phase === "done"}
            <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
          {:else if item.phase === "failed"}
            <svg viewBox="0 0 16 16"><path d="M8 3.5v5.5M8 12v.5" /></svg>
          {/if}
        </span>

        <div class="kmp-step">
          <p class="kmp-step-label">
            <span>{label(item)}</span>
            <span class="sr-only">{t(`phase_${item.phase}`)}</span>
            {#if value}
              <span class="kmp-value mark" data-series={value.series}
                >{value.text}</span
              >
            {/if}
          </p>

          {#if sensor && item.phase !== "pending"}
            <p class="kmp-step-sensor">{sensor}</p>
          {/if}

          {#each lines as line, index (index)}
            <p class={index === 0 ? "kmp-step-detail" : "kmp-step-hint"}>
              {line}
            </p>
          {/each}
        </div>
      </li>
    {/each}
  </ol>
</section>
