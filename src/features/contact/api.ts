"use server";

/**
 * The contact form on the site. Stores the message in `contact_message`; returns
 * `false` instead of throwing (thrown messages are hidden in production).
 */
import { getDictionary } from "@/i18n";
import { isLocale, type Locale } from "@/i18n/config";
import { getCurrentUser } from "@/server/auth";
import { db } from "@/server/db";
import { contactMessage } from "@/server/db/schema";
import { allow, clientAddress } from "@/server/rate-limit";
import { createContactSchema, type ContactValues } from "@/features/contact/schemas";

export async function sendContactMessage(values: ContactValues, locale: Locale = "ru"): Promise<boolean> {
  const language = isLocale(locale) ? locale : "ru";
  if (!allow(`contact:${await clientAddress()}`, 5, 10 * 60 * 1000)) return false;
  const parsed = createContactSchema(getDictionary(language).contacts.form.errors).safeParse(values);
  if (!parsed.success) return false;
  try {
    const user = await getCurrentUser();
    await db.insert(contactMessage).values({
      userId: user?.id ?? null,
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      message: parsed.data.message,
      locale: language,
    });
    return true;
  } catch (error) {
    console.error("[contact]", error);
    return false;
  }
}
