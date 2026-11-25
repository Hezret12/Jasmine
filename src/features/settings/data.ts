/**
 * Company contact details (email, phones, address) from the `site_settings` row,
 * edited in the admin's Settings. The site reads them through `getSiteContacts`,
 * cached until an administrator saves new ones.
 */
import "server-only";

import { eq } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { withTurkmenFallback } from "@/lib/localized";

import { siteConfig } from "@/config/site";
import { getDictionary } from "@/i18n";
import { locales, type Localized } from "@/i18n/config";
import { db } from "@/server/db";
import { siteSettings } from "@/server/db/schema";

export const SETTINGS_TAG = "site-settings";

export interface SiteContacts {
  email: string;
  phone: string;
  factoryPhone: string;
  /** Company address, one per language. */
  address: Localized;
}

/** Until an administrator saves contacts, the defaults from the code. */
function defaults(): SiteContacts {
  return {
    ...siteConfig.contact,
    address: Object.fromEntries(locales.map((locale) => [locale, getDictionary(locale).contacts.address])) as Localized,
  };
}

/** Straight from the database, for the admin form. */
export async function loadSiteContacts(): Promise<SiteContacts> {
  const [row] = await db.select().from(siteSettings).where(eq(siteSettings.id, 1));
  if (!row) return defaults();
  return { email: row.email, phone: row.phone, factoryPhone: row.factoryPhone, address: row.address };
}

/** For the public site: cached until the contacts change in the admin. */
export const getSiteContacts = unstable_cache(async () => withTurkmenFallback(await loadSiteContacts()), ["site-settings:contacts:v2"], { tags: [SETTINGS_TAG] });
