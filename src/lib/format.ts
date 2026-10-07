import { APP_CURRENCY, APP_LOCALE, APP_TIMEZONE } from "@/lib/constants";

// Formatting always uses a fixed locale and time zone so server and client
// render identical strings (no hydration mismatches).

export function formatCurrency(value: number, options: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat(APP_LOCALE, {
    style: "currency",
    currency: APP_CURRENCY,
    maximumFractionDigits: 2,
    ...options,
  }).format(value);
}

export function formatNumber(value: number, options: Intl.NumberFormatOptions = {}) {
  return new Intl.NumberFormat(APP_LOCALE, options).format(value);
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

export function formatDate(value: string | Date, format: keyof typeof DATE_FORMATS = "short") {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Intl.DateTimeFormat(APP_LOCALE, { ...DATE_FORMATS[format], timeZone: APP_TIMEZONE }).format(date);
}

/** `+993 (65) 00-00-00` → `tel:+99365000000`. */
export function toTelHref(phone: string) {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}
