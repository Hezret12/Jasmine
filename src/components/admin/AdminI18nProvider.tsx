"use client";

import { createContext, Fragment, useContext, useMemo } from "react";

import { formatDate, formatNumber } from "@/lib/format";
import { fmt, plural, type AdminLocale, type PluralForms } from "@/i18n/admin/core";
import type { AdminDictionary } from "@/i18n/admin/dictionaries";
import { UiStringsProvider } from "@/components/shared/UiStringsProvider";

interface AdminI18nValue {
  locale: AdminLocale;
  /** BCP 47 tag for `Intl` (`ru-RU`, `tk-TM`, `en-US`). */
  intl: string;
  t: AdminDictionary;
}

const AdminI18nContext = createContext<AdminI18nValue | null>(null);

/** The admin's language and texts, chosen on the server (cookie) and handed to client components. */
export function AdminI18nProvider({ value, children }: { value: AdminI18nValue; children: React.ReactNode }) {
  return (
    <AdminI18nContext.Provider value={value}>
      <UiStringsProvider strings={value.t.ui}>{children}</UiStringsProvider>
    </AdminI18nContext.Provider>
  );
}

/** Texts and formatters in the admin's language. */
export function useAdminI18n() {
  const value = useContext(AdminI18nContext);
  if (!value) throw new Error("useAdminI18n must be used inside the admin layout");
  const { locale, intl, t } = value;
  return useMemo(
    () => ({
      locale,
      t,
      fmt,
      plural: (count: number, forms: PluralForms) => plural(locale, count, forms),
      formatDate: (date: string | Date, format?: Parameters<typeof formatDate>[1]) => formatDate(date, format, intl),
      formatNumber: (value: number, options?: Intl.NumberFormatOptions) => formatNumber(value, options, intl),
      /** Like `fmt`, but placeholders can be elements: `rich(t.x, { name: <b>Aý</b> })`. */
      rich: (template: string, values: Record<string, React.ReactNode>) =>
        template.split(/(\{\w+\})/).map((part, index) => {
          const key = part.slice(1, -1);
          return part.startsWith("{") && key in values ? <Fragment key={index}>{values[key]}</Fragment> : part;
        }),
    }),
    [locale, intl, t],
  );
}

export type AdminI18n = ReturnType<typeof useAdminI18n>;
