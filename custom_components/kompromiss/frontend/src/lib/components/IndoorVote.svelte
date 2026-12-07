<script lang="ts">
  import { formatTemperature } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { OUTLIER_DISTANCE, scale, type IndoorReading } from "../indoor.js";

  // Each indoor sensor on one shared axis, with a line through the middle
  // reading the plan follows. Sorted warmest first, so the middle reading is
  // also the middle row.

  let {
    readings,
    middle,
    t,
    locale,
  }: {
    readings: readonly IndoorReading[];
    middle: number;
    t: Translate;
    locale: string;
  } = $props();

  const rows = $derived(
    readings.toSorted(
      (a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity),
    ),
  );

  const axis = $derived(scale(readings, middle));
  const reporting = $derived(readings.filter((r) => r.value !== null).length);

  const bandFrom = $derived(axis.at(middle - OUTLIER_DISTANCE));
  const bandTo = $derived(axis.at(middle + OUTLIER_DISTANCE));

  function note(reading: IndoorReading) {
    if (reading.value === null) {
      return t("vote_missing");
    }

    return reading.outlier ? t(`vote_${reading.outlier}`) : null;
  }
</script>

<section class="kmp-vote" aria-labelledby="kmp-vote-title">
  <h3 id="kmp-vote-title">{t("vote_title")}</h3>
  <p class="kmp-vote-intro">
    {t("vote_middle", { value: formatTemperature(middle, locale) })}
    {t(reporting === 2 ? "vote_two" : "vote_many")}
  </p>

  <div class="kmp-vote-plot" style:--rows={rows.length + 1}>
    <span
      class="kmp-vote-guide"
      aria-hidden="true"
      style:--band-from="{bandFrom}%"
      style:--band-to="{bandTo}%"
      style:--middle="{axis.at(middle)}%"
    ></span>

    <ul>
      {#each rows as reading (reading.entity_id)}
        {@const text = note(reading)}
        <li
          data-outlier={reading.outlier}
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
