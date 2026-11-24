/**
 * Admin translations: shared types and helpers. Safe in both server and client code.
 *
 * Messages are plain strings (they travel from the server to the browser), with
 * `{name}` placeholders filled by `fmt`, and plural forms as `{ one, few, many, other }`
 * objects picked by `plural` with the language's own rules.
 */
import { locales, type Locale } from "@/i18n/config";

export const ADMIN_LOCALES = locales;
export type AdminLocale = Locale;

/** Remembers the admin language, separately from the public site's. */
export const ADMIN_LOCALE_COOKIE = "jasmine-admin-locale";

/** Same shape as `T`, every text a string (so `ru` and `tk` must have every key `en` has). */
export type Messages<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Messages<U>[]
    : T extends { one: string; other: string }
      ? PluralForms
      : { readonly [K in keyof T]: Messages<T[K]> };

/** Declares one module's texts in every admin language, checked against English. */
export function defineMessages<const T>(en: T, translations: { ru: Messages<T>; tk: Messages<T> }) {
  return { en: en as Messages<T>, ...translations } satisfies Record<AdminLocale, Messages<T>>;
}

/** `fmt("Hello {name}", { name: "Aý" })` → `Hello Aý`. Unknown placeholders stay as they are. */
export function fmt(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => (key in values ? String(values[key]) : match));
}

export interface PluralForms {
  one: string;
  few?: string;
  many?: string;
  other: string;
}

/** Picks the plural form for `count` (Russian has one/few/many) and fills `{count}`. */
export function plural(locale: AdminLocale, count: number, forms: PluralForms) {
  const rule = new Intl.PluralRules(locale).select(count) as keyof PluralForms;
  return fmt(forms[rule] ?? forms.other, { count });
}
