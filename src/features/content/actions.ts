"use server";

/** The site content editor: reads every language's texts with the saved changes, and saves new ones. */
import { and, eq } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getDictionary } from "@/i18n";
import { locales } from "@/i18n/config";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { siteContent } from "@/server/db/schema";
import { applyOverrides, CONTENT_TAG, EDITABLE_BLOCKS, getContentOverrides } from "@/features/content/data";
import type { ContentChange, SiteContent } from "@/features/content/types";
import { getAtPath } from "@/features/content/utils";

const MAX_TEXT = 5000;

export async function getSiteContent(): Promise<ActionResult<SiteContent>> {
  return staffAction("content.get", async () => {
    const overrides = await getContentOverrides();
    return Object.fromEntries(locales.map((locale) => [locale, applyOverrides(getDictionary(locale), overrides[locale])])) as SiteContent;
  });
}

/**
 * Saves edited texts. A text set back to the dictionary's own wording is removed
 * from the table, so later changes in the code reach the site again.
 */
export async function saveSiteContent(changes: ContentChange[]): Promise<ActionResult<number>> {
  return staffAction("content.save", async (user) => {
    const { t } = await getAdminI18n();
    if (!Array.isArray(changes) || changes.length === 0 || changes.length > 500) throw new ActionError(t.shell.errors.invalid, "invalid");

    for (const change of changes) {
      const known = EDITABLE_BLOCKS.has(change.block) && typeof getAtPath(getDictionary("ru")[change.block], change.path) === "string";
      const valid = locales.every((locale) => typeof change.value?.[locale] === "string" && change.value[locale].trim() !== "" && change.value[locale].length <= MAX_TEXT);
      if (!known) throw new ActionError(t.shell.errors.invalid, "invalid");
      if (!valid) throw new ActionError(t.content.emptyField, "invalid");
    }

    await db.transaction(async (tx) => {
      for (const change of changes) {
        for (const locale of locales) {
          const value = change.value[locale];
          const where = and(eq(siteContent.block, change.block), eq(siteContent.path, change.path), eq(siteContent.locale, locale));
          if (value === getAtPath(getDictionary(locale)[change.block], change.path)) {
            await tx.delete(siteContent).where(where);
          } else {
            await tx
              .insert(siteContent)
              .values({ block: change.block, path: change.path, locale, value, updatedBy: user.id })
              .onConflictDoUpdate({ target: [siteContent.block, siteContent.path, siteContent.locale], set: { value, updatedBy: user.id } });
          }
        }
      }
    });

    await audit(user, "content.update", "site_content", null, { fields: changes.map((change) => `${change.block}.${change.path}`) });
    updateTag(CONTENT_TAG);
    return changes.length;
  });
}
