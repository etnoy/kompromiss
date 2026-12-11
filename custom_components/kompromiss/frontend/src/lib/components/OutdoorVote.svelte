<script lang="ts">
  import { formatTemperature } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { outlier, scale } from "../indoor.js";
  import type { IndoorReading } from "../indoor.js";

  let {
    readings,
    middle,
    forecast = null,
    t,
    locale,
  }: {
    readings: ReadonlyArray<IndoorReading>;
    middle: number;
    forecast?: number | null;
    t: Translate;
    locale: string;
  } = $props();

  const rows = $derived(
    readings.toSorted(
      (a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity),
    ),
  );

  const axis = $derived(
    scale(readings, middle, forecast === null ? [] : [forecast]),
  );

  const reporting = $derived(readings.filter((r) => r.value !== null).length);

  const miss = $derived(
    forecast === null
      ? null
      : {
          from: axis.at(Math.min(middle, forecast)),
          to: axis.at(Math.max(middle, forecast)),
        },
  );

  function note(reading: IndoorReading) {
    if (reading.value === null) {
      return t("vote_missing");
    }

    const side = outlier(reading.value, middle);

    return side === null ? null : t(`outdoor_vote_${side}`);
  }
</script>

<section
  class="kmp-vote"
  data-place="outdoor"
  aria-labelledby="kmp-outdoor-vote-title"
>
  <h3 id="kmp-outdoor-vote-title">{t("outdoor_vote_title")}</h3>
  {#if reporting === 2}
    <p class="kmp-vote-intro">{t("outdoor_vote_two")}</p>
  {/if}

  <div class="kmp-vote-plot" style:--rows={rows.length + 1}>
    <span
      class="kmp-vote-guide"
      aria-hidden="true"
      style:--middle="{axis.at(middle)}%"
    >
      {#if miss && forecast !== null}
        <span
          class="kmp-vote-miss"
          style:--from="{miss.from}%"
          style:--to="{miss.to}%"
        ></span>
        <span class="kmp-vote-forecast" style:--at="{axis.at(forecast)}%"
        ></span>
      {/if}
    </span>

    {#if forecast !== null}
      <p class="kmp-vote-limits">
        <span
          data-limit="forecast"
          data-side={forecast < middle ? "left" : "right"}
          style:--at="{axis.at(forecast)}%"
          >{t("outdoor_vote_forecast")}
          {formatTemperature(forecast, locale)}</span
        >
      </p>
    {/if}

    <ul>
      {#each rows as reading (reading.entity_id)}
        {@const text = note(reading)}
        <li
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
      <span class="kmp-value" data-series="outdoor"
        >{formatTemperature(middle, locale)}</span
      >
    </p>
  </div>
</section>
