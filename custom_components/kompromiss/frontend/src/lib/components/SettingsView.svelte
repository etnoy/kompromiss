<script lang="ts">
  import { onMount, untrack } from "svelte";
  import * as Result from "effect/Result";
  import { Button } from "kumo-svelte/components/button";
  import HeatCurve from "./HeatCurve.svelte";
  import LearnedModel from "./LearnedModel.svelte";
  import SettingField from "./SettingField.svelte";
  import { formatClock, formatNumber, hour12Preference } from "../format.js";
  import { loadEntityPicker } from "../ha-components.js";
  import { isMessageKey, type Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";
  import {
    GROUPS,
    INDOOR_SENSOR,
    OUTDOOR_SENSOR,
    SENSOR_DEFINITIONS,
    inGroup,
    parseField,
    reviewDraft,
    splitChanges,
    toDraft,
    withSensors,
    type Draft,
    type DraftValue,
    type FieldError,
  } from "../settings.js";
  import type {
    HomeAssistant,
    SettingDefinition,
    SettingValue,
    Snapshot,
    TemperatureSensor,
  } from "../types.js";

  let {
    snapshot,
    session,
    hass,
    t,
    locale,
  }: {
    snapshot: Snapshot;
    session: PanelSession;
    hass: HomeAssistant | null;
    t: Translate;
    locale: string;
  } = $props();

  let draft = $state<Draft>({});
  let saving = $state(false);
  let savedNotice = $state(false);
  let saveError = $state<string | null>(null);
  let serverErrors = $state<Record<string, string>>({});
  let baseline = $state<Readonly<Record<string, SettingValue>>>({});
  let form = $state<HTMLFormElement>();

  // Choices for sensor settings. A failed load leaves only "none" and the
  // saved sensor to choose from.
  let sensors = $state<readonly TemperatureSensor[] | null>(null);

  // Home Assistant's own entity picker replaces the sensor list once it loads.
  let picker = $state(false);

  onMount(async () => {
    void loadEntityPicker().then((loaded) => {
      picker = loaded;
    });

    try {
      sensors = await session.temperatureSensors();
    } catch {
      sensors = [];
    }
  });

  // The heat curve preview follows the draft as the user types.
  function draftNumber(key: string) {
    const definition = definitions.find((item) => item.key === key);
    const raw = draft[key];

    if (!definition || raw === undefined) {
      return NaN;
    }

    const parsed = parseField(definition, raw);

    return Result.isSuccess(parsed) ? Number(parsed.success) : NaN;
  }

  const definitions = $derived([
    ...SENSOR_DEFINITIONS,
    ...snapshot.definitions,
  ]);

  // What is saved, with the outdoor and indoor sensors as two more fields.
  const saved = $derived(withSensors(snapshot.settings, snapshot.sensors));
  const review = $derived(reviewDraft(draft, saved, definitions));
  const changeCount = $derived(Object.keys(review.changes).length);

  const dirty = $derived(
    changeCount > 0 || Object.keys(review.errors).length > 0,
  );

  // Take new values from Home Assistant into fields the user has not touched.
  $effect.pre(() => {
    const incoming = saved;
    const fresh = toDraft(incoming, definitions);

    untrack(() => {
      const previous = toDraft(baseline, definitions);
      const next: Draft = { ...fresh };

      for (const [key, value] of Object.entries(draft)) {
        if (key in previous && value !== previous[key]) {
          next[key] = value;
        }
      }

      draft = next;
      baseline = incoming;
    });
  });

  function update(key: string, value: DraftValue) {
    draft = { ...draft, [key]: value };
    savedNotice = false;
    saveError = null;

    if (!(key in serverErrors)) {
      return;
    }

    const { [key]: _removed, ...rest } = serverErrors;
    serverErrors = rest;
  }

  function message(definition: SettingDefinition, error: FieldError) {
    const values = {
      minimum: formatNumber(
        definition.minimum,
        locale,
        decimals(definition.minimum),
      ),
      maximum: formatNumber(
        definition.maximum,
        locale,
        decimals(definition.maximum),
      ),
    };

    return t(`error_${error}`, values);
  }

  function decimals(value: number | null) {
    return Math.min(String(value ?? "").split(".", 2)[1]?.length ?? 0, 4);
  }

  function fieldError(definition: SettingDefinition) {
    const local = review.errors[definition.key];

    return local
      ? message(definition, local)
      : (serverErrors[definition.key] ?? null);
  }

  function changed(definition: SettingDefinition) {
    return definition.key in review.changes || definition.key in review.errors;
  }

  function discard() {
    draft = toDraft(saved, definitions);
    serverErrors = {};
    saveError = null;
  }

  async function save() {
    if (Object.keys(review.errors).length > 0 || changeCount === 0) {
      return;
    }

    saving = true;
    saveError = null;

    try {
      const { sensors: chosen, options } = splitChanges(review.changes, saved);
      let settings = snapshot.settings;

      if (chosen) {
        const result = await session.saveSensors(chosen.outdoor, chosen.indoor);

        if (!result.saved) {
          rejected(
            result.field === "outdoor" ? OUTDOOR_SENSOR : INDOOR_SENSOR,
            result.error,
          );

          return;
        }
      }

      if (Object.keys(options).length > 0) {
        const result = await session.save(options);

        if (!result.saved) {
          rejected(result.field, result.error);

          return;
        }

        settings = result.settings;
      }

      baseline = withSensors(settings, chosen ?? snapshot.sensors);
      draft = toDraft(baseline, definitions);
      savedNotice = true;
    } catch (cause) {
      saveError = t("save_failed", {
        error: cause instanceof Error ? cause.message : String(cause),
      });
    } finally {
      saving = false;
    }
  }

  // Show why Home Assistant refused a save next to the field it names.
  function rejected(field: string | null | undefined, error: string) {
    const key = `error_${error}`;
    const text = isMessageKey(key) ? t(key) : error;

    if (!field) {
      saveError = t("save_failed", { error: text });

      return;
    }

    serverErrors = { ...serverErrors, [field]: text };
    form?.querySelector<HTMLElement>(`#kmp-${field}`)?.focus();
  }

  // Anchor links would change Home Assistant's URL, so scroll instead.
  function jump(group: string) {
    const section = form?.querySelector<HTMLElement>(`#kmp-group-${group}`);
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
    section
      ?.querySelector<HTMLElement>("input")
      ?.focus({ preventScroll: true });
  }

  function groupTitle(group: string) {
    const key = `group_${group}`;

    return isMessageKey(key) ? t(key) : group;
  }

  // Whether the saved weather entity is giving the plan a forecast.
  function weatherNote(weather: Snapshot["weather"]) {
    if (!weather.entity_id) {
      return "";
    }

    if (weather.error !== null) {
      return t("weather_failed", { error: weather.error });
    }

    return weather.updated_at === null
      ? t("weather_waiting")
      : t("weather_updated", {
          time: formatClock(
            weather.updated_at * 1000,
            locale,
            hour12Preference(hass?.locale?.time_format),
          ),
        });
  }

  function groupHelp(group: string) {
    const key = `group_${group}_help`;

    return isMessageKey(key) ? t(key) : "";
  }
</script>

<div class="kmp-settings">
  <ul class="kmp-toc">
    {#each GROUPS as group (group)}
      <li>
        <button type="button" onclick={() => jump(group)}
          >{groupTitle(group)}</button
        >
      </li>
    {/each}
  </ul>

  <form
    bind:this={form}
    novalidate
    onsubmit={(event) => {
      event.preventDefault();
      void save();
    }}
  >
    {#each GROUPS as group (group)}
      <section
        class="kmp-group"
        id="kmp-group-{group}"
        aria-labelledby="kmp-group-{group}-title"
      >
        <header>
          <h2 id="kmp-group-{group}-title">{groupTitle(group)}</h2>
          {#if groupHelp(group)}
            <p>{groupHelp(group)}</p>
          {/if}
        </header>
        <div class="kmp-fields">
          {#each inGroup(definitions, group) as definition (definition.key)}
            <SettingField
              {definition}
              value={draft[definition.key] ?? ""}
              changed={changed(definition)}
              error={fieldError(definition)}
              {t}
              {locale}
              {sensors}
              hass={picker ? hass : null}
              price={snapshot.price}
              onchange={(value) => update(definition.key, value)}
            />
          {/each}
          {#if group === "weather"}
            {@const note = weatherNote(snapshot.weather)}
            {#if note}
              <p
                class="hint wide"
                class:error={snapshot.weather.error !== null}
              >
                {note}
              </p>
            {/if}
          {/if}
          {#if group === "heat_pump"}
            <HeatCurve
              slope={draftNumber("heat_curve_slope")}
              intercept={draftNumber("heat_curve_intercept")}
              maximumSupply={draftNumber("maximum_supply_temperature")}
              lowest={draftNumber("lowest_simulated_temperature")}
              highest={draftNumber("highest_simulated_temperature")}
              sent={snapshot.now.simulated_outdoor}
              measured={snapshot.supply.measured}
              {t}
              {locale}
            />
          {/if}
          {#if group === "building"}
            <LearnedModel
              learning={snapshot.learning}
              {session}
              {t}
              {locale}
              hour12={hour12Preference(hass?.locale?.time_format)}
            />
          {/if}
        </div>
      </section>
    {/each}

    {#if dirty || savedNotice || saveError}
      <div class="kmp-savebar" role="status">
        {#if dirty}
          <p>
            {changeCount === 1
              ? t("unsaved_one")
              : t("unsaved", { count: changeCount })}
          </p>
          <Button
            variant="ghost"
            type="button"
            disabled={saving}
            onclick={discard}
          >
            {t("discard")}
          </Button>
          <Button
            variant="primary"
            type="submit"
            loading={saving}
            disabled={saving ||
              Object.keys(review.errors).length > 0 ||
              changeCount === 0}
          >
            {t(saving ? "saving" : "save")}
          </Button>
        {:else if savedNotice}
          <p>{t("saved")}</p>
        {/if}
        {#if saveError}
          <p class="error">{saveError}</p>
        {/if}
      </div>
    {/if}
  </form>
</div>
