<script lang="ts">
  import { linear, niceDomain } from "../chart.js";
  import { formatNumber } from "../format.js";
  import type { Translate } from "../i18n/translations.js";
  import { coldestForSupply } from "../settings.js";

  // Water temperature the heat pump aims for at each outdoor temperature,
  // redrawn as the slope and intercept fields change. With a supply water
  // sensor, a dot shows the measured supply at the temperature Kompromiss
  // sent: on the curve when the heat pump follows it. Where the curve passes
  // the warmest supply water, a dashed line marks it and the shaded range of
  // temperatures Kompromiss can send starts there.
  let {
    slope,
    intercept,
    maximumSupply,
    lowest,
    highest,
    sent = null,
    measured = null,
    t,
    locale,
  }: {
    slope: number;
    intercept: number;
    maximumSupply: number;
    lowest: number;
    highest: number;
    sent?: number | null;
    measured?: number | null;
    t: Translate;
    locale: string;
  } = $props();

  const WIDTH = 440;
  const HEIGHT = 160;
  const LEFT = 36;
  const BOTTOM = 22;

  const valid = $derived(
    [slope, intercept, lowest, highest].every((value) =>
      Number.isFinite(value),
    ) && lowest < highest,
  );

  const outdoor = $derived(niceDomain([lowest, highest], 10, 5));

  // Where the supply water limit moves the cold end of what is sent, or null
  // when it does not.
  const supplyLimit = $derived.by(() => {
    const coldest = coldestForSupply(slope, intercept, maximumSupply);

    return coldest !== null && coldest > lowest && coldest < highest
      ? coldest
      : null;
  });

  const usableLowest = $derived(supplyLimit ?? lowest);

  const reading = $derived(
    sent !== null &&
      measured !== null &&
      Number.isFinite(sent) &&
      Number.isFinite(measured)
      ? { sent, measured }
      : null,
  );

  const water = $derived(
    niceDomain(
      [
        slope * outdoor.domain[0] + intercept,
        slope * outdoor.domain[1] + intercept,
        ...(reading ? [reading.measured] : []),
      ],
      10,
      3,
    ),
  );

  const x = $derived(linear(outdoor.domain, [LEFT, WIDTH - 8]));
  const y = $derived(linear(water.domain, [HEIGHT - BOTTOM, 6]));
</script>

<figure class="kmp-curve">
  <h3>{t("heat_curve")}</h3>
  {#if valid}
    <svg
      viewBox="0 0 {WIDTH} {HEIGHT}"
      width="100%"
      role="img"
      aria-label="{t('heat_curve')}: {formatNumber(
        slope * lowest + intercept,
        locale,
      )} °C ({formatNumber(lowest, locale, 0)} °C), {formatNumber(
        slope * highest + intercept,
        locale,
      )} °C ({formatNumber(highest, locale, 0)} °C)"
    >
      {#each water.ticks as tick (tick)}
        <line
          x1={LEFT}
          x2={WIDTH - 8}
          y1={y(tick)}
          y2={y(tick)}
          stroke="var(--kmp-grid)"
        />
        <text x={LEFT - 6} y={y(tick)} dy="0.32em" text-anchor="end"
          >{formatNumber(tick, locale, 0)}</text
        >
      {/each}
      {#each outdoor.ticks as tick (tick)}
        <text x={x(tick)} y={HEIGHT - 6} text-anchor="middle"
          >{formatNumber(tick, locale, 0)}</text
        >
      {/each}
      <rect
        x={x(usableLowest)}
        width={x(highest) - x(usableLowest)}
        y="6"
        height={HEIGHT - BOTTOM - 6}
        fill="var(--kmp-sent)"
        opacity="0.08"
      />
      <line
        x1={x(outdoor.domain[0])}
        x2={x(outdoor.domain[1])}
        y1={y(slope * outdoor.domain[0] + intercept)}
        y2={y(slope * outdoor.domain[1] + intercept)}
        stroke="var(--kmp-heat)"
        stroke-width="2"
        stroke-linecap="round"
      />
      {#if supplyLimit !== null}
        <line
          x1={LEFT}
          x2={WIDTH - 8}
          y1={y(maximumSupply)}
          y2={y(maximumSupply)}
          stroke="var(--kmp-heat)"
          stroke-dasharray="4 3"
          opacity="0.7"
        />
      {/if}
      {#if reading}
        <circle
          cx={x(
            Math.min(
              outdoor.domain[1],
              Math.max(outdoor.domain[0], reading.sent),
            ),
          )}
          cy={y(reading.measured)}
          r="4"
          fill="var(--kmp-sent)"
        >
          <title
            >{t("heat_curve_measured", {
              supply: formatNumber(reading.measured, locale),
              sent: formatNumber(reading.sent, locale),
            })}</title
          >
        </circle>
      {/if}
    </svg>
    <small class="hint"
      >{t("heat_curve_axes")}
      {t("heat_curve_range")}
      {#if supplyLimit !== null}
        {t("heat_curve_supply_limit", {
          coldest: formatNumber(supplyLimit, locale, 1),
        })}
      {/if}
      {#if reading}
        {t("heat_curve_measured", {
          supply: formatNumber(reading.measured, locale),
          sent: formatNumber(reading.sent, locale),
        })}
      {/if}</small
    >
  {/if}
</figure>
