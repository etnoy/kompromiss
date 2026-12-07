<script lang="ts">
  import { Button } from "kumo-svelte/components/button";
  import { formatSigned } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";

  // The heat Kompromiss has learned, with a button to forget it. Clearing acts
  // at once and is not part of the settings form's unsaved changes.
  let {
    value,
    session,
    t,
    locale,
  }: {
    value: number | null;
    session: PanelSession;
    t: Translate;
    locale: string;
  } = $props();

  let clearing = $state(false);
  let error = $state<string | null>(null);

  async function clear() {
    clearing = true;
    error = null;

    try {
      await session.clearLearnedHeat();
    } catch (cause) {
      error = t("learned_heat_failed", {
        error: cause instanceof Error ? cause.message : String(cause),
      });
    } finally {
      clearing = false;
    }
  }
</script>

<div class="kmp-learned">
  <h3>{t("learned_heat")}</h3>
  <p>{t("learned_heat_help")}</p>
  {#if value !== null}
    <p role="status">
      {t("learned_heat_now", { value: formatSigned(value / 1000, locale) })}
    </p>
  {/if}
  <Button
    variant="secondary"
    type="button"
    loading={clearing}
    disabled={clearing}
    onclick={() => void clear()}
  >
    {t("learned_heat_clear")}
  </Button>
  {#if error}
    <p class="error" role="alert">{error}</p>
  {/if}
</div>
