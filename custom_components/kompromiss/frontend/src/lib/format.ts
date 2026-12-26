const MINUS = "−";

export function formatNumber(
  value: number | null | undefined,
  locale: string,
  digits = 1,
) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "–";
  }

  const formatter = new Intl.NumberFormat(locale, {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });

  const text = formatter.format(Math.abs(value));

  return value < 0 && text !== formatter.format(0) ? `${MINUS}${text}` : text;
}

export function formatSigned(
  value: number | null | undefined,
  locale: string,
  digits = 1,
) {
  const text = formatNumber(value, locale, digits);

  const positive =
    Number.isFinite(value) &&
    Number(value) > 0 &&
    text !== formatNumber(0, locale, digits);

  return positive ? `+${text}` : text;
}

export function formatAmount(
  value: number | null,
  locale: string,
  unit: string | null,
) {
  const text = formatNumber(value, locale, 2);

  return unit ? `${text}\u{A0}${unit}` : text;
}

export function formatTemperature(
  value: number | null | undefined,
  locale: string,
) {
  return `${formatNumber(value, locale, 1)}\u{A0}°C`;
}

export function formatPower(value: number | null | undefined, locale: string) {
  if (value === null || value === undefined || !Number.isFinite(value)) {
    return "–";
  }

  return Math.abs(value) < 1000
    ? `${formatNumber(value, locale, 0)}\u{A0}W`
    : `${formatNumber(value / 1000, locale, 1)}\u{A0}kW`;
}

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

export function hour12Preference(timeFormat: string | undefined) {
  if (timeFormat === "12") {
    return true;
  }

  return timeFormat === "24" ? false : undefined;
}

export function formatCountdown(milliseconds: number) {
  const total = Math.max(Math.ceil(milliseconds / 1000), 0);
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}
