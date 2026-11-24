"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import type { Flavor } from "@/features/catalog/types";
import { FlavorCard } from "@/components/site/FlavorCard";
import { FlavorDialog } from "@/components/site/FlavorDialog";

interface CatalogBrowserProps {
  flavors: Flavor[];
  locale: Locale;
  labels: Dictionary["catalog"];
  /** Contacts page (distributors) in the visitor's language — the "Where to buy" link in the details. */
  contactsHref: string;
}

/** Puts `#slug` in the address bar (or clears it) without scrolling or adding a history entry. */
function setHash(slug: string | null) {
  const { pathname, search } = window.location;
  window.history.replaceState(window.history.state, "", slug ? `${pathname}${search}#${slug}` : `${pathname}${search}`);
}

/**
 * Catalog grid with category filter chips and the product details dialog.
 * Filtering is instant and client-side — the full list is server-rendered. A card
 * opens its details; the address becomes `/catalog#slug`, so a shared link (or the
 * footer's flavour links) opens that flavour straight away.
 */
export function CatalogBrowser({ flavors, locale, labels, contactsHref }: CatalogBrowserProps) {
  const [category, setCategory] = useState<string>("all");
  // Until the visitor filters, cards use the scroll reveal; afterwards they animate on mount.
  const [hasFiltered, setHasFiltered] = useState(false);
  const [openSlug, setOpenSlug] = useState<string | null>(null);

  // Open the flavour named in the address (on load, and when a same-page `#slug` link is followed).
  useEffect(() => {
    const openFromHash = () => {
      const slug = decodeURIComponent(window.location.hash.slice(1));
      if (flavors.some((flavor) => flavor.slug === slug)) setOpenSlug(slug);
    };
    openFromHash();
    window.addEventListener("hashchange", openFromHash);
    return () => window.removeEventListener("hashchange", openFromHash);
  }, [flavors]);

  const open = (slug: string) => {
    setOpenSlug(slug);
    setHash(slug);
  };

  const close = () => {
    setOpenSlug(null);
    setHash(null);
  };

  // Categories that have products, in the order set in the admin.
  const categories = new Map<string, { category: Flavor["category"]; count: number }>();
  for (const flavor of flavors) {
    const entry = categories.get(flavor.category.slug);
    categories.set(flavor.category.slug, { category: flavor.category, count: (entry?.count ?? 0) + 1 });
  }

  const options = [
    { value: "all", label: labels.all, count: flavors.length },
    ...[...categories.values()]
      .sort((a, b) => a.category.sortOrder - b.category.sortOrder)
      .map(({ category, count }) => ({ value: category.slug, label: category.name[locale], count })),
  ];

  const visible = category === "all" ? flavors : flavors.filter((flavor) => flavor.category.slug === category);
  // The dialog pages through the cards on screen; a flavour opened from a link may sit outside the filter.
  const dialogList = openSlug && visible.some((flavor) => flavor.slug === openSlug) ? visible : flavors;
  const openIndex = openSlug ? dialogList.findIndex((flavor) => flavor.slug === openSlug) : -1;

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
              onOpen={() => open(flavor.slug)}
            />
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-border p-10 text-center text-muted-foreground">{labels.empty}</p>
      )}

      <FlavorDialog
        flavors={dialogList}
        index={openIndex >= 0 ? openIndex : null}
        onIndexChange={(next) => open(dialogList[next].slug)}
        onClose={close}
        locale={locale}
        labels={labels}
        contactsHref={contactsHref}
      />
    </>
  );
}
