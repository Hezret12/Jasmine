"use server";

/** Saving the company contacts shown on the site. Administrators only. */
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, adminAction, audit } from "@/server/action";
import { db } from "@/server/db";
import { siteSettings } from "@/server/db/schema";
import { SETTINGS_TAG, type SiteContacts } from "@/features/settings/data";
import { createContactsSchema, type ContactsFormValues } from "@/features/settings/schemas-contacts";

export async function saveSiteContacts(input: ContactsFormValues): Promise<ActionResult<SiteContacts>> {
  return adminAction("settings.contacts", async (user) => {
    const { t } = await getAdminI18n();
    const parsed = createContactsSchema(t.settings.contactsValidation).safeParse(input);
    if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? t.shell.errors.invalid, "invalid");
    const values = parsed.data;
    const contacts: SiteContacts = {
      email: values.email,
      phone: values.phone,
      factoryPhone: values.factoryPhone,
      address: { tk: values.addressTk, ru: values.addressRu, en: values.addressEn },
    };

    await db
      .insert(siteSettings)
      .values({ id: 1, ...contacts, updatedBy: user.id })
      .onConflictDoUpdate({ target: siteSettings.id, set: { ...contacts, updatedBy: user.id } });

    await audit(user, "settings.contacts", "site_settings", "1");
    updateTag(SETTINGS_TAG);
    return contacts;
  });
}
