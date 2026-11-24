import "server-only";

import type { Metadata } from "next";
import { cache } from "react";
import { cookies, headers } from "next/headers";

import { defaultLocale, isLocale, localeConfig } from "@/i18n/config";
import { ADMIN_LOCALE_COOKIE, type AdminLocale } from "@/i18n/admin/core";
import { buildAdminDictionary, type AdminDictionary } from "@/i18n/admin/dictionaries";

/** Picks the first supported language from `Accept-Language` (`tk-TM,tk;q=0.9` → `tk`). */
function fromAcceptLanguage(header: string | null): AdminLocale | null {
  for (const part of (header ?? "").split(",")) {
    const language = part.trim().split(";")[0].toLowerCase().split("-")[0];
    if (isLocale(language)) return language;
  }
  return null;
}

/** The admin language (saved choice → browser → Russian) and its dictionary. Once per request. */
export const getAdminI18n = cache(async () => {
  const saved = (await cookies()).get(ADMIN_LOCALE_COOKIE)?.value;
  const locale: AdminLocale =
    saved && isLocale(saved) ? saved : (fromAcceptLanguage((await headers()).get("accept-language")) ?? defaultLocale);
  return { locale, intl: localeConfig[locale].intl, t: buildAdminDictionary(locale) };
});

/** `export const generateMetadata = adminPageMetadata((t) => t.users.titles.list);` — the tab title in the admin language. */
export function adminPageMetadata(title: (t: AdminDictionary) => string) {
  return async (): Promise<Metadata> => ({ title: title((await getAdminI18n()).t) });
}
