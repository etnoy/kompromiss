<script lang="ts">
  import { onMount, untrack } from "svelte";
  import * as Result from "effect/Result";
  import { Button } from "kumo-svelte/components/button";
  import ForgetLearned from "./ForgetLearned.svelte";
  import HeatCurve from "./HeatCurve.svelte";
  import SettingField from "./SettingField.svelte";
  import {
    formatClock,
    formatNumber,
    formatTemperature,
    hour12Preference,
  } from "../format.js";
  import { loadEntityPicker } from "../ha-components.js";
  import { isMessageKey } from "../i18n/translations.js";
  import type { Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";
  import {
    GROUPS,
    INDOOR_SENSOR,
    OUTDOOR_SENSOR,
    OUTPUT_ENTITY,
    OUTPUT_INPUT,
    OUTPUT_SWITCH,
    SENSOR_DEFINITIONS,
    deviceSwitch,
    parseField,
    roomOffset,
    sensorInput,
    shownInGroup,
    reviewDraft,
    splitChanges,
    toDraft,
    withSensors,
  } from "../settings.js";
  import type { Draft, DraftValue, FieldError } from "../settings.js";
  import type {
    HomeAssistant,
    SettingDefinition,
    SettingValue,
    OnOffEntity,
    CompressorSensor,
    PowerSensor,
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

  let sensors = $state<ReadonlyArray<TemperatureSensor> | null>(null);

  let powerSensors = $state<ReadonlyArray<PowerSensor> | null>(null);

  let addonHeaters = $state<ReadonlyArray<OnOffEntity> | null>(null);

  let compressorSensors = $state<ReadonlyArray<CompressorSensor> | null>(null);

  let picker = $state(false);

  onMount(async () => {
    void loadEntityPicker().then((loaded) => {
      picker = loaded;
    });

    void session
      .powerSensors()
      .then((found) => {
        powerSensors = found;
      })
      .catch(() => {
        powerSensors = [];
      });

    void session
      .addonHeaters()
      .then((found) => {
        addonHeaters = found;
      })
      .catch(() => {
        addonHeaters = [];
      });

    void session
      .compressorSensors()
      .then((found) => {
        compressorSensors = found;
      })
      .catch(() => {
        compressorSensors = [];
      });

    try {
      sensors = await session.temperatureSensors();
    } catch {
      sensors = [];
    }
  });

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

  const saved = $derived(withSensors(snapshot.settings, snapshot.sensors));
  const review = $derived(reviewDraft(draft, saved, definitions));
  const changeCount = $derived(Object.keys(review.changes).length);

  const dirty = $derived(
    changeCount > 0 || Object.keys(review.errors).length > 0,
  );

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

    if (key === OUTPUT_ENTITY && draft[OUTPUT_SWITCH] === "") {
      const relay = deviceSwitch(hass?.entities, String(value));

      if (relay !== null) {
        draft = { ...draft, [OUTPUT_SWITCH]: relay };
      }
    }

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
    } catch (error) {
      saveError = t("save_failed", {
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      saving = false;
    }
  }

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

  const ROOM_EXAMPLE = 6;

  const input = $derived(sensorInput(draft[OUTPUT_INPUT]));

  const exampleRoom = $derived(
    roomOffset(ROOM_EXAMPLE, draftNumber("room_input_ratio")),
  );

  const roomNow = $derived.by(() => {
    const output = snapshot.output;
    const room = output.device_value ?? null;

    return output.input === "room" && room !== null && output.value !== null
      ? { room, outdoor: output.value }
      : null;
  });

  function textKey(key: string) {
    if (input !== "room") {
      return null;
    }

    const roomKey = `${key}_room`;

    return isMessageKey(roomKey) ? roomKey : null;
  }

  function groupHelp(group: string) {
    const key =
      group === "output" && input === "room"
        ? "group_output_room_help"
        : `group_${group}_help`;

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
          {#each shownInGroup(definitions, group, input) as definition (definition.key)}
            <SettingField
              {definition}
              value={draft[definition.key] ?? ""}
              changed={changed(definition)}
              error={fieldError(definition)}
              {t}
              {locale}
              {sensors}
              {powerSensors}
              {addonHeaters}
              {compressorSensors}
              hass={picker ? hass : null}
              price={snapshot.price}
              textKey={textKey(definition.key)}
              onchange={(value) => update(definition.key, value)}
            />
          {/each}
          {#if group === "output" && input === "room"}
            <div class="kmp-room-note wide" role="status">
              {#if exampleRoom !== null}
                <p>
                  {t("room_input_example", {
                    outdoor: formatTemperature(ROOM_EXAMPLE, locale),
                    room: formatTemperature(exampleRoom, locale),
                  })}
                </p>
              {/if}
              {#if roomNow !== null}
                <p>
                  {t("room_input_now", {
                    room: formatTemperature(roomNow.room, locale),
                    outdoor: formatTemperature(roomNow.outdoor, locale),
                  })}
                </p>
              {/if}
            </div>
          {/if}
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
              measured={snapshot.supply.input === "return"
                ? null
                : snapshot.supply.measured}
              {t}
              {locale}
            />
          {/if}
          {#if group === "building"}
            <ForgetLearned {session} {t} />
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
