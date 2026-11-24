import type { Metadata } from "next";

import { sitePaths } from "@/config/site";
import type { LocaleParams } from "@/i18n";
import { getLocaleContext } from "@/i18n/server";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { getNewsArticles } from "@/features/news/data";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsCard, NewsLeadCard } from "@/components/site/NewsCard";
import { PageHero } from "@/components/site/PageHero";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.news, ...t.meta.pages.news });
}

export default async function NewsPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  // Newest first: the latest article leads, the rest follow in a grid.
  const [featured, ...rest] = await getNewsArticles();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.news, path: sitePaths.news },
        ])}
      />

      <PageHero eyebrow={t.news.eyebrow} title={t.news.title} description={t.news.subtitle} mirrored />

      <div className="container-page space-y-16 pt-2 pb-24">
        {featured && (
          <section aria-label={t.news.featured}>
            <NewsLeadCard
              article={featured}
              locale={locale}
              labels={t.news}
              headingLevel="h2"
              size="hero"
              priority
              className="animate-rise [--d:200]"
            />
          </section>
        )}

        {rest.length > 0 && (
          <section aria-labelledby="more-news">
            <div className="flex items-center gap-4">
              <h2 id="more-news" className="font-heading text-2xl font-bold tracking-tight">
                {t.news.more}
              </h2>
              <span aria-hidden className="h-px flex-1 bg-border" />
            </div>
            <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rest.map((article, index) => (
                <NewsCard key={article.slug} article={article} locale={locale} labels={t.news} index={index} />
              ))}
            </ul>
          </section>
        )}
      </div>
    </>
  );
}
