import type { Locale } from "@/i18n/config";

// Month names are kept here (instead of relying on Intl) so dates render
// identically on every runtime, including ones without Turkmen locale data.
const MONTHS: Record<Locale, string[]> = {
  ru: ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"],
  tk: ["ýanwar", "fewral", "mart", "aprel", "maý", "iýun", "iýul", "awgust", "sentýabr", "oktýabr", "noýabr", "dekabr"],
  en: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
};

/** `2026-09-15` → `15 сентября 2026` / `15 sentýabr 2026` / `15 September 2026`. */
export function formatNewsDate(isoDate: string, locale: Locale) {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${day} ${MONTHS[locale][month - 1]} ${year}`;
}

/** Splits editor text into paragraphs (separated by one or more blank lines). */
export function toParagraphs(text: string) {
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.replace(/\s*\n\s*/g, " ").trim())
    .filter(Boolean);
}

/** Inverse of `toParagraphs`, for loading an article into the editor. */
export function fromParagraphs(paragraphs: string[]) {
  return paragraphs.join("\n\n");
}

/** Today as `YYYY-MM-DD` in the visitor's time zone (default for the publish date field). */
export function todayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** Estimated reading time in whole minutes (~180 words per minute, never below 1). */
export function readingMinutes(paragraphs: string[]) {
  const words = paragraphs.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 180));
}
