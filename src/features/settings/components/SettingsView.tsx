import { InfoIcon } from "lucide-react";

import { contentLocales } from "@/i18n/config";
import { fmt } from "@/i18n/admin/core";
import { getAdminI18n } from "@/i18n/admin/server";
import { inLocale } from "@/lib/localized";
import { getCurrentUser } from "@/server/auth";
import { PageHeader } from "@/components/admin/PageHeader";
import { FormSection } from "@/components/shared/FormSection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ChangePasswordForm } from "@/features/settings/components/ChangePasswordForm";
import { ContactsForm } from "@/features/settings/components/ContactsForm";
import { loadSiteContacts } from "@/features/settings/data";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{value}</dd>
    </div>
  );
}

/**
 * The signed-in user's password, and the company contacts the site shows:
 * administrators edit them, editors see them read-only.
 */
export async function SettingsView() {
  const [{ t }, user, contacts] = await Promise.all([getAdminI18n(), getCurrentUser(), loadSiteContacts()]);
  const s = t.settings;

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader title={s.title} description={s.description} />
      <ChangePasswordForm />
      {user?.role === "admin" ? (
        <ContactsForm contacts={contacts} />
      ) : (
        <>
          <Alert variant="info">
            <InfoIcon />
            <AlertTitle>{s.readOnlyTitle}</AlertTitle>
            <AlertDescription>{s.readOnlyText}</AlertDescription>
          </Alert>
          <FormSection title={s.contactsTitle} description={s.contactsText}>
            <dl className="grid gap-5 sm:grid-cols-2">
              <Detail label={s.email} value={contacts.email} />
              <Detail label={s.phone} value={contacts.phone} />
              <Detail label={s.factoryPhone} value={contacts.factoryPhone} />
              {contentLocales.map((locale) => (
                <Detail key={locale} label={fmt(s.address, { language: t.shell.languages[locale] })} value={inLocale(contacts.address, locale)} />
              ))}
            </dl>
          </FormSection>
        </>
      )}
    </div>
  );
}
