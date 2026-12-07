<script lang="ts">
  import { onMount } from "svelte";
  import { Button } from "kumo-svelte/components/button";
  import { Loader } from "kumo-svelte/components/loader";
  import IndoorVote from "./IndoorVote.svelte";
  import { formatNumber } from "../format.js";
  import { isMessageKey, type Translate } from "../i18n/translations.js";
  import { vote } from "../indoor.js";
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

  // One outdoor sensor, and any number of indoor ones whose middle reading
  // the plan follows.
  let outdoor = $state<string | null>(null);
  let indoor = $state<readonly string[]>([]);

  let search = $state<Record<Role, string>>({ outdoor: "", indoor: "" });
  let editingOutdoor = $state(false);
  let saving = $state(false);
  let saveError = $state<string | null>(null);

  const ready = $derived(outdoor !== null && indoor.length > 0);

  // The outdoor question closes once answered. The indoor one stays open,
  // since there is no telling when someone has ticked their last room.
  const outdoorOpen = $derived(outdoor === null || editingOutdoor);
  const indoorOpen = $derived(outdoor !== null && !editingOutdoor);

  // What the plan would follow with the sensors ticked so far.
  const preview = $derived(
    vote(
      indoor.map((entityId) => {
        const sensor = find(entityId);

        return {
          entity_id: entityId,
          name: sensor?.name ?? null,
          value: sensor ? reading(sensor) : null,
        };
      }),
    ),
  );

  onMount(async () => {
    try {
      sensors = await session.temperatureSensors();
    } catch (cause) {
      loadError = cause instanceof Error ? cause.message : String(cause);
    }
  });

  function find(entityId: string | null) {
    return sensors?.find((sensor) => sensor.entity_id === entityId);
  }

  function chooseOutdoor(entityId: string) {
    outdoor = entityId;
    // A sensor cannot count as both outside and inside.
    indoor = indoor.filter((item) => item !== entityId);
    editingOutdoor = false;
    saveError = null;
  }

  function toggleIndoor(entityId: string, checked: boolean) {
    indoor = checked
      ? [...indoor.filter((item) => item !== entityId), entityId]
      : indoor.filter((item) => item !== entityId);
    saveError = null;
  }

  function phase(role: Role) {
    if (role === "outdoor") {
      return outdoor === null ? "current" : "done";
    }

    if (indoor.length > 0) {
      return "done";
    }

    return outdoor === null ? "pending" : "current";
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

    if (!outdoor || indoor.length === 0) {
      return;
    }

    saving = true;
    saveError = null;

    try {
      const result = await session.saveSensors(outdoor, indoor);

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

{#snippet marker(done: boolean)}
  <span class="kmp-marker" aria-hidden="true">
    {#if done}
      <svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7" /></svg>
    {/if}
  </span>
{/snippet}

{#snippet searchBox(role: Role)}
  {#if (sensors?.length ?? 0) >= SEARCH_FROM}
    <input
      class="kmp-setup-search"
      type="search"
      autocomplete="off"
      placeholder={t("setup_search")}
      aria-label={t("setup_search")}
      bind:value={search[role]}
    />
  {/if}
{/snippet}

{#snippet optionText(
  sensor: TemperatureSensor,
  selected: boolean,
  series: string,
)}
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
{/snippet}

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
        <li data-phase={phase("outdoor")}>
          {@render marker(outdoor !== null)}

          <fieldset class="kmp-step">
            <legend class="kmp-step-label">{t("setup_outdoor_question")}</legend
            >
            {#if !outdoorOpen}
              {@const sensor = find(outdoor)}
              {#if sensor}
                <div class="kmp-choice">
                  {@render optionText(sensor, true, "measured")}
                  <Button
                    variant="ghost"
                    type="button"
                    onclick={() => (editingOutdoor = true)}
                  >
                    {t("setup_change")}
                  </Button>
                </div>
              {/if}
            {:else}
              <p class="kmp-step-hint">{t("setup_outdoor_help")}</p>
              {@render searchBox("outdoor")}

              <div class="kmp-picker">
                {#each candidates(sensors, "outdoor", search.outdoor, null) as sensor (sensor.entity_id)}
                  {@const selected = outdoor === sensor.entity_id}
                  <label class="kmp-option">
                    <input
                      type="radio"
                      name="kmp-outdoor"
                      value={sensor.entity_id}
                      checked={selected}
                      onchange={() => chooseOutdoor(sensor.entity_id)}
                    />
                    {@render optionText(sensor, selected, "measured")}
                  </label>
                {:else}
                  <p class="kmp-picker-empty">{t("setup_no_match")}</p>
                {/each}
              </div>
            {/if}
          </fieldset>
        </li>

        <li data-phase={phase("indoor")}>
          {@render marker(indoor.length > 0)}

          <fieldset class="kmp-step">
            <legend class="kmp-step-label">{t("setup_indoor_question")}</legend>
            {#if indoorOpen}
              <p class="kmp-step-hint">{t("setup_indoor_help")}</p>
              {@render searchBox("indoor")}

              <div class="kmp-picker">
                {#each candidates(sensors, "indoor", search.indoor, outdoor) as sensor (sensor.entity_id)}
                  {@const selected = indoor.includes(sensor.entity_id)}
                  <label class="kmp-option">
                    <input
                      type="checkbox"
                      value={sensor.entity_id}
                      checked={selected}
                      onchange={(event) =>
                        toggleIndoor(
                          sensor.entity_id,
                          event.currentTarget.checked,
                        )}
                    />
                    {@render optionText(sensor, selected, "indoor")}
                  </label>
                {:else}
                  <p class="kmp-picker-empty">{t("setup_no_match")}</p>
                {/each}
              </div>

              {#if indoor.length > 1 && preview.middle !== null}
                <IndoorVote
                  readings={preview.readings}
                  middle={preview.middle}
                  {t}
                  {locale}
                />
              {/if}
            {:else if indoor.length > 0}
              <p class="kmp-step-sensor">
                {indoor
                  .map((entityId) => find(entityId)?.name ?? entityId)
                  .join(", ")}
              </p>
            {/if}
          </fieldset>
        </li>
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
