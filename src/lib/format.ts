import { APP_LOCALE, APP_TIMEZONE } from "@/lib/constants";

// Formatting uses a fixed time zone and an explicit locale (the admin passes its
// language), so server and client render identical strings (no hydration mismatches).

/**
 * Browsers ship without Turkmen locale data (Node has it), so Turkmen is formatted by
 * hand or with Russian number rules (the same: spaces between thousands, decimal comma).
 * Otherwise the server and the browser would render different strings.
 */
const isTurkmen = (locale: string) => locale === "tk" || locale.startsWith("tk-");

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}, locale = APP_LOCALE) {
  return new Intl.NumberFormat(isTurkmen(locale) ? "ru-RU" : locale, options).format(value);
}

export function formatCompactNumber(value: number) {
  return new Intl.NumberFormat(APP_LOCALE, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

export function formatPercent(value: number, digits = 1) {
  return `${value > 0 ? "+" : ""}${value.toFixed(digits)}%`;
}

const DATE_FORMATS = {
  short: { month: "short", day: "numeric", year: "numeric" },
  long: { month: "long", day: "numeric", year: "numeric" },
  dateTime: { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" },
  monthYear: { month: "short", year: "numeric" },
} satisfies Record<string, Intl.DateTimeFormatOptions>;

const TK_MONTHS = ["ýanwar", "fewral", "mart", "aprel", "maý", "iýun", "iýul", "awgust", "sentýabr", "oktýabr", "noýabr", "dekabr"];
const TK_MONTHS_SHORT = ["ýan", "few", "mar", "apr", "maý", "iýn", "iýl", "awg", "sen", "okt", "noý", "dek"];

/** `9 noý 2026`, `9 noýabr 2026`, `9 noý, 14:05`, `noý 2026` — in the app time zone. */
function formatTurkmenDate(date: Date, format: keyof typeof DATE_FORMATS) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", {
      timeZone: APP_TIMEZONE,
      year: "numeric",
      month: "numeric",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(date)
      .map((part) => [part.type, part.value]),
  );
  const month = Number(parts.month) - 1;
  const day = Number(parts.day);
  switch (format) {
    case "long":
      return `${day} ${TK_MONTHS[month]} ${parts.year}`;
    case "dateTime":
      return `${day} ${TK_MONTHS_SHORT[month]}, ${parts.hour}:${parts.minute}`;
    case "monthYear":
      return `${TK_MONTHS_SHORT[month]} ${parts.year}`;
    default:
      return `${day} ${TK_MONTHS_SHORT[month]} ${parts.year}`;
  }
}

export function formatDate(value: string | Date, format: keyof typeof DATE_FORMATS = "short", locale = APP_LOCALE) {
  const date = typeof value === "string" ? new Date(value) : value;
  if (isTurkmen(locale)) return formatTurkmenDate(date, format);
  return new Intl.DateTimeFormat(locale, { ...DATE_FORMATS[format], timeZone: APP_TIMEZONE }).format(date);
}

/** `+993 (65) 00-00-00` → `tel:+99365000000`. */
export function toTelHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
