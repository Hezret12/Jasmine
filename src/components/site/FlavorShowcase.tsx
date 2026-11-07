"use client";

import { useState } from "react";
import Image from "next/image";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { flavorCategoryLabels } from "@/features/catalog/mockData";
import type { Flavor } from "@/features/catalog/types";
import { WaveLines } from "@/components/site/decor";

interface FlavorShowcaseProps {
  flavors: Flavor[];
  locale: Locale;
  labels: Dictionary["catalog"];
  listLabel: string;
}

/** Home-page flavour browser: the selected bottle large on the left, every flavour as a pickable row on the right. */
export function FlavorShowcase({ flavors, locale, labels, listLabel }: FlavorShowcaseProps) {
  const [activeSlug, setActiveSlug] = useState(flavors[0]?.slug);
  const active = flavors.find((flavor) => flavor.slug === activeSlug) ?? flavors[0];
  if (!active) return null;

  return (
    <div className="reveal mt-12 grid gap-4 lg:grid-cols-[1.3fr_1fr] lg:gap-5">
      {/* `key` restarts the entrance animation whenever another flavour is picked. */}
      <article
        key={active.slug}
        id="flavor-showcase-panel"
        aria-live="polite"
        className="relative flex animate-in flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card pb-12 shadow-card duration-500 fade-in"
      >
        <div className="relative aspect-[16/11] bg-[#070d12]">
          <Image
            src={active.image}
            alt={`${siteConfig.brand} ${active.name} — ${active.subtitle[locale]}`}
            fill
            sizes="(min-width: 1280px) 680px, (min-width: 1024px) 55vw, 100vw"
            className="animate-in object-contain duration-700 zoom-in-95"
          />
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-1/3"
            style={{ background: `linear-gradient(to top, ${active.accent}40, transparent)` }}
          />
        </div>
        <div className="p-6 sm:p-8">
          <span
            className="inline-flex rounded-full px-3 py-1 text-[11px] font-bold tracking-[0.12em] text-white uppercase"
            style={{ backgroundColor: active.accent }}
          >
            {flavorCategoryLabels[active.category][locale]}
          </span>
          <h3 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{active.name}</h3>
          <p className="mt-3 max-w-xl leading-relaxed text-muted-foreground">{active.description[locale]}</p>
          <p className="mt-4 text-sm text-foreground/80">
            <span className="font-bold tracking-wide text-primary uppercase">{labels.ingredients}:</span>{" "}
            {active.ingredients[locale]} · {labels.volumeValue}
          </p>
        </div>
        <WaveLines />
      </article>

      <ul aria-label={listLabel} className="grid content-start gap-2.5">
        {flavors.map((flavor) => {
          const selected = flavor.slug === active.slug;
          return (
            <li key={flavor.slug}>
              <button
                type="button"
                aria-pressed={selected}
                aria-controls="flavor-showcase-panel"
                onClick={() => setActiveSlug(flavor.slug)}
                className={cn(
                  "group flex w-full items-center gap-4 rounded-2xl border p-2.5 pr-4 text-left transition-[border-color,background-color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                  selected
                    ? "border-primary bg-primary/[0.07] shadow-md"
                    : "border-border bg-card hover:border-primary/40",
                )}
              >
                <span className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-[#070d12]">
                  <Image src={flavor.image} alt="" fill sizes="48px" className="object-cover" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-bold">{flavor.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{flavor.subtitle[locale]}</span>
                </span>
                <span
                  aria-hidden
                  className={cn("h-6 w-1 shrink-0 rounded-full transition-opacity", selected ? "opacity-100" : "opacity-40 group-hover:opacity-80")}
                  style={{ backgroundColor: flavor.accent }}
                />
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
