import type { Locale } from "@/i18n/config";

// Month names are kept here (instead of relying on Intl) so dates render
// identically on every runtime, including ones without Turkmen locale data.
const MONTHS: Record<Locale, string[]> = {
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  tk: ["ýanwar", "fewral", "mart", "aprel", "maý", "iýun", "iýul", "awgust", "sentýabr", "oktýabr", "noýabr", "dekabr"],
};

/** `2026-09-15` → `15 сентября 2026` / `15 sentýabr 2026`. */
export function formatNewsDate(isoDate: string, locale: Locale) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${day} ${MONTHS[locale][month - 1]} ${year}`;
}
