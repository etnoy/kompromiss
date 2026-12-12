<script lang="ts">
  import type { Translate } from "../i18n/translations.js";
  import { sensorInput } from "../settings.js";
  import type { SensorInput } from "../settings.js";

  let {
    id,
    label,
    value,
    changed,
    t,
    onchange,
  }: {
    id: string;
    label: string;
    value: string;
    changed: boolean;
    t: Translate;
    onchange: (value: SensorInput) => void;
  } = $props();

  const chosen = $derived(sensorInput(value));

  const choices = [
    {
      input: "outdoor",
      name: "output_input_outdoor",
      help: "output_input_outdoor_help",
    },
    {
      input: "room",
      name: "output_input_room",
      help: "output_input_room_help",
    },
  ] as const;
</script>

<fieldset class="kmp-field wide kmp-input-choice" class:changed>
  <legend>{label}</legend>
  <div class="kmp-input-options">
    {#each choices as { input: choice, name, help } (choice)}
      <label class="kmp-input-option" class:chosen={chosen === choice}>
        <input
          type="radio"
          name={id}
          value={choice}
          checked={chosen === choice}
          aria-describedby="{id}-{choice}-help"
          onchange={() => onchange(choice)}
        />
        <svg viewBox="0 0 156 52" aria-hidden="true" focusable="false">
          <rect class="pump" x="96" y="2" width="58" height="48" rx="6" />
          <text class="terminal" x="104" y="14"
            >{t("input_terminal_outdoor")}</text
          >
          <text class="terminal" x="104" y="36">{t("input_terminal_room")}</text
          >
          {#if choice === "outdoor"}
            <path class="wire device" d="M30 14H96" />
            <g class="resistor" transform="translate(4 8)">
              <rect width="26" height="12" rx="3" />
              <path d="M4 6h3l2-4 3 8 3-8 3 8 2-4h3" />
            </g>
            <path class="wire empty" d="M60 36H96" />
          {:else}
            <path class="wire real" d="M24 14H96" />
            <circle class="sensor" cx="17" cy="14" r="6" />
            <path class="wire device" d="M30 36H96" />
            <g class="resistor" transform="translate(4 30)">
              <rect width="26" height="12" rx="3" />
              <path d="M4 6h3l2-4 3 8 3-8 3 8 2-4h3" />
            </g>
          {/if}
          <circle class="pin" cx="96" cy="14" r="2.5" />
          <circle class="pin" cx="96" cy="36" r="2.5" />
        </svg>
        <span class="kmp-input-text">
          <strong>{t(name)}</strong>
          <small id="{id}-{choice}-help" class="hint">{t(help)}</small>
        </span>
      </label>
    {/each}
  </div>
</fieldset>
