<script lang="ts">
  import { Button } from "kumo-svelte/components/button";
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";
  import type { Learning } from "../types.js";

  // What Kompromiss has learned about the house, in words, with a button to
  // start over. Clearing acts at once and is not part of the settings form's
  // unsaved changes.
  let {
    learning,
    session,
    t,
    locale,
  }: {
    learning: Learning;
    session: PanelSession;
    t: Translate;
    locale: string;
  } = $props();

  let clearing = $state(false);
  let error = $state<string | null>(null);

  const model = $derived(learning.model);
  const fit = $derived(learning.fit);

  // The plans' own forecasts six hours ahead, which trust comes from.
  const longest = $derived(learning.accuracy?.at(-1) ?? null);

  const curveSource = {
    measured: "learned_curve_measured",
    setpoint: "learned_curve_setpoint",
    settings: "learned_curve_settings",
  } as const;

  function hours(value: number) {
    return formatNumber(value, locale, value < 10 ? 1 : 0);
  }

  async function clear() {
    clearing = true;
    error = null;

    try {
      await session.clearLearned();
    } catch (cause) {
      error = t("learned_failed", {
        error: cause instanceof Error ? cause.message : String(cause),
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
    {t("learned_gain", {
      gain: formatNumber(model.supply_gain, locale, 2),
    })}
    {t("learned_times", {
      fast: hours(model.fast_hours),
      slow: hours(model.slow_hours),
    })}
  </p>
  <p>
    {t(curveSource[learning.supply_curve.source], {
      intercept: formatNumber(learning.supply_curve.intercept, locale, 1),
      slope: formatNumber(learning.supply_curve.slope, locale, 2),
    })}
  </p>
  {#if fit && fit.status !== "ok"}
    <p>
      {t("learned_waiting", { hours: formatNumber(fit.hours ?? 0, locale, 0) })}
    </p>
  {/if}
  <p role="status">
    {learning.authority === null
      ? t("learned_authority_full")
      : t("learned_authority", {
          trust: formatNumber(learning.trust * 100, locale, 0),
          authority: formatNumber(learning.authority, locale, 0),
        })}
    {#if longest?.skill !== null && longest?.skill !== undefined}
      {t("learned_skill", {
        error: formatNumber(longest.mean_abs, locale, 2),
        still: formatNumber(longest.no_change_mean_abs, locale, 2),
      })}
    {/if}
  </p>
  <Button
    variant="secondary"
    type="button"
    loading={clearing}
    disabled={clearing}
    onclick={() => void clear()}
  >
    {t("learned_clear")}
  </Button>
  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}
</div>
