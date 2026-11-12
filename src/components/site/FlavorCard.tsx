import Image from "next/image";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { formatVolumeRange } from "@/features/catalog/constants";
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
  /** Opens the product details. The whole card is the click target (a stretched button on the name). */
  onOpen: () => void;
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
  onOpen,
}: FlavorCardProps) {
  const category = flavorCategoryLabels[flavor.category][locale];

  return (
    <li
      id={flavor.slug}
      style={{ "--i": index % 4, "--accent": flavor.accent } as React.CSSProperties}
      className={cn(
        "group scroll-mt-28",
        entrance === "reveal" ? "reveal" : "animate-in duration-500 fill-mode-both fade-in slide-in-from-bottom-4 [animation-delay:calc(var(--i)*70ms)]",
      )}
    >
      <article className="relative flex h-full cursor-pointer flex-col overflow-hidden rounded-[1.25rem] border border-border bg-card shadow-card transition-[translate,box-shadow,border-color] duration-500 ease-out hover:-translate-y-1 hover:border-[color-mix(in_srgb,var(--accent)_45%,var(--border))] hover:shadow-xl has-[button:focus-visible]:ring-[3px] has-[button:focus-visible]:ring-ring/40 sm:rounded-[1.5rem]">
        {/* Product stage — the photos are studio shots on black, so the frame stays dark in both themes. */}
        <div className="relative aspect-square overflow-hidden bg-[#070d12]">
          <Image
            src={flavor.image}
            alt={`${siteConfig.brand} ${flavor.name} — ${flavor.subtitle[locale]}`}
            fill
            priority={priority}
            sizes="(min-width: 1280px) 290px, (min-width: 1024px) 31vw, 50vw"
            className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
          />
          {/* Flavour-coloured glow rising from the base of the bottle. */}
          <div
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-2/5 opacity-60 transition-opacity duration-500 group-hover:opacity-90"
            style={{ background: `linear-gradient(to top, ${flavor.accent}55, transparent)` }}
          />

          <div className="absolute inset-x-2.5 top-2.5 flex items-start justify-between gap-1.5 sm:inset-x-3.5 sm:top-3.5">
            <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[11px]">
              <span aria-hidden className="size-1.5 shrink-0 rounded-full sm:size-2" style={{ backgroundColor: flavor.accent }} />
              <span className="truncate">{category}</span>
            </span>
            <span className="shrink-0 rounded-full border border-white/15 bg-black/45 px-2 py-0.5 text-[10px] font-semibold tracking-wide text-white tabular-nums backdrop-blur-md sm:px-2.5 sm:py-1 sm:text-[11px]">
              <span className="sr-only">{labels.volume}: </span>
              {formatVolumeRange(flavor.sizes, locale)}
            </span>
          </div>
        </div>

        <div className="flex flex-1 flex-col p-3.5 sm:p-5">
          <Heading className="font-heading text-[15px] leading-tight font-bold tracking-tight break-words hyphens-auto sm:text-lg">
            {/* Stretched over the whole card (after:inset-0), so a click anywhere opens the details. */}
            <button
              type="button"
              onClick={onOpen}
              aria-haspopup="dialog"
              className="text-left outline-none after:absolute after:inset-0 after:content-['']"
            >
              {flavor.name}
            </button>
          </Heading>
          <p className="mt-2.5 line-clamp-3 text-xs leading-relaxed text-muted-foreground sm:mt-3 sm:text-sm">{flavor.description[locale]}</p>
          <span
            aria-hidden
            className="mt-auto inline-flex items-center gap-1.5 pt-3 text-xs font-bold text-primary transition-[gap] duration-300 group-hover:gap-2.5 sm:pt-4 sm:text-sm"
          >
            {labels.details}
            <ArrowRightIcon className="size-3.5 sm:size-4" />
          </span>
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
