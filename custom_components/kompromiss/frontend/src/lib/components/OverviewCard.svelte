<script lang="ts">
  import { fromStore, type Readable } from "svelte/store";
  import OutdoorGap from "./OutdoorGap.svelte";
  import PlanStrip from "./PlanStrip.svelte";
  import {
    direction,
    enabledSwitch,
    followOverview,
    peak,
    recent,
    series,
    upcoming,
    type CardHass,
    type Overview,
    type PlanPoint,
  } from "../card.js";
  import { priceSegments } from "../chart.js";
  import {
    formatClock,
    formatNumber,
    formatPower,
    formatTemperature,
    hour12Preference,
  } from "../format.js";
  import { translator } from "../i18n/translations.js";
  import { forecastTrend } from "../weather.js";

  let {
    hass,
    title,
    hours,
    historyHours = 0,
  }: {
    hass: Readable<CardHass | null>;
    title: string;
    hours: number;
    historyHours?: number;
  } = $props();

  const hassValue = $derived(fromStore(hass));
  const current = $derived(hassValue.current);

  const language = $derived(
    current?.locale?.language ?? current?.language ?? "en",
  );

  const locale = $derived(language);
  const t = $derived(translator(language));
  const hour12 = $derived(hour12Preference(current?.locale?.time_format));
  const dark = $derived(current?.themes?.darkMode === true);
  const switchId = $derived(enabledSwitch(current?.entities));
  const connection = $derived(current?.connection);

  // Undefined until the first reply; null when there is none to show.
  let overview = $state<Overview | null | undefined>();

  $effect(() => {
    if (!connection) {
      return;
    }

    return followOverview(
      connection,
      language,
      (value) => {
        overview = value;
      },
      historyHours,
    );
  });

  const sent = $derived(overview?.now.simulated_outdoor ?? null);
  const outdoor = $derived(overview?.now.outdoor ?? null);

  const offset = $derived(
    sent === null || outdoor === null ? null : sent - outdoor,
  );

  const mode = $derived(direction(offset));

  // The plan reaches, or would reach, the heat pump.
  const planning = $derived(
    overview?.status === "active" || overview?.status === "planning_only",
  );

  const heading = $derived.by(() => {
    if (overview === undefined) {
      return t("loading");
    }

    switch (overview?.status) {
      case undefined: {
        return t("card_missing");
      }

      case "paused": {
        return t("card_paused");
      }

      case "waiting": {
        return t("card_waiting");
      }

      case "setup": {
        return t("card_setup");
      }

      case "error": {
        return t("card_error");
      }

      case "active":
      case "planning_only": {
        if (mode === "same") {
          return t("card_same");
        }

        return t(mode === "less" ? "card_less" : "card_more", {
          offset: `${formatNumber(Math.abs(offset ?? 0), locale)}\u{A0}°C`,
        });
      }
    }
  });

  // A sentence under the heading where the gap does not tell the story.
  const detail = $derived.by(() => {
    if (overview === undefined) {
      return null;
    }

    if (!overview) {
      return t("card_missing_detail");
    }

    if (overview.status === "paused") {
      return t("card_paused_detail");
    }

    if (!planning) {
      return overview.summary;
    }

    return mode === "same"
      ? t("card_same_detail", {
          actual: formatTemperature(outdoor, locale),
        })
      : null;
  });

  // Ticks once a minute so the plan window moves along.
  let now = $state(Date.now());

  $effect(() => {
    const timer = setInterval(() => {
      now = Date.now();
    }, 60_000);

    return () => clearInterval(timer);
  });

  const plan = $derived(overview?.plan ?? []);

  const indoorPlan = $derived(
    upcoming(
      series(plan, (step) => step.indoor),
      now,
      hours,
    ),
  );

  const powerPlan = $derived(
    upcoming(
      series(plan, (step) => step.power),
      now,
      hours,
    ),
  );

  const strongest = $derived(peak(powerPlan));
  const history = $derived(overview?.history ?? []);

  const pastIndoor = $derived(
    recent(
      series(history, (step) => step.indoor),
      now,
      historyHours,
    ),
  );

  const pastForecast = $derived(
    recent(
      series(history, (step) => step.predicted),
      now,
      historyHours,
    ),
  );

  // Prices over the same hours as the plan.
  const prices = $derived.by(() => {
    const points: PlanPoint[] = [];

    for (const segment of priceSegments(
      overview?.prices ?? [],
      now,
      now + hours * 3_600_000,
    )) {
      if (segment.value !== null) {
        points.push({ ...segment, value: segment.value });
      }
    }

    return points;
  });

  const cheapest = $derived(peak(prices, true));

  // The furthest the measured temperature strayed from the forecast made
  // three hours before, over the hours shown before now.
  const forecastMiss = $derived.by(() => {
    const forecastAt = new Map(
      pastForecast.map((point) => [point.start, point.value]),
    );

    const misses: number[] = [];

    for (const point of pastIndoor) {
      const forecast = forecastAt.get(point.start);

      if (forecast !== undefined) {
        misses.push(Math.abs(point.value - forecast));
      }
    }

    return misses.length >= 2 ? Math.max(...misses) : null;
  });

  // Where the weather is heading over the hours shown.
  const trend = $derived(
    forecastTrend(
      plan.filter((step) => {
        const start = Date.parse(step.start);

        return Date.parse(step.end) > now && start < now + hours * 3_600_000;
      }),
    ),
  );

  const heatNote = $derived.by(() => {
    if (!strongest || strongest.value <= 0) {
      return null;
    }

    return {
      time: formatClock(strongest.start, locale, hour12),
      power: formatPower(strongest.value, locale),
    };
  });

  // Splits a translated sentence around its placeholders so values can carry
  // the colour of the chart series they belong to, as in the panel.
  function parts(template: string) {
    return template.split(/(\{\w+\})/).filter((part) => part !== "");
  }

  // Waits for Home Assistant to report the switch's new position.
  let pending = $state<boolean | null>(null);

  $effect(() => {
    if (pending !== null && overview?.enabled === pending) {
      pending = null;
    }
  });

  const enabled = $derived(pending ?? overview?.enabled ?? null);

  async function toggle() {
    if (!current || enabled === null) {
      return;
    }

    const next = !enabled;
    pending = next;

    try {
      await current.callService("switch", next ? "turn_on" : "turn_off", {
        entity_id: switchId,
      });
    } catch {
      pending = null;
    }
  }

  // The panel has no sidebar entry. Navigate the way Home Assistant's own
  // links do, without reloading the page.
  function openPanel(event: MouseEvent) {
    if (
      event.ctrlKey ||
      event.metaKey ||
      event.shiftKey ||
      event.button !== 0
    ) {
      return;
    }

    event.preventDefault();
    globalThis.history.pushState(null, "", "/kompromiss");
    globalThis.dispatchEvent(
      new CustomEvent("location-changed", { detail: { replace: false } }),
    );
  }
