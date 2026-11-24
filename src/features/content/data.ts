/**
 * Site texts edited in the admin. Only the changed texts are stored (`site_content`);
 * everything else comes from the dictionaries in the code. The site applies the
 * overrides on top of its dictionary on every render (cached until the next save).
 */
import "server-only";

import { unstable_cache } from "next/cache";

import { getDictionary, type Dictionary } from "@/i18n";
import { locales, type Locale } from "@/i18n/config";
import { db } from "@/server/db";
import { siteContent } from "@/server/db/schema";
import { CONTENT_SECTIONS } from "@/features/content/sections";
import { getAtPath, setAtPath } from "@/features/content/utils";
import { getSiteContacts } from "@/features/settings/data";

/** Cache tag of the edited site texts. */
export const CONTENT_TAG = "site-content";

type Override = { block: string; path: string; value: string };

/** Blocks an editor may change: the ones listed in the content sections. */
export const EDITABLE_BLOCKS = new Set<string>(CONTENT_SECTIONS.flatMap((section) => section.blocks.map((block) => block.key)));

export const getContentOverrides = unstable_cache(
  async (): Promise<Record<Locale, Override[]>> => {
    const rows = await db.select({ block: siteContent.block, path: siteContent.path, locale: siteContent.locale, value: siteContent.value }).from(siteContent);
    const result = Object.fromEntries(locales.map((locale) => [locale, [] as Override[]])) as Record<Locale, Override[]>;
    for (const row of rows) result[row.locale].push({ block: row.block, path: row.path, value: row.value });
    return result;
  },
  ["site-content:overrides"],
  { tags: [CONTENT_TAG] },
);

/**
 * The dictionary with the editors' changes applied. Overrides for texts that no
 * longer exist in the code (renamed keys) are ignored.
 */
export function applyOverrides(dictionary: Dictionary, overrides: Override[]): Dictionary {
  if (overrides.length === 0) return dictionary;
  const copy = structuredClone(dictionary);
  for (const { block, path, value } of overrides) {
    if (!EDITABLE_BLOCKS.has(block)) continue;
    const target = copy[block as keyof Dictionary];
    if (typeof getAtPath(target, path) === "string" && getAtPath(dictionary[block as keyof Dictionary], path) !== "") setAtPath(target, path, value);
  }
  return copy;
}

export async function getSiteDictionary(locale: Locale): Promise<Dictionary> {
  const [overrides, contacts] = await Promise.all([getContentOverrides(), getSiteContacts()]);
  const dictionary = applyOverrides(getDictionary(locale), overrides[locale]);
  // The company address is edited in Settings, with the phones and email.
  return { ...dictionary, contacts: { ...dictionary.contacts, address: contacts.address[locale] || dictionary.contacts.address } };
}
