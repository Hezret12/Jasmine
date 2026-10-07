import Image from "next/image";
import Link from "next/link";

import { localizePath, type Locale } from "@/i18n/config";
import { formatNewsDate } from "@/features/news/utils";
import type { NewsArticle } from "@/features/news/types";

/** News teaser card. Render inside a list. */
export function NewsCard({ article, locale, index = 0 }: { article: NewsArticle; locale: Locale; index?: number }) {
  return (
    <li style={{ "--i": index % 2 } as React.CSSProperties} className="reveal">
      <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-border bg-card transition-[translate,box-shadow] duration-300 hover:-translate-y-1 hover:shadow-xl">
        <div className="relative aspect-[16/10] overflow-hidden">
          <Image
            src={article.image}
            alt=""
            fill
            sizes="(min-width: 768px) 50vw, 100vw"
            className="object-cover transition-transform duration-700 group-hover:scale-105"
          />
        </div>
        <div className="flex flex-1 flex-col p-6">
          <time dateTime={article.publishedAt} className="text-xs font-medium tracking-wider text-primary uppercase">
            {formatNewsDate(article.publishedAt, locale)}
          </time>
          <h2 className="mt-2 text-2xl leading-snug font-semibold">
            {/* The stretched link makes the whole card clickable while keeping a single focus stop. */}
            <Link
              href={localizePath(locale, `/news/${article.slug}`)}
              className="outline-none after:absolute after:inset-0 after:rounded-3xl focus-visible:after:ring-[3px] focus-visible:after:ring-ring/40"
            >
              {article.title[locale]}
            </Link>
          </h2>
          <p className="mt-3 text-sm font-medium text-foreground/80">{article.excerpt[locale]}</p>
          <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{article.body[locale][0]}</p>
        </div>
      </article>
    </li>
  );
}
