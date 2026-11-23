import { InfoIcon } from "lucide-react";

import { siteConfig } from "@/config/site";
import { localeConfig, locales } from "@/i18n/config";
import { getDictionary } from "@/i18n";
import { PageHeader } from "@/components/admin/PageHeader";
import { FormSection } from "@/components/shared/FormSection";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm font-medium break-words">{value}</dd>
    </div>
  );
}

/** Company contact details exactly as the site shows them. A server component, so the dictionaries stay out of the browser. */
export function SettingsView() {
  const { email, phone, factoryPhone } = siteConfig.contact;

  return (
    <div className="mx-auto grid w-full max-w-3xl gap-6">
      <PageHeader title="Settings" description="Contact details shown on the website." />
      <Alert variant="info">
        <InfoIcon />
        <AlertTitle>Read-only for now</AlertTitle>
        <AlertDescription>These details become editable here once the database is connected.</AlertDescription>
      </Alert>
      <FormSection title="Contacts" description="Used in the footer, on the Contacts page and in search results.">
        <dl className="grid gap-5 sm:grid-cols-2">
          <Detail label="Email" value={email} />
          <Detail label="Phone" value={phone} />
          <Detail label="Factory phone" value={factoryPhone} />
          {locales.map((locale) => (
            <Detail key={locale} label={`Address · ${localeConfig[locale].name}`} value={getDictionary(locale).contacts.address} />
          ))}
        </dl>
      </FormSection>
    </div>
  );
}
