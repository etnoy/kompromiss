<script lang="ts">
  import { Button } from "kumo-svelte/components/button";
  import EntityPicker from "./EntityPicker.svelte";
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { joinSensors, splitSensors } from "../indoor.js";
  import { NAME_LENGTH } from "../settings.js";
  import { reading } from "../setup.js";
  import type { OnOffEntity, TemperatureSensor } from "../types.js";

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
    domains = ["sensor"],
    names = {},
    onrename,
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
    sensors: ReadonlyArray<TemperatureSensor | OnOffEntity> | null;
    hass: unknown;
    addLabel?: string;
    deviceClass?: string;
    unit?: string;
    domains?: ReadonlyArray<string>;
    names?: Readonly<Record<string, string>>;
    onrename?: ((entityId: string, name: string) => void) | undefined;
    onchange: (value: string) => void;
  } = $props();

  let editing = $state<string | null>(null);

  function homeAssistantName(entityId: string) {
    return find(entityId)?.name ?? entityId;
  }

  function startRename(entityId: string) {
    editing = entityId;
  }

  function finishRename(entityId: string, text: string) {
    if (editing !== entityId) {
      return;
    }

    editing = null;
    const name = text.trim() === homeAssistantName(entityId) ? "" : text;
    onrename?.(entityId, name);
  }

  function focus(node: HTMLInputElement) {
    node.focus();
    node.select();
  }

  const chosen = $derived(splitSensors(value));

  const addable = $derived(
    (sensors ?? []).filter((sensor) => !chosen.includes(sensor.entity_id)),
  );

  function find(entityId: string) {
    return sensors?.find((sensor) => sensor.entity_id === entityId);
  }

  const onOff = $derived(!domains.includes("sensor"));

  function switched(state: string) {
    if (state === "on") {
      return t("state_on");
    }

    return state === "off" ? t("state_off") : null;
  }

  function shown(entityId: string) {
    const sensor = find(entityId);

    if (onOff) {
      return (sensor ? switched(sensor.state) : null) ?? t("vote_missing");
    }

    const number = sensor ? reading(sensor) : null;
    const shownUnit = sensor && "unit" in sensor ? sensor.unit : null;

    return number === null
      ? t("vote_missing")
      : `${formatNumber(number, locale)}\u{A0}${shownUnit ?? unit}`;
  }

  function missing(entityId: string) {
    const sensor = find(entityId);

    if (!sensor) {
      return true;
    }

    return (onOff ? switched(sensor.state) : reading(sensor)) === null;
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
        {@const name = names[entityId] ?? homeAssistantName(entityId)}
        <li>
          {#if editing === entityId}
            <span class="kmp-option-text kmp-rename">
              <input
                type="text"
                autocomplete="off"
                maxlength={NAME_LENGTH}
                value={names[entityId] ?? ""}
                placeholder={homeAssistantName(entityId)}
                aria-label={t("indoor_name", { entity: entityId })}
                aria-describedby="{id}-name-hint"
                use:focus
                onkeydown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    finishRename(entityId, event.currentTarget.value);
                  } else if (event.key === "Escape") {
                    event.preventDefault();
                    editing = null;
                  }
                }}
                onblur={(event) =>
                  finishRename(entityId, event.currentTarget.value)}
              />
              <small id="{id}-name-hint">{t("indoor_name_hint")}</small>
            </span>
          {:else}
            <span class="kmp-option-text">
              <span>{name}</span>
              <small
                >{names[entityId] === undefined
                  ? entityId
                  : `${homeAssistantName(entityId)} · ${entityId}`}</small
              >
            </span>
          {/if}
          <span class="kmp-value" class:missing={missing(entityId)}
            >{shown(entityId)}</span
          >
          {#if onrename && editing !== entityId}
            <Button
              variant="ghost"
              type="button"
              aria-label={t("indoor_rename", { name })}
              onclick={() => startRename(entityId)}
            >
              {t("indoor_rename_short")}
            </Button>
          {/if}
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
        domains={[...domains]}
        deviceClasses={sensors || onOff ? undefined : [deviceClass]}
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
