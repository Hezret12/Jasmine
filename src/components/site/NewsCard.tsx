import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { localizePath, type Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { formatNewsDate, readingMinutes } from "@/features/news/utils";
import type { NewsArticle } from "@/features/news/types";

interface NewsCardProps {
  article: NewsArticle;
  locale: Locale;
  labels: Dictionary["news"];
  index?: number;
  headingLevel?: "h2" | "h3";
}

/** Date · reading time line shared by every news card. */
function NewsMeta({ article, locale, labels }: Pick<NewsCardProps, "article" | "locale" | "labels">) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-medium text-muted-foreground">
      <time dateTime={article.publishedAt} className="font-semibold tracking-wide text-primary uppercase">
        {formatNewsDate(article.publishedAt, locale)}
      </time>
      <span aria-hidden className="size-1 rounded-full bg-border" />
      <span>
        {readingMinutes(article.body[locale])} {labels.readingTime}
      </span>
    </p>
  );
}

/**
 * The title link is stretched over the whole card (`after:absolute after:inset-0`),
 * so the card is one click target with a single focus stop.
 */
const stretchedLink =
  "outline-none after:absolute after:inset-0 after:z-10 after:rounded-[inherit] focus-visible:after:ring-[3px] focus-visible:after:ring-ring/50";

/** News teaser card for grids. Render inside a list. */
export function NewsCard({ article, locale, labels, index = 0, headingLevel: Heading = "h3" }: NewsCardProps) {
  return (
    <li style={{ "--i": index % 3 } as React.CSSProperties} className="reveal">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-card transition-[translate,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-primary/30 hover:shadow-xl">
        <div className="relative aspect-[16/10] overflow-hidden bg-muted">
          <Image
            src={article.image}
            alt=""
            fill
            sizes="(min-width: 1280px) 395px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <NewsMeta article={article} locale={locale} labels={labels} />
          <Heading className="mt-3 line-clamp-3 font-heading text-lg leading-snug font-bold text-balance">
            <Link href={localizePath(locale, `/news/${article.slug}`)} className={cn(stretchedLink, "rounded-3xl")}>
              {article.title[locale]}
            </Link>
          </Heading>
          <p className="mt-2.5 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{article.excerpt[locale]}</p>
          <span
            aria-hidden
            className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary"
          >
            {labels.readMore}
            <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
          </span>
        </div>
      </article>
    </li>
  );
}

/** Large horizontal card for the newest article at the top of the news page. */
export function FeaturedNewsCard({ article, locale, labels }: Omit<NewsCardProps, "index" | "headingLevel">) {
  return (
    <article className="group relative grid animate-in overflow-hidden rounded-[2rem] border border-border bg-card shadow-card transition-[box-shadow,border-color] delay-150 duration-700 fill-mode-both fade-in slide-in-from-bottom-6 hover:border-primary/30 hover:shadow-xl lg:grid-cols-[1.2fr_1fr]">
      <div className="relative aspect-[16/10] overflow-hidden bg-muted lg:aspect-auto lg:min-h-[440px]">
        <Image
          src={article.image}
          alt=""
          fill
          priority
          sizes="(min-width: 1280px) 670px, (min-width: 1024px) 54vw, 100vw"
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
        />
      </div>
      <div className="flex flex-col justify-center p-7 sm:p-10 lg:p-12">
        <span className="mb-5 inline-flex w-fit items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-[11px] font-bold tracking-[0.16em] text-primary uppercase">
          <span aria-hidden className="size-1.5 rounded-full bg-primary" />
          {labels.featured}
        </span>
        <NewsMeta article={article} locale={locale} labels={labels} />
        <h2 className="mt-3 font-heading text-3xl leading-tight font-bold text-balance sm:text-4xl">
          <Link href={localizePath(locale, `/news/${article.slug}`)} className={cn(stretchedLink, "rounded-[2rem]")}>
            {article.title[locale]}
          </Link>
        </h2>
        <p className="mt-4 text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">{article.excerpt[locale]}</p>
        <span
          aria-hidden
          className="mt-8 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-md transition-[gap,box-shadow] duration-300 group-hover:gap-3 group-hover:shadow-lg"
        >
          {labels.readMore}
          <ArrowRightIcon className="size-4" />
        </span>
      </div>
    </article>
  );
}
