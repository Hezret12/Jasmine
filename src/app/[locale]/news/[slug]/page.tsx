import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArrowLeftIcon, CalendarIcon, ChevronRightIcon, ClockIcon } from "lucide-react";

import { sitePaths } from "@/config/site";
import { locales, localizePath } from "@/i18n/config";
import { getLocaleContext } from "@/i18n/server";
import { findSlugRedirect } from "@/server/redirects";
import { absoluteUrl, breadcrumbJsonLd, buildPageMetadata, newsArticleJsonLd } from "@/lib/seo";
import { getNewsArticle, getNewsArticles } from "@/features/news/data";
import { formatNewsDate, readingMinutes } from "@/features/news/utils";
import { JsonLd } from "@/components/shared/JsonLd";
import { NewsCard } from "@/components/site/NewsCard";
import { NewsGallery } from "@/components/site/NewsGallery";
import { PhotoHero } from "@/components/site/PhotoHero";
import { ShareLinks } from "@/components/site/ShareLinks";

type ArticleParams = Promise<{ locale: string; slug: string }>;

// Published articles are prerendered at build time; ones published later render on
// first request and are cached like the rest (until the news change in the admin).
export const dynamicParams = true;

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
    image: { url: article.images[0], alt: article.title[locale] },
    publishedTime: article.publishedAt,
  });
}

const backLinkClass =
  "group inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-muted-foreground shadow-xs transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40";

/**
 * One news article, laid out for reading: the photo hero (copy left, photo right)
 * carries the breadcrumb, date, title and lead; below, the body runs in a single
 * comfortable column (~68 characters, 18px, generous leading, an opening drop cap)
 * next to a sticky sidebar with the date, reading time, share links and the way
 * back. On phones the sidebar's content follows the article instead.
 */
