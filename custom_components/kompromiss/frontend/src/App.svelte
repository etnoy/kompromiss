<script lang="ts">
  import { fromStore, type Readable } from "svelte/store";
  import { Banner } from "kumo-svelte/components/banner";
  import { Button } from "kumo-svelte/components/button";
  import { Loader } from "kumo-svelte/components/loader";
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

  // The custom element pushes Home Assistant updates through stores; read
  // them as reactive values.
  const hassValue = $derived(fromStore(hass));
  const sessionValue = $derived(fromStore(session.state));

  let view = $state<View>("forecast");

  const current = $derived(hassValue.current);
  const sessionState = $derived(sessionValue.current);
  const snapshot = $derived(sessionState.snapshot);

  const language = $derived(
    current?.locale?.language ?? current?.language ?? "en",
  );

  const t = $derived(translator(language));
  const hour12 = $derived(hour12Preference(current?.locale?.time_format));
  const dark = $derived(current?.themes?.darkMode === true);

  function reload() {
    globalThis.location.reload();
  }

  // After an update Home Assistant serves a newer panel. Reload once on our
  // own; if the page still runs old code after that, leave it to the button.
  $effect(() => {
    const served = sessionState.outdated;

    if (sessionState.status !== "outdated" || !served) {
      return;
    }

    const key = `kompromiss-reloaded-${served}`;
    let tried = true;

    try {
      tried = globalThis.sessionStorage.getItem(key) !== null;
      globalThis.sessionStorage.setItem(key, "1");
    } catch {
      // Without storage there is no way to stop a reload loop.
    }

    if (!tried) {
      reload();
    }
  });

  // The panel has no sidebar entry; people open it from the integration's
  // page. Return there the way Home Assistant's own subpages do: step back
  // through history, or navigate when the panel was opened directly.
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
      {:else if !snapshot.sensors.outdoor || snapshot.sensors.indoor.length === 0}
        {#key snapshot.entry_id}
          <SetupView {session} {t} locale={language} />
        {/key}
      {:else}
        <div class="kmp-bar">
          <nav aria-label={t("title")}>
            <button
              type="button"
              aria-current={view === "forecast" ? "page" : undefined}
              onclick={() => (view = "forecast")}>{t("view_forecast")}</button
            >
            <button
              type="button"
              aria-current={view === "settings" ? "page" : undefined}
              onclick={() => (view = "settings")}>{t("view_settings")}</button
            >
          </nav>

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
        </div>

        {#if view === "forecast"}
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
