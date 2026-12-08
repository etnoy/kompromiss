// Generated from custom_components/kompromiss/frontend/src/lib/format.ts by pnpm run build. Do not edit.
// Number and time formatting that follows the Home Assistant user's locale.
const MINUS = "−";
export function formatNumber(value, locale, digits = 1) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "–";
  }
  const text = new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Math.abs(value));
  // Rounding can turn a tiny negative into "-0.0"; treat it as zero.
  const negative = value < 0 && Number(text.replaceAll(/\D/g, "")) !== 0;
  return negative ? `${MINUS}${text}` : text;
}
export function formatSigned(value, locale, digits = 1) {
  const text = formatNumber(value, locale, digits);
  if (value === null || value === undefined || text.startsWith(MINUS)) {
    return text;
  }
  return Number(text.replaceAll(/\D/g, "")) === 0 ? text : `+${text}`;
}
export function formatTemperature(value, locale) {
  return `${formatNumber(value, locale, 1)}\u{A0}°C`;
}
// Heat is in percent of what holds the target at today's outdoor temperature:
// the house model has no watts.
export function formatHeat(value, locale) {
  return value === null || value === undefined
    ? "–"
    : `${formatNumber(value, locale, 0)}\u{A0}%`;
}
export function formatClock(time, locale, hour12, seconds = false) {
  const options = {
    hour: "2-digit",
    minute: "2-digit",
  };
  if (seconds) {
    options.second = "2-digit";
  }
  if (hour12 !== undefined) {
    options.hour12 = hour12;
  }
  return new Intl.DateTimeFormat(locale, options).format(new Date(time));
}
// HA stores the user's clock preference as "12", "24", "language" or "system".
export function hour12Preference(timeFormat) {
  if (timeFormat === "12") {
    return true;
  }
  return timeFormat === "24" ? false : undefined;
}
// A countdown as m:ss, never below zero.
export function formatCountdown(milliseconds) {
  const total = Math.max(Math.ceil(milliseconds / 1000), 0);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
