"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { flavorCategoryLabels } from "@/features/catalog/mockData";
import { FLAVOR_CATEGORIES, type Flavor, type FlavorCategory } from "@/features/catalog/types";
import { FlavorCard } from "@/components/site/FlavorCard";

interface CatalogBrowserProps {
  flavors: Flavor[];
  locale: Locale;
  labels: Dictionary["catalog"];
}

/** Catalog grid with category filter chips. Filtering is instant and client-side — the full list is server-rendered. */
export function CatalogBrowser({ flavors, locale, labels }: CatalogBrowserProps) {
  const [category, setCategory] = useState<FlavorCategory | "all">("all");
  // Until the visitor filters, cards use the scroll reveal; afterwards they animate on mount.
  const [hasFiltered, setHasFiltered] = useState(false);

  const counts = new Map<FlavorCategory, number>();
  for (const flavor of flavors) counts.set(flavor.category, (counts.get(flavor.category) ?? 0) + 1);

  const options = [
    { value: "all" as const, label: labels.all, count: flavors.length },
    ...FLAVOR_CATEGORIES.filter((value) => counts.has(value)).map((value) => ({
      value,
      label: flavorCategoryLabels[value][locale],
      count: counts.get(value) ?? 0,
    })),
  ];

  const visible = category === "all" ? flavors : flavors.filter((flavor) => flavor.category === category);

  return (
    <>
      <div
        role="group"
        aria-label={labels.filterLabel}
        className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:px-0"
      >
        {options.map((option) => {
          const selected = option.value === category;
          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={selected}
              onClick={() => {
                setCategory(option.value);
                setHasFiltered(true);
              }}
              className={cn(
                "inline-flex h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                selected
                  ? "border-primary bg-primary text-primary-foreground shadow-md"
                  : "border-border bg-card text-foreground/80 hover:border-primary/50 hover:text-foreground",
              )}
            >
              {option.label}
              <span
                className={cn(
                  "grid min-w-5 place-items-center rounded-full px-1.5 text-[11px] tabular-nums",
                  selected ? "bg-primary-foreground/20" : "bg-muted text-muted-foreground",
                )}
              >
                {option.count}
              </span>
            </button>
          );
        })}
      </div>

      {visible.length > 0 ? (
        <ul key={category} className="mt-8 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4">
          {visible.map((flavor, index) => (
            <FlavorCard
              key={flavor.slug}
              flavor={flavor}
              locale={locale}
              labels={labels}
              index={index}
              headingLevel="h2"
              priority={!hasFiltered && index < 4}
              entrance={hasFiltered ? "enter" : "reveal"}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{labels.empty}</p>
      )}
    </>
  );
}
