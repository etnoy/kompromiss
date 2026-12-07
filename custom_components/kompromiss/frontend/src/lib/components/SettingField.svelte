<script lang="ts">
  import EntityPicker from "./EntityPicker.svelte";
  import IndoorSensorsField from "./IndoorSensorsField.svelte";
  import { formatNumber } from "../format.js";
  import { isMessageKey, type Translate } from "../i18n/translations.js";
  import type { DraftValue } from "../settings.js";
  import { reading } from "../setup.js";
  import { hasHourlyForecast } from "../weather.js";
  import type {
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
    hass = null,
    price = null,
    onchange,
  }: {
    definition: SettingDefinition;
    value: DraftValue;
    changed: boolean;
    error: string | null;
    t: Translate;
    locale: string;
    // Choices for a sensor setting; null while they load.
    sensors?: readonly TemperatureSensor[] | null;
    // Home Assistant, once its entity picker is loaded; null keeps the
    // panel's own list.
    hass?: unknown;
    // Where prices come from, for the price area field.
    price?: Snapshot["price"] | null;
    onchange: (value: DraftValue) => void;
  } = $props();

  const id = $derived(`kmp-${definition.key}`);

  // The outdoor and indoor sensors cannot be left empty; planning needs both.
  const required = $derived(definition.group === "sensors");

  const label = $derived(
    isMessageKey(definition.key) ? t(definition.key) : definition.key,
  );

  const help = $derived.by(() => {
    const key = `${definition.key}_help`;

    return isMessageKey(key) ? t(key) : "";
  });

  const fallback = $derived.by(() => {
    // Only numbers have a default worth showing.
    if (definition.kind !== "number" && definition.kind !== "integer") {
      return "";
    }

    const digits = String(definition.default).split(".", 2)[1]?.length ?? 0;

    return t("default_value", {
      value: `${formatNumber(Number(definition.default), locale, Math.min(digits, 4))}${definition.unit ? `\u{A0}${definition.unit}` : ""}`,
    });
  });

  // A saved sensor that no longer reports a temperature stays selectable, so
  // the field still shows what is saved.
  const missing = $derived(
    definition.kind === "sensor" &&
      String(value) !== "" &&
      (sensors ?? []).every((sensor) => sensor.entity_id !== String(value)),
  );

  function sensorLabel(sensor: TemperatureSensor) {
    const number = reading(sensor);

    return number === null
      ? sensor.name
      : `${sensor.name} (${formatNumber(number, locale)}\u{A0}${sensor.unit ?? "°C"})`;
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
        <small id="{id}-help" class="hint">{help}</small>
      </span>
    </label>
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
{:else if definition.kind === "price_area"}
  <div class="kmp-field wide" class:changed class:invalid={error !== null}>
    {#if (price?.areas.length ?? 0) > 1}
      <label for={id}>{label}</label>
      <select
        {id}
        value={String(value) || (price?.area ?? "")}
        aria-describedby="{id}-help"
        onchange={(event) => onchange(event.currentTarget.value)}
      >
        {#each price?.areas ?? [] as area (area)}
          <option value={area}>{area}</option>
        {/each}
      </select>
      <small id="{id}-help" class="hint">{t("price_source_choose")}</small>
    {:else if price?.area}
      <p class="hint">
        {t("price_source", {
          area: price.area,
          currency: price.currency ?? "",
        })}
      </p>
    {:else}
      <p class="hint">{t("price_source_missing")}</p>
    {/if}
  </div>
{:else if definition.kind === "sensor"}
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
      {#each sensors ?? [] as sensor (sensor.entity_id)}
        <option value={sensor.entity_id}>{sensorLabel(sensor)}</option>
      {/each}
    </select>
    {#if error !== null}
      <small id="{id}-error" class="error">{error}</small>
    {/if}
    <small id="{id}-help" class="hint">{help}</small>
  </div>
{:else}
  <div class="kmp-field" class:changed class:invalid={error !== null}>
    <label for={id}>{label}</label>
    <div class="kmp-input">
      <input
        {id}
        type="text"
        inputmode={["text", "output", "weather"].includes(definition.kind)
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
