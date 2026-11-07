import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeftIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { locales, localizePath } from "@/i18n/config";
import { getLocaleContext } from "@/i18n";
import { breadcrumbJsonLd, buildPageMetadata, newsArticleJsonLd } from "@/lib/seo";
import { getNewsArticle, getNewsArticles } from "@/features/news/api";
import { formatNewsDate, readingMinutes } from "@/features/news/utils";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsCard } from "@/components/site/NewsCard";

type ArticleParams = Promise<{ locale: string; slug: string }>;

// Every article is known at build time; unknown slugs are a 404.
export const dynamicParams = false;

export async function generateStaticParams() {
  const articles = await getNewsArticles();
  return locales.flatMap((locale) => articles.map((article) => ({ locale, slug: article.slug })));
}

export async function generateMetadata({ params }: { params: ArticleParams }): Promise<Metadata> {
  const { locale } = await getLocaleContext(params);
  const article = await getNewsArticle((await params).slug);
  if (!article) return {};

  return buildPageMetadata({
    locale,
    path: `${sitePaths.news}/${article.slug}`,
    title: article.title[locale],
    description: article.excerpt[locale],
    image: { url: article.image, alt: article.title[locale] },
    publishedTime: article.publishedAt,
  });
}

export default async function NewsArticlePage({ params }: { params: ArticleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const article = await getNewsArticle((await params).slug);
  if (!article) notFound();

  const title = article.title[locale];
  const related = (await getNewsArticles()).filter((item) => item.slug !== article.slug).slice(0, 3);
  const path = `${sitePaths.news}/${article.slug}`;

  return (
    <>
      <article className="pt-32 pb-16">
        <JsonLd
          data={breadcrumbJsonLd(locale, [
            { name: t.nav.home, path: sitePaths.home },
            { name: t.nav.news, path: sitePaths.news },
            { name: title, path },
          ])}
        />
        <JsonLd
          data={newsArticleJsonLd(locale, {
            slug: article.slug,
            title,
            description: article.excerpt[locale],
            image: article.image,
            publishedAt: article.publishedAt,
          })}
        />

        <header className="mx-auto max-w-3xl animate-in px-5 duration-700 fill-mode-both fade-in slide-in-from-bottom-6 lg:px-8">
          <Link
            href={localizePath(locale, sitePaths.news)}
            className="group inline-flex h-9 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-muted-foreground shadow-card transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            <ArrowLeftIcon aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
            {t.news.back}
          </Link>
          <p className="mt-8 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-muted-foreground">
            <span className="sr-only">{t.news.published}: </span>
            <time dateTime={article.publishedAt} className="font-semibold tracking-wide text-primary uppercase">
              {formatNewsDate(article.publishedAt, locale)}
            </time>
            <span aria-hidden className="size-1 rounded-full bg-border" />
            <span>
              {readingMinutes(article.body[locale])} {t.news.readingTime}
            </span>
          </p>
          <h1 className="mt-4 text-4xl leading-[1.1] font-bold tracking-tight text-balance sm:text-5xl">{title}</h1>
          <p className="mt-5 text-lg leading-relaxed text-pretty text-muted-foreground sm:text-xl">{article.excerpt[locale]}</p>
        </header>

        <div className="mx-auto mt-10 max-w-5xl px-5 lg:px-8">
          <div className="relative aspect-[16/9] animate-in overflow-hidden rounded-[2rem] border border-border bg-muted shadow-lg delay-150 duration-700 fill-mode-both fade-in zoom-in-95">
            <Image src={article.image} alt={title} fill priority sizes="(min-width: 1024px) 960px, 100vw" className="object-cover" />
          </div>
        </div>

        <div className="mx-auto mt-12 max-w-3xl animate-in space-y-6 px-5 text-[17px] leading-[1.8] text-foreground/85 delay-200 duration-700 fill-mode-both fade-in slide-in-from-bottom-6 lg:px-8 [&>p:first-child]:text-foreground">
          {article.body[locale].map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-news" className="container-page pt-8 pb-24">
          <div className="flex items-center gap-4">
            <h2 id="related-news" className="font-heading text-2xl font-bold tracking-tight">
              {t.news.moreTitle}
            </h2>
            <span aria-hidden className="h-px flex-1 bg-border" />
          </div>
          <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item, index) => (
              <NewsCard key={item.slug} article={item} locale={locale} labels={t.news} index={index} />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
