/**
 * Dictionaries for the public site's server components: the texts from the code
 * with the changes editors saved in the admin applied on top.
 */
import "server-only";

import { notFound } from "next/navigation";

import type { LocaleParams } from "@/i18n";
import { isLocale } from "@/i18n/config";
import { getSiteDictionary } from "@/features/content/data";

/** Validates the `[locale]` segment and returns it with its dictionary; unknown locales 404. */
export async function getLocaleContext(params: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, t: await getSiteDictionary(locale) };
}
