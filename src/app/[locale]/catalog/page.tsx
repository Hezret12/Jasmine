import type { Metadata } from "next";

import { sitePaths } from "@/config/site";
import { localizePath } from "@/i18n/config";
import type { LocaleParams } from "@/i18n";
import { getLocaleContext } from "@/i18n/server";
import { breadcrumbJsonLd, buildPageMetadata, flavorListJsonLd } from "@/lib/seo";
import { getFlavors } from "@/features/catalog/data";
import { JsonLd } from "@/components/shared/JsonLd";
import { CatalogBrowser } from "@/components/site/CatalogBrowser";
import { PageHero } from "@/components/site/PageHero";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.catalog, ...t.meta.pages.catalog });
}

export default async function CatalogPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const flavors = await getFlavors();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.catalog, path: sitePaths.catalog },
        ])}
      />
      <JsonLd
        data={flavorListJsonLd(
          locale,
          t.catalog.title,
          flavors.map(({ slug, name, image }) => ({ slug, name, image })),
          sitePaths.catalog,
        )}
      />

      <PageHero eyebrow={t.catalog.eyebrow} title={t.catalog.title} description={t.catalog.subtitle} />

      <section aria-label={t.catalog.title} className="container-page pt-2 pb-24">
        <CatalogBrowser flavors={flavors} locale={locale} labels={t.catalog} contactsHref={localizePath(locale, sitePaths.contacts)} />
      </section>
    </>
  );
}
