<script lang="ts">
  import { formatNumber } from "../format.js";
  import { isMessageKey, type Translate } from "../i18n/translations.js";
  import type { DraftValue } from "../settings.js";
  import { reading } from "../setup.js";
  import type { SettingDefinition, TemperatureSensor } from "../types.js";

  let {
    definition,
    value,
    changed,
    error,
    t,
    locale,
    sensors = null,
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
    onchange: (value: DraftValue) => void;
  } = $props();

  const id = $derived(`kmp-${definition.key}`);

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
      <option value="">{t("sensor_none")}</option>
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
        inputmode={definition.kind === "text" ? "text" : "decimal"}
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
