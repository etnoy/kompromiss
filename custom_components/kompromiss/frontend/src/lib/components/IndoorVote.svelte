<script lang="ts">
  import { formatTemperature } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import {
    COLD_ROOM_RECOVERY,
    nearMinimum,
    scale,
    type IndoorReading,
  } from "../indoor.js";

  // Each indoor sensor on one shared axis, with a line through the middle
  // reading the plan follows. Sorted warmest first, so the middle reading is
  // also the middle row. The highest allowed is a quiet line; the lowest
  // allowed shows, in red, once a room comes close to it, since every room is
  // kept above it on its own.

  let {
    readings,
    middle,
    minimum = null,
    maximum = null,
    t,
    locale,
  }: {
    readings: readonly IndoorReading[];
    middle: number;
    // The comfort band. The setup preview has none yet.
    minimum?: number | null;
    maximum?: number | null;
    t: Translate;
    locale: string;
  } = $props();

  const rows = $derived(
    readings.toSorted(
      (a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity),
    ),
  );

  const showMinimum = $derived(nearMinimum(readings, minimum));

  const axis = $derived(
    scale(readings, middle, [
      ...(maximum === null ? [] : [maximum]),
      ...(showMinimum && minimum !== null ? [minimum] : []),
    ]),
  );

  const reporting = $derived(readings.filter((r) => r.value !== null).length);

  const coldRooms = $derived(
    readings
      .filter((reading) => reading.too_cold)
      .map((reading) => reading.name ?? reading.entity_id),
  );

  function below(reading: IndoorReading) {
    return (
      minimum !== null && reading.value !== null && reading.value < minimum
    );
  }

  function note(reading: IndoorReading) {
    if (reading.value === null) {
      return t("vote_missing");
    }

    return below(reading) || reading.too_cold ? t("vote_below") : null;
  }
</script>

<section class="kmp-vote" aria-labelledby="kmp-vote-title">
  <h3 id="kmp-vote-title">{t("vote_title")}</h3>
  <p class="kmp-vote-intro">
    {t("vote_middle", { value: formatTemperature(middle, locale) })}
    {#if reporting === 2}
      {t("vote_two")}
    {/if}
  </p>
  {#if coldRooms.length > 0 && minimum !== null}
    <p class="kmp-vote-alert" role="alert">
      {t("vote_cold_rooms", {
        rooms: coldRooms.join(", "),
        recovered: formatTemperature(minimum + COLD_ROOM_RECOVERY, locale),
      })}
    </p>
  {/if}

  <div class="kmp-vote-plot" style:--rows={rows.length + 1}>
    <span
      class="kmp-vote-guide"
      aria-hidden="true"
      style:--middle="{axis.at(middle)}%"
    >
      {#if showMinimum && minimum !== null}
        <span class="kmp-vote-cold" style:--at="{axis.at(minimum)}%"></span>
      {/if}
      {#if maximum !== null}
        <span class="kmp-vote-maximum" style:--at="{axis.at(maximum)}%"></span>
      {/if}
    </span>

    {#if maximum !== null || showMinimum}
      <p class="kmp-vote-limits">
        {#if showMinimum && minimum !== null}
          <span data-limit="minimum" style:--at="{axis.at(minimum)}%"
            >{t("vote_minimum")} {formatTemperature(minimum, locale)}</span
          >
        {/if}
        {#if maximum !== null}
          <!-- On the side away from the middle line, so it does not cross it. -->
          <span
            data-limit="maximum"
            data-side={middle > maximum ? "left" : "right"}
            style:--at="{axis.at(maximum)}%"
            >{t("vote_maximum")} {formatTemperature(maximum, locale)}</span
          >
        {/if}
      </p>
    {/if}

    <ul>
      {#each rows as reading (reading.entity_id)}
        {@const text = note(reading)}
        <li
          data-below={below(reading) || reading.too_cold ? "" : undefined}
          data-missing={reading.value === null ? "" : undefined}
          data-middle={reading.value === middle ? "" : undefined}
        >
          <span class="kmp-vote-name" title={reading.entity_id}
            >{reading.name ?? reading.entity_id}</span
          >
          <span class="kmp-vote-track" aria-hidden="true">
            {#if reading.value !== null}
              <span class="kmp-vote-dot" style:--at="{axis.at(reading.value)}%"
              ></span>
            {/if}
          </span>
          <span class="kmp-vote-value">
            {#if reading.value !== null}
              {formatTemperature(reading.value, locale)}
            {/if}
            {#if text}
              <small>{text}</small>
            {/if}
          </span>
        </li>
      {/each}
    </ul>

    <p class="kmp-vote-axis" style:--middle="{axis.at(middle)}%">
      <span class="kmp-value mark" data-series="indoor"
        >{formatTemperature(middle, locale)}</span
      >
    </p>
  </div>
</section>
