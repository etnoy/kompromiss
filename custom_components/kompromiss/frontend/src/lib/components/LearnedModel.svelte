<script lang="ts">
  import { Button } from "kumo-svelte/components/button";
  import { formatClock, formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import {
    checksHoursLeft,
    historyHoursLeft,
    learningSteps,
  } from "../learning.js";
  import type { LearningStepName } from "../learning.js";
  import type { PanelSession } from "../session.js";
  import type { Learning } from "../types.js";

  let {
    learning,
    waterInput = null,
    session,
    t,
    locale,
    hour12,
  }: {
    learning: Learning;
    waterInput?: "supply" | "return" | null;
    session: PanelSession;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  let clearing = $state(false);
  let error = $state<string | null>(null);
  let confirmation = $state<HTMLDialogElement>();

  const uid = $props.id();

  const model = $derived(learning.model);
  const progress = $derived(learning.progress);
  const steps = $derived(learningSteps(learning));

  const curveSource = {
    measured: "learned_curve_measured",
    setpoint: "learned_curve_setpoint",
    settings: "learned_curve_settings",
  } as const;

  const curveKey = $derived(
    learning.supply_curve.source === "measured" && waterInput === "return"
      ? "learned_curve_return"
      : curveSource[learning.supply_curve.source],
  );

  function hours(value: number) {
    return formatNumber(value, locale, value < 10 ? 1 : 0);
  }

  function percent(share: number) {
    return formatNumber(share * 100, locale, 0);
  }

  function detail(step: LearningStepName): string | null {
    switch (step) {
      case "history": {
        return t("learned_history_left", {
          have: formatNumber(Math.floor(progress.history_hours), locale, 0),
          need: formatNumber(progress.history_needed, locale, 0),
          left: formatNumber(historyHoursLeft(learning), locale, 0),
        });
      }

      case "variation": {
        const text = t("learned_variation_left", {
          have: formatNumber(progress.swing ?? 0, locale, 1),
          need: formatNumber(progress.swing_needed, locale, 1),
        });

        return learning.probing
          ? `${text} ${t("learned_variation_probing")}`
          : text;
      }

      case "fit": {
        if (progress.next_fit_at === null) {
          return null;
        }

        const time = formatClock(progress.next_fit_at * 1000, locale, hour12);

        return t(
          learning.fit?.status === "ok"
            ? "learned_fit_rejected"
            : "learned_fit_next",
          { time },
        );
      }

      case "forecasts": {
        return t("learned_forecasts_left", {
          have: formatNumber(progress.forecasts, locale, 0),
          need: formatNumber(progress.forecasts_needed, locale, 0),
          left: formatNumber(checksHoursLeft(learning), locale, 0),
        });
      }

      case "error": {
        return progress.error === null
          ? t("learned_error_waiting")
          : t("learned_error_left", {
              have: formatNumber(progress.error, locale, 2),
              need: formatNumber(progress.error_needed, locale, 2),
            });
      }
    }
  }

  function confirmed() {
    confirmation?.close();
    void clear();
  }

  function backdrop(event: MouseEvent) {
    if (event.target === confirmation) {
      confirmation.close();
    }
  }

  async function clear() {
    clearing = true;
    error = null;

    try {
      await session.clearLearned();
    } catch (error_) {
      error = t("learned_failed", {
        error: error_ instanceof Error ? error_.message : String(error_),
      });
    } finally {
      clearing = false;
    }
  }
</script>

<div class="kmp-learned wide">
  <h3>{t("learned_model")}</h3>
  <p>
    {t(learning.fitted ? "learned_fitted" : "learned_prior")}
    {#if learning.heating}
      {t(`learned_heating_${learning.heating}`)}
    {/if}
    {t("learned_gain", {
      gain: formatNumber(model.supply_gain, locale, 2),
    })}
    {t("learned_times", {
      fast: hours(model.fast_hours),
      slow: hours(model.slow_hours),
    })}
  </p>
  <p>
    {t(curveKey, {
      intercept: formatNumber(learning.supply_curve.intercept, locale, 1),
      slope: formatNumber(learning.supply_curve.slope, locale, 2),
    })}
  </p>
  <p role="status">
    {learning.authority === null
      ? t("learned_authority_full")
      : t("learned_authority", {
          confidence: percent(learning.confidence),
          authority: formatNumber(learning.authority, locale, 0),
        })}
  </p>
  {#if learning.authority !== null}
    <ol class="kmp-learning-steps" aria-label={t("learned_progress")}>
      {#each steps as item (item.step)}
        {@const text = item.phase === "done" ? null : detail(item.step)}
        <li data-phase={item.phase}>
          <span class="kmp-marker" aria-hidden="true">
            {#if item.phase === "done"}
              <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
            {/if}
          </span>
          <div class="kmp-step">
            <p class="kmp-step-label">
              <span>{t(`learned_step_${item.step}`)}</span>
              <span class="sr-only">{t(`phase_${item.phase}`)}</span>
            </p>
            {#if text}
              <p class="kmp-step-hint">{text}</p>
            {/if}
            {#if item.share !== null && item.phase !== "done"}
              <span class="kmp-learning-meter" aria-hidden="true">
                <span style:inline-size="{item.share * 100}%"></span>
              </span>
            {/if}
          </div>
        </li>
      {/each}
    </ol>
  {/if}
  <Button
    variant="secondary"
    type="button"
    loading={clearing}
    disabled={clearing}
    onclick={() => confirmation?.showModal()}
  >
    {t("learned_clear")}
  </Button>
  <dialog
    bind:this={confirmation}
    class="kmp-confirm"
    role="alertdialog"
    aria-labelledby="{uid}-title"
    aria-describedby="{uid}-text"
    onclick={backdrop}
  >
    <h4 id="{uid}-title">{t("learned_clear_title")}</h4>
    <p id="{uid}-text">{t("learned_clear_text")}</p>
    <div class="kmp-confirm-actions">
      <Button
        variant="secondary"
        type="button"
        onclick={() => confirmation?.close()}
      >
        {t("cancel")}
      </Button>
      <Button variant="destructive" type="button" onclick={confirmed}>
        {t("learned_clear_confirm")}
      </Button>
    </div>
  </dialog>
  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}
</div>
