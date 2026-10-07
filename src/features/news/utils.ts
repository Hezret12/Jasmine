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

// Russian and Turkmen letters → ASCII, so slugs stay readable in URLs.
const TRANSLITERATION: Record<string, string> = {
  а: "a", б: "b", в: "v", г: "g", д: "d", е: "e", ё: "yo", ж: "zh", з: "z", и: "i", й: "y", к: "k", л: "l", м: "m",
  н: "n", о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "h", ц: "ts", ч: "ch", ш: "sh", щ: "sch",
  ъ: "", ы: "y", ь: "", э: "e", ю: "yu", я: "ya",
  ý: "y", ä: "a", ö: "o", ü: "u", ş: "s", ç: "c", ň: "n", ž: "z", í: "i",
};

/** `Новый вкус: Şetdaly` → `novyy-vkus-setdaly`. */
export function slugify(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]/g, (char) => TRANSLITERATION[char] ?? "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 80);
}

/** Today as `YYYY-MM-DD` in the visitor's time zone (default for the publish date field). */
export function todayIsoDate() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}
