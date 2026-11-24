import type { Metadata } from "next";
import { ClockIcon, MailIcon, MapPinIcon, PhoneIcon, type LucideIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { toTelHref } from "@/lib/format";
import type { LocaleParams } from "@/i18n";
import { getLocaleContext } from "@/i18n/server";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { ContactForm } from "@/features/contact/components/ContactForm";
import { getDistributors } from "@/features/distributors/data";
import { getSiteContacts } from "@/features/settings/data";
import { JsonLd } from "@/components/shared/JsonLd";
import { PageHero } from "@/components/site/PageHero";
import { LocationsSection } from "@/components/site/sections";

interface ContactChannel {
  icon: LucideIcon;
  label: string;
  value: string;
  href?: string;
}

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.contacts, ...t.meta.pages.contacts });
}

export default async function ContactsPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const [distributors, { phone, email }] = await Promise.all([getDistributors(), getSiteContacts()]);

  const channels: ContactChannel[] = [
    { icon: MapPinIcon, label: t.contacts.addressLabel, value: t.contacts.address },
    { icon: PhoneIcon, label: t.contacts.phoneLabel, value: phone, href: toTelHref(phone) },
    { icon: MailIcon, label: t.contacts.emailLabel, value: email, href: `mailto:${email}` },
    { icon: ClockIcon, label: t.contacts.hoursLabel, value: t.contacts.hours },
  ];

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.contacts, path: sitePaths.contacts },
        ])}
      />

      <PageHero eyebrow={t.contacts.eyebrow} title={t.contacts.title} description={t.contacts.subtitle} />

      <section className="container-page pt-2 pb-20">
        <div className="grid gap-10 lg:grid-cols-2">
          <ul className="reveal space-y-4">
            {channels.map(({ icon: Icon, label, value, href }) => (
              <li
                key={label}
                className="flex items-start gap-4 rounded-[1.25rem] border border-border bg-card p-5 shadow-card transition-colors hover:border-primary/40"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                  <Icon aria-hidden className="size-5" />
                </span>
                <div>
                  <p className="text-xs font-semibold tracking-widest text-muted-foreground uppercase">{label}</p>
                  {href ? (
                    <a href={href} className="mt-1 block font-medium transition-colors hover:text-primary">
                      {value}
                    </a>
                  ) : (
                    <p className="mt-1 font-medium">{value}</p>
                  )}
                </div>
              </li>
            ))}
          </ul>

          <div id="contact-form" style={{ "--i": 1 } as React.CSSProperties} className="reveal scroll-mt-28 rounded-[1.75rem] border border-border bg-card p-7 shadow-card sm:p-8">
            <h2 className="mb-5 text-2xl font-bold tracking-tight">{t.contacts.form.title}</h2>
            <ContactForm labels={t.contacts.form} locale={locale} />
          </div>
        </div>
      </section>

      <LocationsSection locale={locale} t={t} distributors={distributors} />
    </>
  );
}
