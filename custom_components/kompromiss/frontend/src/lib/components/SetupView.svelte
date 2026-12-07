<script lang="ts">
  import { onMount } from "svelte";
  import { Button } from "kumo-svelte/components/button";
  import { Loader } from "kumo-svelte/components/loader";
  import { formatNumber } from "../format.js";
  import { isMessageKey, type Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";
  import { candidates, reading, type Role } from "../setup.js";
  import type { TemperatureSensor } from "../types.js";

  let {
    session,
    t,
    locale,
  }: {
    session: PanelSession;
    t: Translate;
    locale: string;
  } = $props();

  // The search box only earns its place once the list gets long.
  const SEARCH_FROM = 7;

  let sensors = $state<readonly TemperatureSensor[] | null>(null);
  let loadError = $state<string | null>(null);

  let chosen = $state<Record<Role, string | null>>({
    outdoor: null,
    indoor: null,
  });

  let search = $state<Record<Role, string>>({ outdoor: "", indoor: "" });
  let editing = $state<Role | null>(null);
  let saving = $state(false);
  let saveError = $state<string | null>(null);

  const roles: { role: Role; series: string }[] = [
    { role: "outdoor", series: "measured" },
    { role: "indoor", series: "indoor" },
  ];

  const other: Record<Role, Role> = { outdoor: "indoor", indoor: "outdoor" };
  const ready = $derived(chosen.outdoor !== null && chosen.indoor !== null);

  onMount(async () => {
    try {
      sensors = await session.temperatureSensors();
    } catch (cause) {
      loadError = cause instanceof Error ? cause.message : String(cause);
    }
  });

  function choose(role: Role, entityId: string) {
    chosen = { ...chosen, [role]: entityId };
    editing = null;
    saveError = null;
  }

  // One question is open at a time: the first unanswered one, or the one the
  // user asked to change.
  function open(role: Role) {
    return editing === null
      ? chosen[role] === null && phase(role) === "current"
      : editing === role;
  }

  function choice(role: Role) {
    return sensors?.find((sensor) => sensor.entity_id === chosen[role]);
  }

  function phase(role: Role) {
    if (chosen[role] !== null) {
      return "done";
    }

    return role === "outdoor" || chosen.outdoor !== null
      ? "current"
      : "pending";
  }

  function value(sensor: TemperatureSensor) {
    const number = reading(sensor);

    return number === null
      ? sensor.state
      : `${formatNumber(number, locale)}\u{A0}${sensor.unit ?? "°C"}`;
  }

  function place(sensor: TemperatureSensor) {
    return sensor.area
      ? `${sensor.area}, ${sensor.entity_id}`
      : sensor.entity_id;
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();

    if (!chosen.outdoor || !chosen.indoor) {
      return;
    }

    saving = true;
    saveError = null;

    try {
      const result = await session.saveSensors(chosen.outdoor, chosen.indoor);

      if (!result.saved) {
        const key = `setup_error_${result.error}`;
        saveError = isMessageKey(key) ? t(key) : result.error;
      }
      // On success the next snapshot carries the sensors and the panel moves
      // on to the first-plan checklist by itself.
    } catch (cause) {
      saveError = t("save_failed", {
        error: cause instanceof Error ? cause.message : String(cause),
      });
    } finally {
      saving = false;
    }
  }
</script>

<section class="kmp-checklist kmp-setup" aria-labelledby="kmp-setup-title">
  <h2 id="kmp-setup-title">{t("setup_title")}</h2>
  <p class="kmp-checklist-intro">{t("setup_intro")}</p>

  {#if loadError}
    <p class="error">{t("setup_load_failed", { error: loadError })}</p>
  {:else if sensors === null}
    <div class="kmp-setup-loading"><Loader /></div>
  {:else if sensors.length === 0}
    <p>{t("setup_no_sensors")}</p>
  {:else}
    <form onsubmit={save}>
      <ol>
        {#each roles as { role, series } (role)}
          {@const list = candidates(
            sensors,
            role,
            search[role],
            chosen[other[role]],
          )}
          <li data-phase={phase(role)}>
            <span class="kmp-marker" aria-hidden="true">
              {#if chosen[role] !== null}
                <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
              {/if}
            </span>

            <fieldset class="kmp-step">
              <legend class="kmp-step-label"
                >{t(`setup_${role}_question`)}</legend
              >
              {#if !open(role)}
                {@const sensor = choice(role)}
                {#if sensor}
                  <div class="kmp-choice">
                    <span class="kmp-option-text">
                      <span>{sensor.name}</span>
                      <small>{place(sensor)}</small>
                    </span>
                    <span
                      class="kmp-value"
                      class:mark={reading(sensor) !== null}
                      class:missing={reading(sensor) === null}
                      data-series={series}>{value(sensor)}</span
                    >
                    <Button
                      variant="ghost"
                      type="button"
                      onclick={() => (editing = role)}
                    >
                      {t("setup_change")}
                    </Button>
                  </div>
                {/if}
              {:else}
                <p class="kmp-step-hint">{t(`setup_${role}_help`)}</p>

                {#if sensors.length >= SEARCH_FROM}
                  <input
                    class="kmp-setup-search"
                    type="search"
                    autocomplete="off"
                    placeholder={t("setup_search")}
                    aria-label={t("setup_search")}
                    bind:value={search[role]}
                  />
                {/if}

                <div class="kmp-picker">
                  {#each list as sensor (sensor.entity_id)}
                    {@const selected = chosen[role] === sensor.entity_id}
                    <label class="kmp-option">
                      <input
                        type="radio"
                        name="kmp-{role}"
                        value={sensor.entity_id}
                        checked={selected}
                        onchange={() => choose(role, sensor.entity_id)}
                      />
                      <span class="kmp-option-text">
                        <span>{sensor.name}</span>
                        <small>{place(sensor)}</small>
                      </span>
                      <span
                        class="kmp-value"
                        class:mark={selected && reading(sensor) !== null}
                        class:missing={reading(sensor) === null}
                        data-series={series}>{value(sensor)}</span
                      >
                    </label>
                  {:else}
                    <p class="kmp-picker-empty">{t("setup_no_match")}</p>
                  {/each}
                </div>
              {/if}
            </fieldset>
          </li>
        {/each}
      </ol>

      <div class="kmp-setup-actions">
        <Button
          variant="primary"
          type="submit"
          loading={saving}
          disabled={!ready || saving}
        >
          {t(saving ? "saving" : "setup_start")}
        </Button>
        {#if saveError}
          <p class="error" role="alert">{saveError}</p>
        {/if}
      </div>
    </form>
  {/if}
</section>