</script>

{#snippet sentence(
  template: string,
  values: Record<string, { text: string; series: string }>,
)}
  {#each parts(template) as part, index (index)}
    {#if values[part]}
      <span class="kc-value" data-series={values[part].series}
        >{values[part].text}</span
      >
    {:else}
      {part}
    {/if}
  {/each}
{/snippet}

<ha-card>
  <div class="kc-root" data-mode={dark ? "dark" : "light"}>
    <header class="kc-header">
      <h2>{title}</h2>
      {#if enabled !== null}
        <button
          type="button"
          class="kc-switch"
          role="switch"
          aria-checked={enabled}
          aria-label={t("card_control")}
          title={t("card_control")}
          disabled={pending !== null}
          onclick={toggle}><span></span></button
        >
      {/if}
    </header>

    <p
      class="kc-heading"
      data-mode={planning ? mode : "idle"}
      aria-live="polite"
    >
      {heading}
    </p>
    {#if detail}
      <p class="kc-detail">{detail}</p>
    {/if}

    {#if planning && mode !== "same" && outdoor !== null && sent !== null}
      <OutdoorGap {outdoor} {sent} {mode} {t} {locale} />
    {/if}
    {#if overview?.status === "planning_only"}
      <p class="kc-detail">{t("card_planning_only")}</p>
    {/if}

    {#if overview && overview.now.indoor !== null}
      <p class="kc-line">
        {@render sentence(t("hero_indoor"), {
          "{indoor}": {
            text: formatTemperature(overview.now.indoor, locale),
            series: "indoor",
          },
          "{target}": {
            text: formatTemperature(overview.comfort.target, locale),
            series: "",
          },
        })}
      </p>
    {/if}

    {#if overview && indoorPlan.length > 1}
      <PlanStrip
        indoor={indoorPlan}
        power={powerPlan}
        {prices}
        past={pastIndoor}
        forecast={pastForecast}
        pastHours={historyHours}
        {now}
        {hours}
        minimum={overview.comfort.minimum}
        maximum={overview.comfort.maximum}
        target={overview.comfort.target}
        {t}
        {locale}
        {hour12}
      />
      <p class="kc-line">
        {#if forecastMiss !== null}
          <span class="kc-sentence">
            {@render sentence(
              t("card_history_close", { hours: historyHours }),
              {
                "{error}": {
                  text: formatTemperature(forecastMiss, locale),
                  series: "miss",
                },
              },
            )}
          </span>
        {/if}
        <span class="kc-sentence">
          {#if heatNote}
            {@render sentence(t("card_heat_peak"), {
              "{time}": { text: heatNote.time, series: "" },
              "{power}": { text: heatNote.power, series: "heat" },
            })}
          {:else}
            {t("card_heat_none")}
          {/if}
        </span>
        {#if trend && trend.kind !== "steady"}
          <span class="kc-sentence">
            {@render sentence(t(`card_forecast_${trend.kind}`), {
              "{forecast}": {
                text: formatTemperature(trend.value, locale),
                series: "outdoor",
              },
              "{time}": {
                text: formatClock(trend.start, locale, hour12),
                series: "",
              },
            })}
          </span>
        {/if}
        {#if cheapest}
          <span class="kc-sentence">
            {@render sentence(t("card_price_low"), {
              "{time}": {
                text: formatClock(cheapest.start, locale, hour12),
                series: "price",
              },
            })}
          </span>
        {/if}
      </p>
    {/if}

    {#if current?.user?.is_admin}
      <footer class="kc-footer">
        <a href="/kompromiss" onclick={openPanel}>{t("card_open")}</a>
      </footer>
    {/if}
  </div>
</ha-card>
