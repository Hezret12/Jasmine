/**
 * Locale configuration for the public site. Every public URL is prefixed with
 * its locale (`/ru/catalog`, `/tk/catalog`, `/en/catalog`) so each language is a real,
 * indexable page with its own canonical and hreflang alternates.
 */
export const locales = ["ru", "tk", "en"] as const;
export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = "ru";

/** The order editors fill in content in the admin: Turkmen first, then Russian and English. */
export const contentLocales = ["tk", "ru", "en"] as const satisfies readonly Locale[];

/**
 * Pages outside the locale-prefixed site (the sign-in screens) learn their language
 * from `?lang=`, then this cookie, then the browser — resolved in `src/proxy.ts`
 * and handed to the page in the request header below.
 */
export const LOCALE_COOKIE = "jasmine-locale";
export const LOCALE_HEADER = "x-site-locale";

/** A value available in every supported language. */
export type Localized<T = string> = Record<Locale, T>;

export const localeConfig: Record<Locale, { label: string; name: string; openGraph: string; intl: string }> = {
  ru: { label: "RU", name: "Русский", openGraph: "ru_RU", intl: "ru-RU" },
  tk: { label: "TK", name: "Türkmençe", openGraph: "tk_TM", intl: "tk-TM" },
  en: { label: "EN", name: "English", openGraph: "en_US", intl: "en-US" },
};

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}

/** `localizePath("tk", "/catalog")` → `/tk/catalog`. Pass an empty path for the home page. */
export function localizePath(locale: Locale, path = "") {
  return `/${locale}${path}`;
}

/** Same page in another language: `/ru/news/x` → `/tk/news/x`. */
export function switchLocalePath(pathname: string, locale: Locale) {
  const [, current, ...rest] = pathname.split("/");
  const tail = isLocale(current ?? "") ? rest : [current, ...rest].filter(Boolean);
  return localizePath(locale, tail.length ? `/${tail.join("/")}` : "");
}
