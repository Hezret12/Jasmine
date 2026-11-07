import Image from "next/image";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { flavorCategoryLabels } from "@/features/catalog/mockData";
import type { Flavor } from "@/features/catalog/types";

interface FlavorCardProps {
  flavor: Flavor;
  locale: Locale;
  labels: Dictionary["catalog"];
  index?: number;
  /** Heading level — `h2` when the card sits directly under the page title. */
  headingLevel?: "h2" | "h3";
  /** Load the photo eagerly — set for cards visible without scrolling (they are the page's LCP). */
  priority?: boolean;
  /**
   * Entrance animation. `reveal` (default) fades in on scroll; `enter` animates on mount —
   * use it for cards rendered on the client after load (e.g. after filtering), which the
   * scroll observer never sees.
   */
  entrance?: "reveal" | "enter";
}

/** Catalog card for one flavour. Render inside a list. */
export function FlavorCard({
  flavor,
  locale,
  labels,
  index = 0,
  headingLevel: Heading = "h3",
  priority = false,
  entrance = "reveal",
}: FlavorCardProps) {
  const category = flavorCategoryLabels[flavor.category][locale];
  const ingredients = flavor.ingredients[locale]
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

  return (
    <li
      id={flavor.slug}
      style={{ "--i": index % 3, "--accent": flavor.accent } as React.CSSProperties}
      className={cn(
        "group scroll-mt-28",
        entrance === "reveal" ? "reveal" : "animate-in duration-500 fill-mode-both fade-in slide-in-from-bottom-4 [animation-delay:calc(var(--i)*70ms)]",
      )}
    >
      <article className="relative flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card shadow-card transition-[translate,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1.5 hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] hover:shadow-xl">
        {/* Product stage — the photos are studio shots on black, so the frame stays dark in both themes. */}
        <div className="relative aspect-[4/5] overflow-hidden bg-[#070d12]">
          <Image
            src={flavor.image}
            alt={`${siteConfig.brand} ${flavor.name} — ${flavor.subtitle[locale]}`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 395px, (min-width: 1024px) 31vw, (min-width: 640px) 48vw, 100vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {/* Flavour-coloured glow rising from the base of the bottle. */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-2/5 opacity-60 transition-opacity duration-500 group-hover:opacity-90"
            style={{ background: `linear-gradient(to top, ${flavor.accent}55, transparent)` }}
          />

          <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white backdrop-blur-md">
              <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: flavor.accent }} />
              {category}
            </span>
            <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-white tabular-nums backdrop-blur-md">
              <span className="sr-only">{labels.volume}: </span>
              {labels.volumeValue}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <Heading className="font-heading text-xl leading-tight font-bold tracking-tight">{flavor.name}</Heading>
          <p className="mt-1.5 text-sm font-medium text-primary">{flavor.subtitle[locale]}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{flavor.description[locale]}</p>

          <dl className="mt-auto pt-5">
            <div className="border-t border-border pt-4">
              <dt className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{labels.ingredients}</dt>
              <dd className="mt-2.5">
                <ul className="flex flex-wrap gap-1.5">
                  {ingredients.map((ingredient) => (
                    <li
                      key={ingredient}
                      className="rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-medium text-foreground/80 first-letter:uppercase"
                    >
                      {ingredient}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          </dl>
        </div>

        {/* Flavour-coloured underline that draws in on hover. */}
        <span
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-500 ease-out group-hover:scale-x-100"
          style={{ backgroundColor: flavor.accent }}
        />
      </article>
    </li>
  );
}
