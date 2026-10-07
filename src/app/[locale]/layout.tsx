import type { Metadata, Viewport } from "next";

import { locales } from "@/i18n/config";
import { getLocaleContext, type LocaleParams } from "@/i18n";
import { baseMetadata, baseViewport, organizationJsonLd } from "@/lib/seo";
import { getFeaturedFlavors } from "@/features/catalog/api";
import { JsonLd } from "@/components/shared/JsonLd";
import { RootDocument } from "@/components/shared/RootDocument";
import { IceBackground } from "@/components/site/IceBackground";
import { RevealObserver } from "@/components/site/RevealObserver";
import { ScrollProgress } from "@/components/site/ScrollProgress";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";

// Only the configured locales exist; anything else under `/[locale]` is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { t } = await getLocaleContext(params);
  return { ...baseMetadata, description: t.meta.description, keywords: t.meta.keywords };
}

export const viewport: Viewport = baseViewport;

export default async function SiteLayout({ children, params }: { children: React.ReactNode; params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const footerFlavors = await getFeaturedFlavors(4);

  return (
    <RootDocument lang={locale}>
      <JsonLd data={organizationJsonLd(locale, t)} />
      <div data-site className="relative flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-[70] rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          {t.nav.skipToContent}
        </a>
        <IceBackground />
        <ScrollProgress />
        <SiteHeader locale={locale} nav={t.nav} controls={t.controls} />
        <main id="main" className="relative z-10 flex-1">
          {children}
        </main>
        <SiteFooter locale={locale} t={t} flavors={footerFlavors} />
        <RevealObserver />
      </div>
    </RootDocument>
  );
}
