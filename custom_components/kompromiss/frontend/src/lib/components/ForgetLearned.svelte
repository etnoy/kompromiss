<script lang="ts">
  import { Button } from "kumo-svelte/components/button";
  import type { Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";

  let {
    session,
    t,
  }: {
    session: PanelSession;
    t: Translate;
  } = $props();

  let clearing = $state(false);
  let error = $state<string | null>(null);
  let confirmation = $state<HTMLDialogElement>();

  const uid = $props.id();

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

<div class="kmp-forget wide">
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
