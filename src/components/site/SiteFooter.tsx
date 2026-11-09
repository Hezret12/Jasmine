import Link from "next/link";
import { MailIcon, MapPinIcon, PhoneIcon } from "lucide-react";

import { footerCompanyNavigation, loginPath, siteConfig, sitePaths } from "@/config/site";
import { toTelHref } from "@/lib/format";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { Logo } from "@/components/shared/Logo";
import type { Flavor } from "@/features/catalog/types";

interface SiteFooterProps {
  locale: Locale;
  t: Dictionary;
  /** Flavours linked from the "Products" column. */
  flavors: Flavor[];
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="font-sans text-xs font-bold tracking-[0.16em] uppercase">{title}</h2>
      <ul className="mt-4 space-y-2.5 text-sm text-muted-foreground">{children}</ul>
    </div>
  );
}

export function SiteFooter({ locale, t, flavors }: SiteFooterProps) {
  const { contact } = siteConfig;
  const catalogHref = localizePath(locale, sitePaths.catalog);

  return (
    <footer className="relative z-10 border-t-2 border-primary/70 bg-card">

      <div className="container-page py-14">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.4fr]">
          <div>
            <Logo href={localizePath(locale)} />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">{t.footer.tagline}</p>
          </div>

          <FooterColumn title={t.footer.products}>
            {flavors.map((flavor) => (
              <li key={flavor.slug}>
                <Link href={`${catalogHref}#${flavor.slug}`} className="transition-colors hover:text-primary">
                  {flavor.name}
                </Link>
              </li>
            ))}
          </FooterColumn>

          <FooterColumn title={t.footer.company}>
            {footerCompanyNavigation.map((page) => (
              <li key={page}>
                <Link href={localizePath(locale, sitePaths[page])} className="transition-colors hover:text-primary">
                  {t.nav[page]}
                </Link>
              </li>
            ))}
            <li>
              <Link href={`${loginPath}?lang=${locale}`} className="transition-colors hover:text-primary">
                {t.nav.login}
              </Link>
            </li>
          </FooterColumn>

          <FooterColumn title={t.footer.contacts}>
            <li className="flex items-start gap-2.5">
              <MapPinIcon aria-hidden className="mt-0.5 size-4 shrink-0 text-primary" />
              <address className="not-italic">{t.contacts.address}</address>
            </li>
            <li className="flex items-center gap-2.5">
              <PhoneIcon aria-hidden className="size-4 shrink-0 text-primary" />
              <a href={toTelHref(contact.phone)} className="transition-colors hover:text-primary">
                {contact.phone}
              </a>
            </li>
            <li className="flex items-center gap-2.5">
              <MailIcon aria-hidden className="size-4 shrink-0 text-primary" />
              <a href={`mailto:${contact.email}`} className="transition-colors hover:text-primary">
                {contact.email}
              </a>
            </li>
          </FooterColumn>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. {t.footer.rights}
          </p>
          <p className="tracking-widest uppercase">
            {siteConfig.brand} · {t.catalog.volumeValue}
          </p>
        </div>
      </div>
    </footer>
  );
}
