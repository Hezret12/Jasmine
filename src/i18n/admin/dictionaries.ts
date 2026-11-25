/**
 * Every admin text, per language. Server-only on purpose: the browser receives just
 * the active language's dictionary (through `AdminI18nProvider`), never all three.
 */
import "server-only";

import type { AdminLocale } from "@/i18n/admin/core";
import { shellMessages } from "@/i18n/admin/shell.messages";
import { uiMessages } from "@/i18n/ui";
import { usersMessages } from "@/features/users/messages";
import { dashboardMessages } from "@/features/dashboard/messages";
import { settingsMessages } from "@/features/settings/messages";
import { catalogMessages } from "@/features/catalog/messages";
import { newsMessages } from "@/features/news/messages";
import { certificatesMessages } from "@/features/certificates/messages";
import { careersMessages } from "@/features/careers/messages";
import { contentMessages } from "@/features/content/messages";
import { categoriesMessages } from "@/features/categories/messages";
import { distributorsMessages } from "@/features/distributors/messages";
import { messagesMessages } from "@/features/messages/messages";

const pick = <T extends Record<AdminLocale, unknown>>(messages: T, locale: AdminLocale) => messages[locale] as T["en"];

export function buildAdminDictionary(locale: AdminLocale) {
  return {
    ui: pick(uiMessages, locale),
    shell: pick(shellMessages, locale),
    users: pick(usersMessages, locale),
    dashboard: pick(dashboardMessages, locale),
    settings: pick(settingsMessages, locale),
    catalog: pick(catalogMessages, locale),
    news: pick(newsMessages, locale),
    certificates: pick(certificatesMessages, locale),
    careers: pick(careersMessages, locale),
    content: pick(contentMessages, locale),
    categories: pick(categoriesMessages, locale),
    distributors: pick(distributorsMessages, locale),
    messages: pick(messagesMessages, locale),
  };
}

export type AdminDictionary = ReturnType<typeof buildAdminDictionary>;
