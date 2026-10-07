import type { Metadata } from "next";

import { sitePaths } from "@/config/site";
import { getLocaleContext, type LocaleParams } from "@/i18n";
import { breadcrumbJsonLd, buildPageMetadata } from "@/lib/seo";
import { getNewsArticles } from "@/features/news/api";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsCard } from "@/components/site/NewsCard";
import { PageHero } from "@/components/site/PageHero";

export async function generateMetadata({ params }: { params: LocaleParams }): Promise<Metadata> {
  const { locale, t } = await getLocaleContext(params);
  return buildPageMetadata({ locale, path: sitePaths.news, ...t.meta.pages.news });
}

export default async function NewsPage({ params }: { params: LocaleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const articles = await getNewsArticles();

  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd(locale, [
          { name: t.nav.home, path: sitePaths.home },
          { name: t.nav.news, path: sitePaths.news },
        ])}
      />

      <PageHero eyebrow={t.news.eyebrow} title={t.news.title} description={t.news.subtitle} />

      <section aria-label={t.news.latest} className="container-page pt-2 pb-20">
        <ul className="grid gap-6 md:grid-cols-2">
          {articles.map((article, index) => (
            <NewsCard key={article.slug} article={article} locale={locale} index={index} />
          ))}
        </ul>
      </section>
    </>
  );
}
