import { notFound } from "next/navigation";

import { isLocale, type Locale } from "@/i18n/config";
import ru, { type Dictionary } from "@/i18n/dictionaries/ru";
import tk from "@/i18n/dictionaries/tk";
import en from "@/i18n/dictionaries/en";

export type { Dictionary };

const dictionaries: Record<Locale, Dictionary> = { ru, tk, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Route params of every page under `app/[locale]`. */
export type LocaleParams = Promise<{ locale: string }>;

/** Validates the `[locale]` segment and returns it with its dictionary; unknown locales 404. */
export async function getLocaleContext(params: LocaleParams) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return { locale, t: getDictionary(locale) };
}