export default async function NewsArticlePage({ params }: { params: ArticleParams }) {
  const { locale, t } = await getLocaleContext(params);
  const { slug } = await params;
  const article = await getNewsArticle(slug);
  if (!article) {
    // A renamed article keeps its old links working.
    const moved = await findSlugRedirect("news", slug);
    if (moved) permanentRedirect(localizePath(locale, `${sitePaths.news}/${moved}`));
    notFound();
  }

  const title = article.title[locale];
  const body = article.body[locale];
  const related = (await getNewsArticles()).filter((item) => item.slug !== article.slug).slice(0, 3);
  const path = `${sitePaths.news}/${article.slug}`;
  const newsHref = localizePath(locale, sitePaths.news);
  const date = formatNewsDate(article.publishedAt, locale);
  const minutes = `${readingMinutes(body)} ${t.news.readingTime}`;
  const shareUrl = absoluteUrl(localizePath(locale, path));
  const shareLabels = { copyLink: t.news.copyLink, copied: t.news.copied };

  return (
    <>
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
          images: article.images,
          publishedAt: article.publishedAt,
        })}
      />

      <article>
        <PhotoHero image={article.images[0]} imageAlt={title}>
          <nav aria-label={t.news.breadcrumb} style={{ "--d": 100 } as React.CSSProperties} className="animate-rise">
            <ol className="flex flex-wrap items-center gap-1.5 text-xs font-semibold text-[var(--hero-soft)]">
              <li>
                <Link href={localizePath(locale)} className="rounded-sm transition-colors outline-none hover:text-[var(--hero-accent)] focus-visible:ring-[3px] focus-visible:ring-ring/40">
                  {t.nav.home}
                </Link>
              </li>
              <li aria-hidden>
                <ChevronRightIcon className="size-3.5 opacity-60" />
              </li>
              <li>
                <Link href={newsHref} className="rounded-sm transition-colors outline-none hover:text-[var(--hero-accent)] focus-visible:ring-[3px] focus-visible:ring-ring/40">
                  {t.nav.news}
                </Link>
              </li>
            </ol>
          </nav>

          <p style={{ "--d": 180 } as React.CSSProperties} className="mt-6 flex animate-rise flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
            <span className="sr-only">{t.news.published}: </span>
            <time dateTime={article.publishedAt} className="tracking-[0.12em] text-[var(--hero-accent)] uppercase">
              {date}
            </time>
            <span aria-hidden className="size-1 rounded-full bg-[var(--hero-line)]" />
            <span className="text-[var(--hero-soft)]">{minutes}</span>
          </p>

          <h1
            style={{ "--d": 260 } as React.CSSProperties}
            className="mt-4 animate-rise text-3xl leading-[1.12] font-bold tracking-tight text-balance sm:text-4xl xl:text-[2.75rem]"
          >
            {title}
          </h1>
          <p style={{ "--d": 360 } as React.CSSProperties} className="mt-5 max-w-xl animate-rise text-base leading-relaxed text-pretty text-[var(--hero-soft)] sm:text-lg">
            {article.excerpt[locale]}
          </p>
        </PhotoHero>

        <div className="container-page pt-4 pb-20 lg:pt-8">
          <div className="mx-auto grid max-w-5xl gap-12 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-16">
            {/* Body — first in reading order; on large screens the sidebar sits to its left. */}
            <div className="min-w-0">
              <div className="max-w-[68ch] space-y-7 text-[17px] leading-[1.85] text-foreground/90 sm:text-lg">
                {body.map((paragraph, index) =>
                  index === 0 ? (
                    <p
                      key={paragraph}
                      className="text-lg leading-[1.75] font-medium text-foreground first-letter:float-left first-letter:mt-1.5 first-letter:mr-3 first-letter:font-heading first-letter:text-[3.4em] first-letter:leading-[0.8] first-letter:font-bold first-letter:text-primary sm:text-xl"
                    >
                      {paragraph}
                    </p>
                  ) : (
                    <p key={paragraph}>{paragraph}</p>
                  ),
                )}
              </div>

              {/* The cover is the hero photo; the rest follow the text. */}
              <NewsGallery images={article.images.slice(1)} title={title} labels={t.news} className="mt-14 max-w-[68ch]" />

              {/* Phones / tablets: share + back after the article. */}
              <div className="mt-12 max-w-[68ch] border-t border-border pt-8 lg:hidden">
                <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{t.news.share}</p>
                <ShareLinks url={shareUrl} title={title} labels={shareLabels} layout="row" className="mt-3" />
                <Link href={newsHref} className={`${backLinkClass} mt-8`}>
                  <ArrowLeftIcon aria-hidden className="size-4 transition-transform group-hover:-translate-x-0.5" />
                  {t.news.back}
                </Link>
              </div>
            </div>

            {/* Large screens: sticky sidebar with the facts, sharing and the way back. */}
            <aside className="hidden lg:order-first lg:block">
              <div className="sticky top-28 grid gap-8">
                <dl className="grid gap-5 border-l-2 border-primary/60 pl-4">
                  <div>
                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      <CalendarIcon aria-hidden className="size-3.5" />
                      {t.news.published}
                    </dt>
                    <dd className="mt-1 text-sm font-bold">
                      <time dateTime={article.publishedAt}>{date}</time>
                    </dd>
                  </div>
                  <div>
                    <dt className="flex items-center gap-1.5 text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
                      <ClockIcon aria-hidden className="size-3.5" />
                      {t.news.readingTimeLabel}
                    </dt>
                    <dd className="mt-1 text-sm font-bold">{minutes}</dd>
                  </div>
                </dl>

                <div>
                  <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{t.news.share}</p>
                  <ShareLinks url={shareUrl} title={title} labels={shareLabels} className="mt-3" />
                </div>

                <Link
                  href={newsHref}
                  className="group inline-flex items-start gap-2 border-t border-border pt-5 text-sm font-semibold text-primary outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/40"
                >
                  <ArrowLeftIcon aria-hidden className="mt-0.5 size-4 shrink-0 transition-transform group-hover:-translate-x-0.5" />
                  {t.news.back}
                </Link>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {related.length > 0 && (
        <section aria-labelledby="related-news" className="container-page pt-4 pb-24">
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
