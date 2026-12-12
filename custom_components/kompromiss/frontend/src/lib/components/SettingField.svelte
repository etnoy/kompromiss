<script lang="ts">
  import EntityPicker from "./EntityPicker.svelte";
  import IndoorSensorsField from "./IndoorSensorsField.svelte";
  import SensorInputField from "./SensorInputField.svelte";
  import { formatNumber } from "../format.js";
  import { isMessageKey } from "../i18n/translations.js";
  import type { Translate } from "../i18n/translations.js";
  import { OUTDOOR_SENSOR } from "../settings.js";
  import type { DraftValue } from "../settings.js";
  import { reading } from "../setup.js";
  import { hasHourlyForecast } from "../weather.js";
  import type {
    CompressorSensor,
    OnOffEntity,
    PowerSensor,
    SettingDefinition,
    Snapshot,
    TemperatureSensor,
  } from "../types.js";

  let {
    definition,
    value,
    changed,
    error,
    t,
    locale,
    sensors = null,
    powerSensors = null,
    addonHeaters = null,
    compressorSensors = null,
    hass = null,
    price = null,
    textKey = null,
    onchange,
  }: {
    definition: SettingDefinition;
    value: DraftValue;
    changed: boolean;
    error: string | null;
    t: Translate;
    locale: string;
    sensors?: ReadonlyArray<TemperatureSensor> | null;
    powerSensors?: ReadonlyArray<PowerSensor> | null;
    addonHeaters?: ReadonlyArray<OnOffEntity> | null;
    compressorSensors?: ReadonlyArray<CompressorSensor> | null;
    hass?: unknown;
    price?: Snapshot["price"] | null;
    textKey?: string | null;
    onchange: (value: DraftValue) => void;
  } = $props();

  const id = $derived(`kmp-${definition.key}`);

  const providers = ["nordpool", "tibber", "sensor"] as const;

  const chosenSource = $derived(
    price?.sources.find((source) => source.id === String(value)) ?? null,
  );

  const missingSource = $derived(String(value) !== "" && chosenSource === null);

  const required = $derived(definition.group === "sensors");

  const words = $derived(textKey ?? definition.key);

  const label = $derived(isMessageKey(words) ? t(words) : definition.key);

  const help = $derived.by(() => {
    const key = `${words}_help`;

    return isMessageKey(key) ? t(key) : "";
  });

  const ends = $derived.by(() => {
    const low = `${definition.key}_low`;
    const high = `${definition.key}_high`;

    return [isMessageKey(low) ? t(low) : "", isMessageKey(high) ? t(high) : ""];
  });

  const share = $derived.by(() => {
    const low = definition.minimum ?? 0;
    const high = definition.maximum ?? 100;
    const position = (Number(value) - low) / (high - low);

    return Number.isFinite(position)
      ? Math.min(Math.max(position, 0), 1) * 100
      : 0;
  });

  const sliderText = $derived.by(() => {
    const key = `${definition.key}_value`;
    const number = formatNumber(Number(value), locale, 0);

    return isMessageKey(key) ? t(key, { value: number }) : number;
  });

  const fallback = $derived.by(() => {
    if (definition.kind !== "number" && definition.kind !== "integer") {
      return "";
    }

    const digits = String(definition.default).split(".", 2)[1]?.length ?? 0;

    return t("default_value", {
      value: `${formatNumber(Number(definition.default), locale, Math.min(digits, 4))}${definition.unit ? `\u{A0}${definition.unit}` : ""}`,
    });
  });

  const choices = $derived(
    definition.kind === "compressor_sensor" ? compressorSensors : sensors,
  );

  const missing = $derived(
    (definition.kind === "sensor" || definition.kind === "compressor_sensor") &&
      String(value) !== "" &&
      (choices ?? []).every((sensor) => sensor.entity_id !== String(value)),
  );

  function switched(state: string) {
    if (state === "on") {
      return t("state_on");
    }

    return state === "off" ? t("state_off") : null;
  }

  function sensorLabel(sensor: TemperatureSensor) {
    const number = reading(sensor);

    if (number === null) {
      const state = switched(sensor.state);

      return state === null ? sensor.name : `${sensor.name} (${state})`;
    }

    const unit =
      sensor.unit ?? (definition.kind === "compressor_sensor" ? null : "°C");

    return unit === null
      ? `${sensor.name} (${formatNumber(number, locale)})`
      : `${sensor.name} (${formatNumber(number, locale)}\u{A0}${unit})`;
  }
