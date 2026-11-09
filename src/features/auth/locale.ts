import { headers } from "next/headers";

import { defaultLocale, isLocale, LOCALE_HEADER, type Locale } from "@/i18n/config";
import { getDictionary } from "@/i18n";

/** Language of the sign-in screens, as resolved by `src/proxy.ts` (falls back to the default locale). */
export async function getAuthLocale(): Promise<Locale> {
  const value = (await headers()).get(LOCALE_HEADER);
  return value && isLocale(value) ? value : defaultLocale;
}

/** Locale + dictionary for a sign-in screen. */
export async function getAuthContext() {
  const locale = await getAuthLocale();
  return { locale, t: getDictionary(locale) };
}
