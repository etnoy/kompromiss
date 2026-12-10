<script lang="ts">
  import { Button } from "kumo-svelte/components/button";
  import EntityPicker from "./EntityPicker.svelte";
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { joinSensors, splitSensors } from "../indoor.js";
  import { reading } from "../setup.js";
  import type { TemperatureSensor } from "../types.js";

  let {
    id,
    label,
    help,
    value,
    changed,
    error,
    t,
    locale,
    sensors,
    hass,
    addLabel = t("indoor_add"),
    deviceClass = "temperature",
    unit = "°C",
    onchange,
  }: {
    id: string;
    label: string;
    help: string;
    value: string;
    changed: boolean;
    error: string | null;
    t: Translate;
    locale: string;
    sensors: ReadonlyArray<TemperatureSensor> | null;
    hass: unknown;
    addLabel?: string;
    deviceClass?: string;
    unit?: string;
    onchange: (value: string) => void;
  } = $props();

  const chosen = $derived(splitSensors(value));

  const addable = $derived(
    (sensors ?? []).filter((sensor) => !chosen.includes(sensor.entity_id)),
  );

  function find(entityId: string) {
    return sensors?.find((sensor) => sensor.entity_id === entityId);
  }

  function shown(entityId: string) {
    const sensor = find(entityId);
    const number = sensor ? reading(sensor) : null;

    return number === null
      ? t("vote_missing")
      : `${formatNumber(number, locale)}\u{A0}${sensor?.unit ?? unit}`;
  }

  function missing(entityId: string) {
    const sensor = find(entityId);

    return !sensor || reading(sensor) === null;
  }

  function add(entityId: string) {
    if (entityId !== "") {
      onchange(joinSensors([...chosen, entityId]));
    }
  }

  function remove(entityId: string) {
    onchange(joinSensors(chosen.filter((item) => item !== entityId)));
  }
</script>

<div
  class="kmp-field wide kmp-indoor-field"
  class:changed
  class:invalid={error !== null}
  role="group"
  aria-labelledby="{id}-label"
  aria-describedby="{id}-help{error === null ? '' : ` ${id}-error`}"
>
  <span id="{id}-label" class="kmp-indoor-label">{label}</span>

  {#if chosen.length > 0}
    <ul class="kmp-indoor-list">
      {#each chosen as entityId (entityId)}
        {@const name = find(entityId)?.name ?? entityId}
        <li>
          <span class="kmp-option-text">
            <span>{name}</span>
            <small>{entityId}</small>
          </span>
          <span class="kmp-value" class:missing={missing(entityId)}
            >{shown(entityId)}</span
          >
          <Button
            variant="ghost"
            type="button"
            aria-label={t("indoor_remove", { name })}
            onclick={() => remove(entityId)}
          >
            {t("indoor_remove_short")}
          </Button>
        </li>
      {/each}
    </ul>
  {/if}

  {#key value}
    {#if hass}
      <EntityPicker
        {id}
        {hass}
        value=""
        label={addLabel}
        helper=""
        domains={["sensor"]}
        deviceClasses={sensors ? undefined : [deviceClass]}
        entities={sensors ? addable.map((sensor) => sensor.entity_id) : null}
        onchange={add}
      />
    {:else}
      <select
        {id}
        class="kmp-indoor-add"
        value=""
        aria-label={addLabel}
        onchange={(event) => add(event.currentTarget.value)}
      >
        <option value="">{addLabel}</option>
        {#each addable as sensor (sensor.entity_id)}
          <option value={sensor.entity_id}
            >{sensor.name} ({shown(sensor.entity_id)})</option
          >
        {/each}
      </select>
    {/if}
  {/key}

  {#if error !== null}
    <small id="{id}-error" class="error">{error}</small>
  {/if}
  <small id="{id}-help" class="hint">{help}</small>
</div>
