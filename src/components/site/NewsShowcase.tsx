"use client";

import { useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { ArrowLink } from "@/components/site/ArrowLink";

export interface NewsShowcaseItem {
  slug: string;
  href: string;
  image: string;
  title: string;
  body: string;
  /** ISO date for `<time dateTime>`. */
  publishedAt: string;
  /** Date already formatted for the current language. */
  dateLabel: string;
}

interface NewsShowcaseProps {
  items: NewsShowcaseItem[];
  readMoreLabel: string;
  listLabel: string;
}

/** Home-page news browser: pick a headline on the left, preview the article on the right. */
export function NewsShowcase({ items, readMoreLabel, listLabel }: NewsShowcaseProps) {
  const [activeSlug, setActiveSlug] = useState(items[0]?.slug);
  const active = items.find((item) => item.slug === activeSlug) ?? items[0];

  if (!active) return null;

  return (
    <div className="reveal mt-12 grid gap-8 lg:grid-cols-[340px_1fr]">
      <ul aria-label={listLabel} className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
        {items.map((item) => {
          const selected = item.slug === active.slug;
          return (
            <li key={item.slug} className="w-[260px] shrink-0 lg:w-full">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => setActiveSlug(item.slug)}
                className={cn(
                  "size-full rounded-2xl border px-5 py-4 text-left transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  selected ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40",
                )}
              >
                <time dateTime={item.publishedAt} className="text-xs font-medium tracking-wider text-muted-foreground uppercase">
                  {item.dateLabel}
                </time>
                <span className="mt-1 line-clamp-2 block font-heading text-lg leading-snug font-semibold">{item.title}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {/* `key` restarts the entrance animation whenever another article is selected. */}
      <article
        key={active.slug}
        aria-live="polite"
        className="animate-in overflow-hidden rounded-3xl border border-border bg-card duration-500 fade-in slide-in-from-bottom-4"
      >
        <div className="relative aspect-[16/9]">
          <Image src={active.image} alt="" fill sizes="(min-width: 1024px) 860px, 100vw" className="object-cover" />
        </div>
        <div className="p-7">
          <time dateTime={active.publishedAt} className="text-xs font-medium tracking-wider text-primary uppercase">
            {active.dateLabel}
          </time>
          <h3 className="mt-2 text-2xl font-semibold">{active.title}</h3>
          <p className="mt-4 leading-relaxed text-foreground/80">{active.body}</p>
          <ArrowLink href={active.href} className="mt-6">
            {readMoreLabel}
          </ArrowLink>
        </div>
      </article>
    </div>
  );
}
