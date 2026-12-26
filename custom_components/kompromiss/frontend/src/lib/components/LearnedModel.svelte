<script lang="ts">
  import { formatClock, formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import {
    checksHoursLeft,
    historyHoursLeft,
    learningSteps,
  } from "../learning.js";
  import type { LearningStepName } from "../learning.js";
  import type { Learning, Snapshot } from "../types.js";

  const ADDON_HOURS = 3;
  const COMPRESSOR_HOURS = 3;

  let {
    learning,
    addon,
    compressor,
    t,
    locale,
    hour12,
  }: {
    learning: Learning;
    addon?: Snapshot["addon"];
    compressor?: Snapshot["compressor"];
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
  } = $props();

  const addonFit = $derived(learning.fit?.addon);
  const addonSource = $derived(learning.electricity?.addon_source ?? null);
  const addonKnee = $derived(learning.electricity?.addon_knee ?? null);
  const addonRate = $derived(learning.electricity?.addon_rate ?? 0);
  const addonKept = $derived(learning.electricity?.addon_kept ?? false);

  const addonSwitches = $derived(
    addon !== undefined && addon.entity_ids.length > 0,
  );

  const addonNow = $derived.by(() => {
    if (!addon || addon.stages === null) {
      return t("vote_missing");
    }

    if (addon.stages === 0) {
      return t("state_off");
    }

    return addon.entity_ids.length > 1
      ? t("learned_addon_stages", {
          on: formatNumber(addon.stages, locale, 0),
          of: formatNumber(addon.entity_ids.length, locale, 0),
        })
      : t("state_on");
  });

  const kilowatts = (watts: number) =>
    t("learned_addon_kw", { kw: formatNumber(watts / 1000, locale, 1) });

  const addonPower = $derived.by(() => {
    const electricity = learning.electricity;

    if (addonSource === "power") {
      return (electricity?.addon_levels ?? []).map((level) => kilowatts(level));
    }

    if (addonSource !== "entity" || !addon) {
      return [];
    }

    return addon.heaters.map((heater, index) => {
      const watts = electricity?.heater_watts?.[index] ?? null;

      return t("learned_addon_heater", {
        name: heater.name ?? heater.entity_id,
        power: watts === null ? t("learned_addon_unseen") : kilowatts(watts),
      });
    });
  });

  const addonHeat = $derived.by(() => {
    const gain = learning.addon?.gain ?? 0;

    if (gain > 0) {
      return t("learned_addon_gain", { gain: formatNumber(gain, locale, 1) });
    }

    if (addonFit === undefined || addonFit.hours < ADDON_HOURS) {
      return t("learned_addon_hours", {
        have: formatNumber(addonFit?.hours ?? 0, locale, 1),
        need: formatNumber(ADDON_HOURS, locale, 0),
      });
    }

    return t("learned_addon_none");
  });

  const compressorFit = $derived(learning.fit?.compressor);
  const compressorWeight = $derived(learning.compressor?.weight ?? 0);
  const compressorShare = $derived(learning.compressor?.share ?? null);

  const compressorNow = $derived.by(() => {
    if (!compressor || compressor.reading === null) {
      return t("vote_missing");
    }

    if (compressor.state === "on" || compressor.state === "off") {
      return t(compressor.state === "on" ? "state_on" : "state_off");
    }

    const number = Number(compressor.state);
    const shown = formatNumber(Number.isFinite(number) ? number : 0, locale);

    return compressor.unit ? `${shown}\u{A0}${compressor.unit}` : shown;
  });

  const compressorHeat = $derived.by(() => {
    if (compressorWeight > 0) {
      return t("learned_compressor_weight", {
        value: percent(compressorWeight),
      });
    }

    if (compressorFit === undefined || compressorFit.hours < COMPRESSOR_HOURS) {
      return t("learned_compressor_hours", {
        have: formatNumber(compressorFit?.hours ?? 0, locale, 1),
        need: formatNumber(COMPRESSOR_HOURS, locale, 0),
      });
    }

    return t("learned_compressor_none");
  });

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
  {#if addonSwitches || addonSource !== null}
    <p id="kmp-learned-addon" class="kmp-learned-label">
      {t("learned_addon")}
    </p>
    <dl class="kmp-learned-times" aria-labelledby="kmp-learned-addon">
      {#if addonSwitches}
        <div>
          <dt>{t("learned_addon_now")}</dt>
          <dd>{addonNow}</dd>
        </div>
        <div>
          <dt>{t("learned_addon_heat")}</dt>
          <dd>{addonHeat}</dd>
        </div>
      {/if}
      {#if addonSource !== null}
        <div>
          <dt>{t("learned_addon_source")}</dt>
          <dd>{t(`learned_addon_source_${addonSource}`)}</dd>
        </div>
      {/if}
      {#if addonKnee !== null}
        <div>
          <dt>{t("learned_addon_starts")}</dt>
          <dd>
            <span class="kmp-learned-line">
              {t("learned_addon_knee", {
                supply: formatNumber(addonKnee, locale, 0),
                watts: formatNumber(addonRate, locale, 0),
              })}
            </span>
            {#if addonKept}
              <span class="kmp-learned-line kmp-learned-note">
                {t("learned_addon_kept")}
              </span>
            {/if}
          </dd>
        </div>
      {/if}
      {#if addonPower.length > 0}
        <div>
          <dt>{t("learned_addon_power")}</dt>
          <dd>
            {#each addonPower as line, index (index)}
              <span class="kmp-learned-line">{line}</span>
            {/each}
          </dd>
        </div>
      {/if}
    </dl>
  {/if}
  {#if compressor}
    <p id="kmp-learned-compressor" class="kmp-learned-label">
      {t("learned_compressor")}
    </p>
    <dl class="kmp-learned-times" aria-labelledby="kmp-learned-compressor">
      <div>
        <dt>{t("learned_compressor_now")}</dt>
        <dd>{compressorNow}</dd>
      </div>
      <div>
        <dt>{t("learned_compressor_heat")}</dt>
        <dd>{compressorHeat}</dd>
      </div>
      {#if compressorWeight > 0 && compressorShare !== null}
        <div>
          <dt>{t("learned_compressor_plan")}</dt>
          <dd>
            {t("learned_compressor_share", { value: percent(compressorShare) })}
          </dd>
        </div>
      {/if}
    </dl>
  {/if}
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
