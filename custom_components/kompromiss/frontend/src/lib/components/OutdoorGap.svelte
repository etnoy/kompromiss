<script lang="ts">
  import { gapScale, type Direction } from "../card.js";
  import { formatTemperature } from "../format.js";
  import type { Translate } from "../i18n/translations.js";

  let {
    outdoor,
    sent,
    mode,
    t,
    locale,
  }: {
    outdoor: number;
    sent: number;
    mode: Exclude<Direction, "same">;
    t: Translate;
    locale: string;
  } = $props();

  const scale = $derived(gapScale(outdoor, sent));
  const left = $derived(Math.min(scale.outdoor, scale.sent));
  const right = $derived(Math.max(scale.outdoor, scale.sent));

  // When the heat pump is told it is warmer, the sent mark is on the right.
  const sentOnRight = $derived(mode === "less");
</script>

{#snippet label(kind: "outdoor" | "sent", value: number, onRight: boolean)}
  <p
    class="kc-gap-label"
    data-kind={kind}
    data-side={onRight ? "right" : "left"}
  >
    <span class="kc-gap-value">{formatTemperature(value, locale)}</span>
    <span class="kc-gap-caption"
      >{t(kind === "outdoor" ? "card_outdoor" : "card_sent")}</span
    >
  </p>
{/snippet}

<div class="kc-gap" data-mode={mode}>
  <div class="kc-gap-track" aria-hidden="true">
    <span class="kc-gap-band" style={`left: ${left}%; width: ${right - left}%`}
    ></span>
    <span
      class="kc-gap-mark"
      data-kind="outdoor"
      style={`left: ${scale.outdoor}%`}
    ></span>
    <span class="kc-gap-mark" data-kind="sent" style={`left: ${scale.sent}%`}
    ></span>
  </div>
  <!-- Each label sits outside its mark, in the space beside the pair. -->
  <div
    class="kc-gap-labels"
    style={`grid-template-columns: minmax(min-content, ${left}%) 1fr minmax(min-content, ${100 - right}%)`}
  >
    {#if sentOnRight}
      {@render label("outdoor", outdoor, false)}
      {@render label("sent", sent, true)}
    {:else}
      {@render label("sent", sent, false)}
      {@render label("outdoor", outdoor, true)}
    {/if}
  </div>
</div>
