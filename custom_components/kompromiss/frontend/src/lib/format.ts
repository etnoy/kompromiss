// Number and time formatting that follows the Home Assistant user's locale.

const MINUS = "−";

export function formatNumber(
  value: number | null | undefined,
  locale: string,
  digits = 1,
) {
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

export function formatSigned(
  value: number | null | undefined,
  locale: string,
  digits = 1,
) {
  const text = formatNumber(value, locale, digits);

  if (value === null || value === undefined || text.startsWith(MINUS)) {
    return text;
  }

  return Number(text.replaceAll(/\D/g, "")) === 0 ? text : `+${text}`;
}

export function formatTemperature(
  value: number | null | undefined,
  locale: string,
) {
  return `${formatNumber(value, locale, 1)}\u{A0}°C`;
}

// Heat is in percent of what holds the target at today's outdoor temperature:
// the house model has no watts.
export function formatHeat(value: number | null | undefined, locale: string) {
  return value === null || value === undefined
    ? "–"
    : `${formatNumber(value, locale, 0)}\u{A0}%`;
}

export function formatClock(
  time: string | number | Date,
  locale: string,
  hour12?: boolean,
  seconds = false,
) {
  const options: Intl.DateTimeFormatOptions = {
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
export function hour12Preference(timeFormat: string | undefined) {
  if (timeFormat === "12") {
    return true;
  }

  return timeFormat === "24" ? false : undefined;
}

// A countdown as m:ss, never below zero.
export function formatCountdown(milliseconds: number) {
  const total = Math.max(Math.ceil(milliseconds / 1000), 0);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
