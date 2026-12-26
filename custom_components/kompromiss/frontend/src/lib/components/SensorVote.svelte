<script lang="ts">
  import { formatTemperature } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import {
    COLD_ROOM_RECOVERY,
    nearMinimum,
    outlier,
    scale,
  } from "../indoor.js";
  import type { IndoorReading } from "../indoor.js";

  let {
    place,
    readings,
    middle,
    minimum = null,
    maximum = null,
    forecast = null,
    t,
    locale,
  }: {
    place: "indoor" | "outdoor";
    readings: ReadonlyArray<IndoorReading>;
    middle: number;
    minimum?: number | null;
    maximum?: number | null;
    forecast?: number | null;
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
      ...(forecast === null ? [] : [forecast]),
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

    const side = place === "outdoor" ? outlier(reading.value, middle) : null;

    if (side !== null) {
      return t(`outdoor_vote_${side}`);
    }

    return below(reading) || reading.too_cold ? t("vote_below") : null;
  }
</script>

<section
  class="kmp-vote"
  data-place={place}
  aria-labelledby="kmp-{place}-vote-title"
>
  <h3 id="kmp-{place}-vote-title">
    {t(place === "outdoor" ? "outdoor_vote_title" : "vote_title")}
  </h3>
  {#if reporting === 2}
    <p class="kmp-vote-intro">
      {t(place === "outdoor" ? "outdoor_vote_two" : "vote_two")}
    </p>
  {/if}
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
      {#if forecast !== null}
        <span
          class="kmp-vote-miss"
          style:--from="{axis.at(Math.min(middle, forecast))}%"
          style:--to="{axis.at(Math.max(middle, forecast))}%"
        ></span>
        <span class="kmp-vote-forecast" style:--at="{axis.at(forecast)}%"
        ></span>
      {/if}
    </span>

    {#if maximum !== null || showMinimum || forecast !== null}
      <p class="kmp-vote-limits">
        {#if showMinimum && minimum !== null}
          <span data-limit="minimum" style:--at="{axis.at(minimum)}%"
            >{t("vote_minimum")} {formatTemperature(minimum, locale)}</span
          >
        {/if}
        {#if maximum !== null}
          <span
            data-limit="maximum"
            data-side={middle > maximum ? "left" : "right"}
            style:--at="{axis.at(maximum)}%"
            >{t("vote_maximum")} {formatTemperature(maximum, locale)}</span
          >
        {/if}
        {#if forecast !== null}
          <span
            data-limit="forecast"
            data-side={forecast < middle ? "left" : "right"}
            style:--at="{axis.at(forecast)}%"
            >{t("outdoor_vote_forecast")}
            {formatTemperature(forecast, locale)}</span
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
      <span class="kmp-value mark" data-series={place}
        >{formatTemperature(middle, locale)}</span
      >
    </p>
  </div>
</section>
