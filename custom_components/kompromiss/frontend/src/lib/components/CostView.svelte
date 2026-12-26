<script lang="ts">
  import { Button } from "kumo-svelte/components/button";
  import { Loader } from "kumo-svelte/components/loader";
  import DayLadder from "./DayLadder.svelte";
  import DayTimeline from "./DayTimeline.svelte";
  import PriceHistogram from "./PriceHistogram.svelte";
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import type { PanelSession } from "../session.js";
  import { direction, priceBins } from "../spend.js";
  import {
    PERIOD_KINDS,
    isoWeek,
    partial,
    periodAt,
    periods,
    shiftDate,
    totals,
    utc,
  } from "../timing.js";
  import type { Period, PeriodKind } from "../timing.js";
  import type { Snapshot, Spend } from "../types.js";

  let {
    snapshot,
    session,
    t,
    locale,
    hour12,
    onsettings,
  }: {
    snapshot: Snapshot;
    session: PanelSession;
    t: Translate;
    locale: string;
    hour12: boolean | undefined;
    onsettings: () => void;
  } = $props();

  const REFRESH = 60_000;

  let spend = $state<Spend | null>(null);
  let failure = $state<string | null>(null);
  let kind = $state<PeriodKind>("day");
  let picked = $state<string | null>(null);

  let loadedEntry = "";
  let loadedAt = 0;

  $effect(() => {
    const entryId = snapshot.entry_id;
    void snapshot.solved_at;

    if (entryId !== loadedEntry) {
      spend = null;
      failure = null;
      picked = null;
      loadedAt = 0;
    }

    const timer = setTimeout(
      () => {
        loadedEntry = entryId;
        loadedAt = Date.now();
        void load(entryId);
      },
      Math.max(0, loadedAt + REFRESH - Date.now()),
    );

    return () => clearTimeout(timer);
  });

  async function load(entryId: string) {
    try {
      const reply = await session.spend(entryId);

      if (loadedEntry === entryId) {
        spend = reply;
        failure = null;
      }
    } catch (error) {
      if (loadedEntry === entryId) {
        failure = error instanceof Error ? error.message : String(error);
      }
    }
  }

  const metered = $derived((snapshot.power?.entity_ids.length ?? 0) > 0);

  const currency = $derived(snapshot.price.source?.currency ?? null);

  const list = $derived(spend ? periods(spend.days, kind) : []);

  const index = $derived.by(() => {
    if (list.length === 0) {
      return -1;
    }

    const anchor = picked;

    if (anchor === null) {
      return list.length - 1;
    }

    const found = periodAt(list, kind, anchor);

    if (found >= 0) {
      return found;
    }

    const before = list.findLastIndex((period) => period.first <= anchor);

    return Math.max(before, 0);
  });

  const period = $derived<Period | null>(list[index] ?? null);

  function step(by: number) {
    const next = list[index + by];

    if (next) {
      picked = next.first;
    }
  }

  function choose(next: PeriodKind) {
    picked = period?.first ?? picked;
    kind = next;
  }

  function openDay(date: string) {
    picked = date;
    kind = "day";
  }

  const today = $derived(spend?.today ?? "");

  const dayFormat = $derived(
    new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "UTC",
    }),
  );

  const yearDayFormat = $derived(
    new Intl.DateTimeFormat(locale, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  );

  const rangeFormat = $derived(
    new Intl.DateTimeFormat(locale, {
      day: "numeric",
      month: "short",
      timeZone: "UTC",
    }),
  );

  const monthFormat = $derived(
    new Intl.DateTimeFormat(locale, {
      month: "long",
      year: "numeric",
      timeZone: "UTC",
    }),
  );

  function capital(text: string) {
    return text.charAt(0).toLocaleUpperCase(locale) + text.slice(1);
  }

  const title = $derived.by(() => {
    if (!period) {
      return "";
    }

    if (period.kind === "day") {
      if (period.first === today) {
        return t("timing_today");
      }

      if (period.first === shiftDate(today, -1)) {
        return t("timing_yesterday");
      }

      const format =
        period.first.slice(0, 4) === today.slice(0, 4)
          ? dayFormat
          : yearDayFormat;

      return capital(format.format(utc(period.first)));
    }

    return period.kind === "week"
      ? t("timing_week", { week: isoWeek(period.first).week })
      : capital(monthFormat.format(utc(period.first)));
  });

  const subtitle = $derived.by(() => {
    if (!period) {
      return "";
    }

    if (period.kind === "week") {
      return rangeFormat.formatRange(utc(period.first), utc(period.last));
    }

    return period.kind === "day" && period.first >= shiftDate(today, -1)
      ? capital(dayFormat.format(utc(period.first)))
      : "";
  });

  function money(value: number) {
    const amount = formatNumber(value, locale, 2);

    return currency ? `${amount}\u{A0}${currency}` : amount;
  }

  function perKwh(value: number | null) {
    const amount = formatNumber(value, locale, 2);

    return currency ? `${amount}\u{A0}${currency}` : amount;
  }

  const sum = $derived(period?.totals ?? null);

  const verdict = $derived(sum ? direction(sum.saved, sum.flat) : "same");

  const amount = $derived.by(() => {
    if (!sum) {
      return "";
    }

    const share =
      sum.share === null
        ? null
        : `${formatNumber(Math.abs(sum.share) * 100, locale, 0)}\u{A0}%`;

    if (!currency) {
      return share ?? formatNumber(Math.abs(sum.saved), locale, 2);
    }

    const cash = money(Math.abs(sum.saved));

    return share === null ? cash : `${cash} (${share})`;
  });

  const headline = $derived.by(() => {
    if (!sum || !period) {
      return [];
    }

    if (sum.hours <= 0 && sum.stuck > 0) {
      return [t("timing_stuck_unknown")];
    }

    if (sum.energy <= 0) {
      return [t("timing_none")];
    }

    const scope = period.kind === "day" ? "_day" : "";

    return t(`timing_${verdict}${scope}`)
      .split(/(\{amount\})/)
      .filter((part) => part !== "");
  });

  function hours(value: number) {
    return formatNumber(value, locale, value < 10 ? 1 : 0);
  }

  const notes = $derived.by(() => {
    if (!period || !sum) {
      return [];
    }

    const found: Array<string> = [];

    if (sum.stuck > 0) {
      found.push(t("timing_stuck", { hours: hours(sum.stuck) }));
    }

    if (!partial(period, today)) {
      return found;
    }

    if (period.kind !== "day") {
      found.push(
        t("timing_days_partial", {
          days: period.days.length,
          total: period.calendar.length,
        }),
      );
    } else if (sum.hours > 0) {
      found.push(t("timing_day_partial", { hours: hours(sum.hours) }));
    }

    return found;
  });

  const day = $derived(
    period?.kind === "day" ? (period.days[0] ?? null) : null,
  );

  const detailed = $derived(
    period && period.kind !== "day"
      ? period.days.filter((item) => (item.quarters?.length ?? 0) > 0)
      : [],
  );

  const kept = $derived(
    period?.days.filter((item) => item.quarters !== null).length ?? 0,
  );

  const histogram = $derived(
    detailed.flatMap((item) =>
      (item.quarters ?? []).map(([, price, energy]) => ({ price, energy })),
    ),
  );

  const detail = $derived(detailed.length > 0 ? totals(detailed) : null);
</script>

<section class="kmp-cost" aria-labelledby="kmp-cost-title">
  {#if !metered}
    <div class="kmp-cost-empty">
      <p>{t("timing_no_power")}</p>
      <Button variant="secondary" onclick={onsettings}
        >{t("timing_open_settings")}</Button
      >
    </div>
  {:else if failure && !spend}
    <p class="kmp-check" role="status">
      {t("timing_failed", { error: failure })}
    </p>
  {:else if !spend}
    <div class="kmp-state">
      <Loader />
      <p>{t("loading")}</p>
    </div>
  {:else if !period || !sum}
    <div class="kmp-cost-empty">
      <p>{t("timing_no_data")}</p>
    </div>
  {:else}
    <div class="kmp-cost-bar">
      <div class="kmp-cost-step">
        <button
          type="button"
          class="kmp-cost-arrow"
          aria-label={t("timing_earlier")}
          disabled={index <= 0}
          onclick={() => step(-1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"
            ><path d="M14.5 6 8.5 12l6 6" /></svg
          >
        </button>
        <h2 id="kmp-cost-title" aria-live="polite">
          <span>{title}</span>
          {#if subtitle}
            <span class="kmp-cost-subtitle">{subtitle}</span>
          {/if}
        </h2>
        <button
          type="button"
          class="kmp-cost-arrow"
          aria-label={t("timing_later")}
          disabled={index >= list.length - 1}
          onclick={() => step(1)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true"
            ><path d="M9.5 6l6 6-6 6" /></svg
          >
        </button>
      </div>
      <div class="kmp-segmented" role="group" aria-label={t("timing_period")}>
        {#each PERIOD_KINDS as option (option)}
          <button
            type="button"
            aria-pressed={kind === option}
            onclick={() => choose(option)}>{t(`timing_kind_${option}`)}</button
          >
        {/each}
      </div>
    </div>

    <p class="kmp-cost-headline" data-direction={verdict}>
      {#each headline as part, at (at)}
        {#if part === "{amount}"}
          <span class="kmp-value mark">{amount}</span>
        {:else}
          {part}
        {/if}
      {/each}
    </p>
    {#each notes as note (note)}
      <p class="kmp-cost-note">{note}</p>
    {/each}

    {#if sum.hours > 0}
      <dl class="kmp-cost-facts">
        <div>
          <dt>{t("timing_used")}</dt>
          <dd>{formatNumber(sum.energy, locale, 1)}&nbsp;kWh</dd>
        </div>
        <div>
          <dt>{t("timing_cost")}</dt>
          <dd>{money(sum.cost)}</dd>
        </div>
        <div>
          <dt>{t("timing_paid")}</dt>
          <dd>{perKwh(sum.paid)}</dd>
        </div>
        <div>
          <dt>{t("timing_average")}</dt>
          <dd>{perKwh(sum.average)}</dd>
        </div>
      </dl>
    {/if}

    {#if day}
      {#if day.quarters && day.quarters.length > 0}
        <DayTimeline
          {day}
          average={day.mean}
          {currency}
          {t}
          {locale}
          {hour12}
        />
      {:else if !day.quarters}
        <p class="kmp-cost-note">{t("timing_quarters_gone")}</p>
      {/if}
    {:else}
      <DayLadder
        kind={period.kind}
        calendar={period.calendar}
        days={period.days}
        {currency}
        {t}
        {locale}
        onpick={openDay}
      />
      {#if period && detail && detail.paid !== null && detail.average !== null && priceBins(histogram) !== null}
        <section class="kmp-spend" aria-labelledby="kmp-spend-title">
          <h3 id="kmp-spend-title">{t("timing_histogram")}</h3>
          {#if kept < period.days.length}
            <p class="kmp-cost-note">
              {t("timing_histogram_partial", { days: kept })}
            </p>
          {/if}
          <PriceHistogram
            quarters={histogram}
            average={detail.average}
            paid={detail.paid}
            verdict={direction(detail.saved, detail.flat)}
            {currency}
            {t}
            {locale}
          />
        </section>
      {/if}
    {/if}
  {/if}
</section>
