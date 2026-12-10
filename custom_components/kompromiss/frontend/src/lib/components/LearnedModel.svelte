<script lang="ts">
  import { formatClock, formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import {
    checksHoursLeft,
    historyHoursLeft,
    learningSteps,
  } from "../learning.js";
  import type { LearningStepName } from "../learning.js";
  import type { Learning } from "../types.js";

  let {
    learning,
    t,
    locale,
    hour12,
  }: {
    learning: Learning;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  const model = $derived(learning.model);
  const progress = $derived(learning.progress);
  const steps = $derived(learningSteps(learning));

  const confidence = $derived(
    learning.authority === null
      ? 1
      : Math.min(Math.max(learning.confidence, 0), 1),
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
</script>

<section class="kmp-learned" aria-labelledby="kmp-learned-title">
  <h3 id="kmp-learned-title">{t("learned_model")}</h3>
  <p id="kmp-learned-times" class="kmp-learned-label">{t("learned_times")}</p>
  <dl class="kmp-learned-times" aria-labelledby="kmp-learned-times">
    <div>
      <dt>{t("learned_time_heating")}</dt>
      <dd>{t("learned_hours", { hours: hours(model.fast_hours) })}</dd>
    </div>
    <div>
      <dt>{t("learned_time_rooms")}</dt>
      <dd>{t("learned_hours", { hours: hours(model.slow_hours) })}</dd>
    </div>
  </dl>
  <div class="kmp-learned-confidence" role="status">
    <p class="kmp-learned-score">
      <span class="kmp-learned-label">{t("learned_confidence")}</span>
      <strong>{t("learned_percent", { value: percent(confidence) })}</strong>
    </p>
    <span class="kmp-learning-meter" aria-hidden="true">
      <span style:inline-size="{confidence * 100}%"></span>
    </span>
  </div>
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
</section>
