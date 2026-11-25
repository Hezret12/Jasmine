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
            src={article.images[0]}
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

interface NewsLeadCardProps extends Omit<NewsCardProps, "index"> {
  /** `hero` — full-width cover at the top of the news page; `default` — lead tile in a layout. */
  size?: "hero" | "default";
  /** Load the photo eagerly (it is above the fold). */
  priority?: boolean;
  className?: string;
}

/**
 * Magazine-style cover: the photo fills the card and the headline sits on a
 * dark gradient at the bottom. Used for the lead story on the home and news pages.
 */
export function NewsLeadCard({
  article,
  locale,
  labels,
  headingLevel: Heading = "h3",
  size = "default",
  priority = false,
  className,
}: NewsLeadCardProps) {
  const hero = size === "hero";

  return (
    <article
      className={cn(
        "group relative isolate flex flex-col justify-end overflow-hidden bg-navy text-white shadow-lg",
        hero ? "min-h-[420px] rounded-[2rem] sm:min-h-[480px] lg:min-h-[540px]" : "min-h-[380px] rounded-[1.75rem] lg:min-h-[460px]",
        className,
      )}
    >
      <Image
        src={article.images[0]}
        alt=""
        fill
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : "auto"}
        sizes={hero ? "(min-width: 1280px) 1216px, 100vw" : "(min-width: 1280px) 680px, (min-width: 1024px) 56vw, 100vw"}
        className="-z-10 object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
      />
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-t from-[#06131b] via-[#06131b]/55 to-[#06131b]/5" />
      {hero && <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-r from-[#06131b]/90 via-[#06131b]/45 to-transparent" />}

      <div className={cn("relative", hero ? "max-w-2xl p-7 sm:p-10 lg:p-14" : "p-6 sm:p-8")}>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-white/80">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-aqua px-2.5 py-1 text-[10px] font-bold tracking-[0.16em] text-navy uppercase">
            {labels.featured}
          </span>
          <time dateTime={article.publishedAt} className="font-semibold tracking-wide uppercase">
            {formatNewsDate(article.publishedAt, locale)}
          </time>
          <span aria-hidden className="size-1 rounded-full bg-white/50" />
          <span>
            {readingMinutes(article.body[locale])} {labels.readingTime}
          </span>
        </div>
        <Heading
          className={cn(
            "mt-4 leading-tight font-bold text-balance text-white",
            hero ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl",
          )}
        >
          <Link href={localizePath(locale, `/news/${article.slug}`)} className={cn(stretchedLink, "rounded-[inherit]")}>
            {article.title[locale]}
          </Link>
        </Heading>
        <p className={cn("mt-3 line-clamp-2 leading-relaxed text-pretty text-white/80", hero ? "max-w-xl text-base sm:text-lg" : "max-w-lg text-sm sm:text-base")}>
          {article.excerpt[locale]}
        </p>
        <span aria-hidden className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-aqua">
          {labels.readMore}
          <ArrowRightIcon className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
        </span>
      </div>
    </article>
  );
}

/** Compact headline row — thumbnail, meta and title — for the list beside a lead story. Render inside a list. */
export function NewsHeadline({ article, locale, labels, index = 0 }: Omit<NewsCardProps, "headingLevel">) {
  return (
    <li style={{ "--i": index } as React.CSSProperties} className="reveal">
      <article className="group relative flex h-full items-center gap-4 rounded-[1.25rem] border border-border bg-card p-3 shadow-card transition-[border-color,box-shadow,translate] duration-300 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md sm:gap-5 sm:p-3.5">
        <div className="relative aspect-[4/3] w-24 shrink-0 overflow-hidden rounded-xl bg-muted min-[400px]:w-28 sm:w-36">
          <Image
            src={article.images[0]}
            alt=""
            fill
            sizes="144px"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
          />
        </div>
        <div className="min-w-0 flex-1 py-1 pr-1">
          <NewsMeta article={article} locale={locale} labels={labels} />
          <h3 className="mt-1.5 line-clamp-2 text-[15px] leading-snug font-bold break-words hyphens-auto transition-colors group-hover:text-primary sm:text-base">
            <Link href={localizePath(locale, `/news/${article.slug}`)} className={cn(stretchedLink, "rounded-[1.25rem]")}>
              {article.title[locale]}
            </Link>
          </h3>
          <p className="mt-1 line-clamp-1 text-sm text-muted-foreground max-sm:hidden">{article.excerpt[locale]}</p>
        </div>
      </article>
    </li>
  );
}
