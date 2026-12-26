<script lang="ts">
  import { onMount } from "svelte";
  import { Button } from "kumo-svelte/components/button";
  import { Loader } from "kumo-svelte/components/loader";
  import SensorVote from "./SensorVote.svelte";
  import { formatNumber, formatTemperature } from "../format.js";
  import { isMessageKey } from "../i18n/translations.js";
  import type { Translate } from "../i18n/translations.js";
  import { vote } from "../indoor.js";
  import type { PanelSession } from "../session.js";
  import { candidates, reading } from "../setup.js";
  import type { Role } from "../setup.js";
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

  const SEARCH_FROM = 7;

  let sensors = $state<ReadonlyArray<TemperatureSensor> | null>(null);
  let loadError = $state<string | null>(null);

  let outdoor = $state<ReadonlyArray<string>>([]);
  let indoor = $state<ReadonlyArray<string>>([]);

  let search = $state<Record<Role, string>>({ outdoor: "", indoor: "" });
  let outdoorChosen = $state(false);
  let saving = $state(false);
  let saveError = $state<string | null>(null);

  const ready = $derived(outdoor.length > 0 && indoor.length > 0);

  const outdoorOpen = $derived(!outdoorChosen);
  const indoorOpen = $derived(outdoorChosen);

  const outdoorPreview = $derived(
    vote(outdoor.map((entityId) => readingOf(entityId))),
  );

  const preview = $derived(vote(indoor.map((entityId) => readingOf(entityId))));

  function readingOf(entityId: string) {
    const sensor = find(entityId);

    return {
      entity_id: entityId,
      name: sensor?.name ?? null,
      value: sensor ? reading(sensor) : null,
    };
  }

  onMount(async () => {
    try {
      sensors = await session.temperatureSensors();
    } catch (error) {
      loadError = error instanceof Error ? error.message : String(error);
    }
  });

  function find(entityId: string | null) {
    return sensors?.find((sensor) => sensor.entity_id === entityId);
  }

  function toggleOutdoor(entityId: string, checked: boolean) {
    outdoor = checked
      ? [...outdoor.filter((item) => item !== entityId), entityId]
      : outdoor.filter((item) => item !== entityId);
    indoor = indoor.filter((item) => item !== entityId);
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
      return outdoorChosen ? "done" : "current";
    }

    if (indoor.length > 0) {
      return "done";
    }

    return outdoorChosen ? "current" : "pending";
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

    if (outdoor.length === 0 || indoor.length === 0) {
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
    } catch (error) {
      saveError = t("save_failed", {
        error: error instanceof Error ? error.message : String(error),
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
          {@render marker(outdoorChosen)}

          <fieldset class="kmp-step">
            <legend class="kmp-step-label">{t("setup_outdoor_question")}</legend
            >
            {#if !outdoorOpen}
              {@const sensor = outdoor.length === 1 ? find(outdoor[0]) : null}
              <div class="kmp-choice">
                {#if sensor}
                  {@render optionText(sensor, true, "measured")}
                {:else}
                  <span class="kmp-option-text">
                    <span>
                      {outdoor
                        .map((entityId) => find(entityId)?.name ?? entityId)
                        .join(", ")}
                    </span>
                  </span>
                  {#if outdoorPreview.middle !== null}
                    <span class="kmp-value" data-series="outdoor"
                      >{formatTemperature(outdoorPreview.middle, locale)}</span
                    >
                  {/if}
                {/if}
                <Button
                  variant="ghost"
                  type="button"
                  onclick={() => (outdoorChosen = false)}
                >
                  {t("setup_change")}
                </Button>
              </div>
            {:else}
              <p class="kmp-step-hint">{t("setup_outdoor_help")}</p>
              {@render searchBox("outdoor")}

              <div class="kmp-picker">
                {#each candidates(sensors, "outdoor", search.outdoor, []) as sensor (sensor.entity_id)}
                  {@const selected = outdoor.includes(sensor.entity_id)}
                  <label class="kmp-option">
                    <input
                      type="checkbox"
                      value={sensor.entity_id}
                      checked={selected}
                      onchange={(event) =>
                        toggleOutdoor(
                          sensor.entity_id,
                          event.currentTarget.checked,
                        )}
                    />
                    {@render optionText(sensor, selected, "measured")}
                  </label>
                {:else}
                  <p class="kmp-picker-empty">{t("setup_no_match")}</p>
                {/each}
              </div>

              {#if outdoor.length > 1 && outdoorPreview.middle !== null}
                <SensorVote
                  place="outdoor"
                  readings={outdoorPreview.readings}
                  middle={outdoorPreview.middle}
                  {t}
                  {locale}
                />
              {/if}

              <div class="kmp-step-next">
                <Button
                  variant="secondary"
                  type="button"
                  disabled={outdoor.length === 0}
                  onclick={() => (outdoorChosen = true)}
                >
                  {t("setup_next")}
                </Button>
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
                <SensorVote
                  place="indoor"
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
