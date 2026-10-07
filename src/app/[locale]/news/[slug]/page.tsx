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
import { formatNewsDate } from "@/features/news/utils";
import { JsonLd } from "@/components/shared/JsonLd";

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
  const path = `${sitePaths.news}/${article.slug}`;

  return (
    <article className="mx-auto max-w-3xl px-5 pt-36 pb-20 lg:px-8">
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

      <Link
        href={localizePath(locale, sitePaths.news)}
        className="group mb-8 inline-flex items-center gap-2 rounded-sm text-sm font-semibold text-muted-foreground transition-colors outline-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40"
      >
        <ArrowLeftIcon aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
        {t.news.back}
      </Link>

      <header className="animate-in duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
        <p className="text-xs font-medium tracking-wider text-primary uppercase">
          <span className="sr-only">{t.news.published}: </span>
          <time dateTime={article.publishedAt}>{formatNewsDate(article.publishedAt, locale)}</time>
        </p>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-balance sm:text-5xl">{title}</h1>
      </header>

      <div className="relative mt-8 aspect-[16/9] animate-in overflow-hidden rounded-[2rem] border border-border delay-150 duration-700 fill-mode-both fade-in zoom-in-95">
        <Image src={article.image} alt={title} fill priority sizes="(min-width: 768px) 704px, 100vw" className="object-cover" />
      </div>

      <div className="mt-8 animate-in space-y-5 text-lg leading-relaxed text-foreground/85 delay-200 duration-700 fill-mode-both fade-in slide-in-from-bottom-6">
        <p className="font-medium text-foreground">{article.excerpt[locale]}</p>
        {article.body[locale].map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>
    </article>
  );
}
