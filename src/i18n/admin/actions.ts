"use server";

import { cookies } from "next/headers";

import { isLocale } from "@/i18n/config";
import { ADMIN_LOCALE_COOKIE } from "@/i18n/admin/core";

/** Saves the admin language for a year. Only a preference, so it needs no sign-in. */
export async function setAdminLocale(locale: string) {
  if (!isLocale(locale)) return;
  (await cookies()).set(ADMIN_LOCALE_COOKIE, locale, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", httpOnly: true });
}
