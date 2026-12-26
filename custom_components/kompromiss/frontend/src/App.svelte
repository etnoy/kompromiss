<script lang="ts">
  import { fromStore } from "svelte/store";
  import type { Readable } from "svelte/store";
  import { Banner } from "kumo-svelte/components/banner";
  import { Button } from "kumo-svelte/components/button";
  import { Loader } from "kumo-svelte/components/loader";
  import CostView from "./lib/components/CostView.svelte";
  import ForecastView from "./lib/components/ForecastView.svelte";
  import SettingsView from "./lib/components/SettingsView.svelte";
  import SetupView from "./lib/components/SetupView.svelte";
  import { hour12Preference } from "./lib/format.js";
  import { translator } from "./lib/i18n/translations.js";
  import type { PanelSession } from "./lib/session.js";
  import type { HomeAssistant, View } from "./lib/types.js";

  let {
    hass,
    session,
  }: {
    hass: Readable<HomeAssistant | null>;
    session: PanelSession;
  } = $props();

  const hassValue = $derived(fromStore(hass));
  const sessionValue = $derived(fromStore(session.state));

  let chosen = $state<View>("forecast");

  const current = $derived(hassValue.current);
  const sessionState = $derived(sessionValue.current);
  const snapshot = $derived(sessionState.snapshot);

  const view = $derived(
    chosen === "cost" && !snapshot?.price.enabled ? "forecast" : chosen,
  );

  const language = $derived(
    current?.locale?.language ?? current?.language ?? "en",
  );

  const t = $derived(translator(language));
  const hour12 = $derived(hour12Preference(current?.locale?.time_format));
  const dark = $derived(current?.themes?.darkMode === true);

  function reload() {
    globalThis.location.reload();
  }

  $effect(() => {
    const served = sessionState.outdated;

    if (sessionState.status !== "outdated" || !served) {
      return;
    }

    const key = `kompromiss-reloaded-${served}`;
    let tried = true;

    try {
      const seen = globalThis.sessionStorage.getItem(key) !== null;
      globalThis.sessionStorage.setItem(key, "1");
      tried = seen;
    } catch {}

    if (!tried) {
      reload();
    }
  });

  function back() {
    if (globalThis.history.length > 1) {
      globalThis.history.back();

      return;
    }

    globalThis.history.replaceState(
      null,
      "",
      "/config/integrations/integration/kompromiss",
    );
    globalThis.dispatchEvent(
      new CustomEvent("location-changed", { detail: { replace: true } }),
    );
  }

  function selectEntry(event: Event & { currentTarget: HTMLSelectElement }) {
    void session.select(event.currentTarget.value);
  }
</script>

{#snippet entryPicker()}
  {#if sessionState.entries.length > 1}
    <label class="kmp-entry">
      {t("entry")}
      <select value={sessionState.selected} onchange={selectEntry}>
        {#each sessionState.entries as entry (entry.entry_id)}
          <option value={entry.entry_id}>{entry.title}</option>
        {/each}
      </select>
    </label>
  {/if}
{/snippet}

<div class="kmp-root" data-mode={dark ? "dark" : "light"}>
  <div class="kmp-app">
    <header class="kmp-toolbar">
      <button
        type="button"
        class="kmp-back"
        aria-label={t("back")}
        title={t("back")}
        onclick={back}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"
          />
        </svg>
      </button>
      <h1>{t("title")}</h1>
    </header>

    <main>
      {#if sessionState.status === "outdated"}
        <div class="kmp-state">
          <p>{t("panel_updated")}</p>
          <Button variant="primary" type="button" onclick={reload}
            >{t("panel_reload")}</Button
          >
        </div>
      {:else if sessionState.status === "error"}
        <Banner
          variant="error"
          text={t("load_failed", { error: sessionState.error ?? "" })}
        />
      {:else if sessionState.status === "empty"}
        <div class="kmp-state"><p>{t("no_entries")}</p></div>
      {:else if !snapshot}
        <div class="kmp-state">
          <Loader />
          <p>{t("loading")}</p>
        </div>
      {:else if snapshot.sensors.outdoor.length === 0 || snapshot.sensors.indoor.length === 0}
        {#if sessionState.entries.length > 1}
          <div class="kmp-bar">{@render entryPicker()}</div>
        {/if}
        {#key snapshot.entry_id}
          <SetupView {session} {t} locale={language} />
        {/key}
      {:else}
        <div class="kmp-bar">
          <nav aria-label={t("title")}>
            <button
              type="button"
              aria-current={view === "forecast" ? "page" : undefined}
              onclick={() => (chosen = "forecast")}>{t("view_forecast")}</button
            >
            {#if snapshot.price.enabled}
              <button
                type="button"
                aria-current={view === "cost" ? "page" : undefined}
                onclick={() => (chosen = "cost")}>{t("view_cost")}</button
              >
            {/if}
            <button
              type="button"
              aria-current={view === "settings" ? "page" : undefined}
              onclick={() => (chosen = "settings")}>{t("view_settings")}</button
            >
          </nav>

          {@render entryPicker()}
        </div>

        {#if view === "cost"}
          <CostView
            {snapshot}
            {session}
            {t}
            locale={language}
            {hour12}
            onsettings={() => (chosen = "settings")}
          />
        {:else if view !== "settings"}
          <ForecastView {snapshot} {session} {t} locale={language} {hour12} />
        {:else}
          <SettingsView
            {snapshot}
            {session}
            hass={current}
            {t}
            locale={language}
          />
        {/if}
      {/if}
    </main>
  </div>
</div>
