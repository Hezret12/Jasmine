/**
 * Turkmen is the only language editors must fill in; Russian and English are
 * optional. Wherever a translation is missing, the Turkmen text is shown instead.
 */
import type { Locale, Localized } from "@/i18n/config";

const isBlank = (value: unknown) => value == null || (typeof value === "string" && value.trim() === "") || (Array.isArray(value) && value.length === 0);

/** The text in `locale`, or the Turkmen one when that translation is empty. */
export function inLocale<T>(value: Localized<T>, locale: Locale): T {
  return isBlank(value[locale]) ? value.tk : value[locale];
}

const isLocalized = (value: object): value is Localized<unknown> => {
  const keys = Object.keys(value);
  return keys.length === 3 && "tk" in value && "ru" in value && "en" in value;
};

/**
 * A deep copy of `value` in which every empty Russian or English translation is
 * replaced by the Turkmen one. Used on everything the public site reads, so pages
 * never show an empty title or paragraph.
 */
export function withTurkmenFallback<T>(value: T): T {
  if (Array.isArray(value)) return value.map(withTurkmenFallback) as T;
  if (!value || typeof value !== "object" || Object.getPrototypeOf(value) !== Object.prototype) return value;
  if (isLocalized(value)) {
    return { tk: value.tk, ru: isBlank(value.ru) ? value.tk : value.ru, en: isBlank(value.en) ? value.tk : value.en } as T;
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withTurkmenFallback(item)])) as T;
}