</script>

{#if definition.kind === "boolean"}
  <div class="kmp-field wide" class:changed>
    <label class="kmp-toggle">
      <input
        class="switch"
        type="checkbox"
        checked={value === true}
        aria-describedby="{id}-help"
        onchange={(event) => onchange(event.currentTarget.checked)}
      />
      <span>
        {label}
        {#if help}
          <small id="{id}-help" class="hint">{help}</small>
        {/if}
      </span>
    </label>
  </div>
{:else if definition.kind === "sensor_input"}
  <SensorInputField
    {id}
    {label}
    value={String(value)}
    {changed}
    {t}
    onchange={(choice) => onchange(choice)}
  />
{:else if definition.kind === "slider"}
  <div
    class="kmp-field wide kmp-slider"
    class:changed
    class:invalid={error !== null}
  >
    <div class="kmp-slider-head">
      <label for={id}>{label}</label>
      <output for={id}>{sliderText}</output>
    </div>
    <div class="kmp-slider-ends" aria-hidden="true">
      <span class:leaning={share < 50}>{ends[0]}</span>
      <span class:leaning={share > 50}>{ends[1]}</span>
    </div>
    <input
      {id}
      type="range"
      style:--kmp-slider-share="{share}%"
      min={definition.minimum ?? 0}
      max={definition.maximum ?? 100}
      step={definition.step ?? 1}
      value={Number(value)}
      aria-describedby="{id}-help"
      aria-valuetext={sliderText}
      oninput={(event) => onchange(event.currentTarget.value)}
    />
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
    {#if help}
      <small id="{id}-help" class="hint">{help}</small>
    {/if}
  </div>
{:else if definition.kind === "sensors"}
  <IndoorSensorsField
    {id}
    {label}
    {help}
    value={String(value)}
    {changed}
    {error}
    {t}
    {locale}
    {sensors}
    {hass}
    addLabel={t(
      definition.key === OUTDOOR_SENSOR ? "outdoor_add" : "indoor_add",
    )}
    onchange={(entities) => onchange(entities)}
  />
{:else if definition.kind === "power_sensors"}
  <IndoorSensorsField
    {id}
    {label}
    {help}
    value={String(value)}
    {changed}
    {error}
    {t}
    {locale}
    sensors={powerSensors}
    {hass}
    addLabel={t("power_add")}
    deviceClass="power"
    unit="W"
    onchange={(entities) => onchange(entities)}
  />
{:else if definition.kind === "addon_heaters"}
  <IndoorSensorsField
    {id}
    {label}
    {help}
    value={String(value)}
    {changed}
    {error}
    {t}
    {locale}
    sensors={addonHeaters}
    {hass}
    addLabel={t("addon_add")}
    domains={["binary_sensor", "switch", "input_boolean"]}
    onchange={(entities) => onchange(entities)}
  />
{:else if definition.kind === "sensor" && hass}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    <EntityPicker
      {id}
      {hass}
      value={String(value)}
      {label}
      helper={help}
      domains={["sensor"]}
      deviceClasses={sensors ? undefined : ["temperature"]}
      entities={sensors?.map((sensor) => sensor.entity_id) ?? null}
      onchange={(entity) => onchange(entity)}
    />
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
  </div>
{:else if definition.kind === "compressor_sensor" && hass}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    <EntityPicker
      {id}
      {hass}
      value={String(value)}
      {label}
      helper={help}
      domains={["binary_sensor", "switch", "input_boolean", "sensor"]}
      entities={compressorSensors?.map((sensor) => sensor.entity_id) ?? null}
      onchange={(entity) => onchange(entity)}
    />
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
  </div>
{:else if definition.kind === "output" && hass}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    <EntityPicker
      {id}
      {hass}
      value={String(value)}
      {label}
      helper={help}
      domains={["number", "input_number"]}
      onchange={(entity) => onchange(entity)}
    />
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
  </div>
{:else if definition.kind === "switch" && hass}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    <EntityPicker
      {id}
      {hass}
      value={String(value)}
      {label}
      helper={help}
      domains={["switch", "input_boolean"]}
      onchange={(entity) => onchange(entity)}
    />
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
  </div>
{:else if definition.kind === "weather" && hass}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    <EntityPicker
      {id}
      {hass}
      value={String(value)}
      {label}
      helper={help}
      domains={["weather"]}
      filter={hasHourlyForecast}
      onchange={(entity) => onchange(entity)}
    />
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
  </div>
{:else if definition.kind === "price_source"}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    {#if (price?.sources.length ?? 0) > 0 || String(value)}
      <label for={id}>{label}</label>
      <select
        {id}
        value={String(value)}
        aria-invalid={error === null ? undefined : "true"}
        aria-describedby="{id}-help{error === null ? '' : ` ${id}-error`}"
        onchange={(event) => onchange(event.currentTarget.value)}
      >
        <option value="" disabled={String(value) !== ""}>
          {t("price_source_choose")}
        </option>
        {#if missingSource}
          <option value={String(value)}>{String(value)}</option>
        {/if}
        {#each providers as provider (provider)}
          {@const choices = (price?.sources ?? []).filter(
            (source) => source.provider === provider,
          )}
          {#if choices.length > 0}
            <optgroup label={t(`price_provider_${provider}`)}>
              {#each choices as source (source.id)}
                <option value={source.id}>{source.name}</option>
              {/each}
            </optgroup>
          {/if}
        {/each}
      </select>
      {#if error !== null}
        <small id="{id}-error" class="error">{error}</small>
      {/if}
      <small id="{id}-help" class="hint">
        {chosenSource?.currency
          ? t("price_source", { currency: chosenSource.currency })
          : ""}
      </small>
    {:else}
      <p class="hint">{t("price_source_missing")}</p>
    {/if}
  </div>
{:else if definition.kind === "sensor" || definition.kind === "compressor_sensor"}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    <label for={id}>{label}</label>
    <select
      {id}
      value={String(value)}
      aria-invalid={error === null ? undefined : "true"}
      aria-describedby="{id}-help{error === null ? '' : ` ${id}-error`}"
      onchange={(event) => onchange(event.currentTarget.value)}
    >
      {#if !required}
        <option value="">{t("sensor_none")}</option>
      {/if}
      {#if missing}
        <option value={String(value)}>{String(value)}</option>
      {/if}
      {#each choices ?? [] as sensor (sensor.entity_id)}
        <option value={sensor.entity_id}>{sensorLabel(sensor)}</option>
      {/each}
    </select>
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
    {#if help}
      <small id="{id}-help" class="hint">{help}</small>
    {/if}
  </div>
{:else}
  <div class="kmp-field" class:changed class:invalid={error !== null}>
    <label for={id}>{label}</label>
    <div class="kmp-input">
      <input
        {id}
        type="text"
        inputmode={["text", "output", "switch", "weather"].includes(
          definition.kind,
        )
          ? "text"
          : "decimal"}
        autocomplete="off"
        spellcheck="false"
        value={String(value)}
        aria-invalid={error === null ? undefined : "true"}
        aria-describedby="{id}-help{error === null ? '' : ` ${id}-error`}"
        oninput={(event) => onchange(event.currentTarget.value)}
      />
      {#if definition.unit}
        <span>{definition.unit}</span>
      {/if}
    </div>
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
    <small id="{id}-help" class="hint">
      {help}
      {#if fallback}
        {fallback}.
      {/if}
    </small>
  </div>
{/if}
