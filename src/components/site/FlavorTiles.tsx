import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { flavorCategoryLabels } from "@/features/catalog/mockData";
import type { Flavor } from "@/features/catalog/types";

interface FlavorTilesProps {
  /** Every published flavour; the first `limit` are shown. */
  flavors: Flavor[];
  /** Grid slots (default 8 = two rows of four). */
  limit?: number;
  locale: Locale;
  catalogHref: string;
  labels: Dictionary["catalog"];
  showcase: Dictionary["showcase"];
}

/**
 * Home-page flavour line-up: a static grid of immersive product tiles (server
 * rendered, no client JS) followed by a link to the full catalog. Each tile is
 * the dark studio stage — bottle on top, flavour-coloured light rising from the
 * base, the copy on black.
 */
export function FlavorTiles({ flavors, limit = 8, locale, catalogHref, labels, showcase }: FlavorTilesProps) {
  const total = flavors.length;
  // Leave the last slot for the "see all" tile whenever the line-up does not fill the grid exactly.
  const showTile = total < limit;
  const shown = flavors.slice(0, showTile ? total : limit);

  return (
    <>
      <ul aria-label={showcase.listLabel} className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
        {shown.map((flavor, index) => (
          <li key={flavor.slug} style={{ "--i": index } as React.CSSProperties} className="reveal">
            <Link
              href={`${catalogHref}#${flavor.slug}`}
              className="group relative isolate flex aspect-[3/4.4] flex-col overflow-hidden rounded-[1.25rem] bg-[#05090c] text-white shadow-lg ring-1 ring-black/5 transition-[translate,box-shadow] duration-500 ease-out outline-none hover:-translate-y-1.5 hover:shadow-2xl focus-visible:ring-[3px] focus-visible:ring-ring/60 sm:rounded-[1.75rem] dark:ring-white/10"
            >
              <div className="absolute inset-x-0 top-0 -z-10 h-[78%]">
                <Image
                  src={flavor.image}
                  alt={`${siteConfig.brand} ${flavor.name} — ${flavor.subtitle[locale]}`}
                  fill
                  sizes="(min-width: 1280px) 290px, (min-width: 1024px) 23vw, 50vw"
                  className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.06]"
                />
                <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#05090c] to-transparent" />
              </div>
              {/* Flavour-coloured light rising from the base. */}
              <div
                aria-hidden
                className="absolute inset-0 -z-10 opacity-60 transition-opacity duration-700 group-hover:opacity-100"
                style={{ background: `radial-gradient(110% 55% at 50% 100%, ${flavor.accent}59, transparent 65%)` }}
              />

              <div className="flex items-center justify-between gap-2 p-3.5 text-[9px] font-bold tracking-[0.16em] text-white/75 uppercase sm:p-5 sm:text-[10px] sm:tracking-[0.2em]">
                <span className="inline-flex min-w-0 items-center gap-1.5 sm:gap-2">
                  <span aria-hidden className="size-1.5 shrink-0 rounded-full" style={{ backgroundColor: flavor.accent }} />
                  <span className="truncate">{flavorCategoryLabels[flavor.category][locale]}</span>
                </span>
                <span className="shrink-0 tabular-nums">{labels.volumeValue}</span>
              </div>

              <div className="mt-auto p-4 pt-0 sm:p-6 sm:pt-0">
                <h3 className="text-[15px] leading-tight font-bold break-words hyphens-auto text-white sm:text-xl lg:text-2xl">{flavor.name}</h3>
                <p className="mt-1 line-clamp-2 text-xs leading-snug text-white/65 sm:mt-1.5 sm:text-sm">{flavor.subtitle[locale]}</p>
                <span className="mt-4 hidden items-center gap-2 text-sm font-semibold text-[#5fd4d4] transition-[opacity,translate] duration-500 ease-out sm:inline-flex lg:translate-y-2 lg:opacity-0 lg:group-hover:translate-y-0 lg:group-hover:opacity-100 lg:group-focus-visible:translate-y-0 lg:group-focus-visible:opacity-100">
                  {showcase.details}
                  <ArrowRightIcon aria-hidden className="size-4 transition-transform duration-300 group-hover:translate-x-1" />
                </span>
              </div>

              {/* Flavour-coloured line that draws in along the base on hover. */}
              <span
                aria-hidden
                className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-0 transition-transform duration-700 ease-out group-hover:scale-x-100"
                style={{ backgroundColor: flavor.accent }}
              />
            </Link>
          </li>
        ))}

        {showTile && (
          <li style={{ "--i": shown.length } as React.CSSProperties} className="reveal">
            <Link
              href={catalogHref}
              className="group relative isolate flex aspect-[3/4.4] flex-col justify-between overflow-hidden rounded-[1.25rem] bg-gradient-to-br from-[#0f3a4c] via-[#0b2734] to-[#071821] p-4 text-white shadow-lg ring-1 ring-black/5 transition-[translate,box-shadow] duration-500 ease-out outline-none hover:-translate-y-1.5 hover:shadow-2xl focus-visible:ring-[3px] focus-visible:ring-ring/60 sm:rounded-[1.75rem] sm:p-6 dark:ring-white/10"
            >
              <div aria-hidden className="absolute -right-16 -bottom-16 -z-10 size-56 rounded-full bg-[#46c8c8]/25 blur-3xl transition-opacity duration-700 group-hover:opacity-100 sm:opacity-70" />
              <p className="text-[9px] font-bold tracking-[0.16em] text-[#5fd4d4] uppercase sm:text-[10px] sm:tracking-[0.2em]">{showcase.eyebrow}</p>
              <div>
                <p className="font-heading text-6xl leading-none font-bold text-[#5fd4d4] tabular-nums sm:text-7xl lg:text-8xl">{total}</p>
                <p className="mt-3 text-base leading-tight font-bold sm:text-xl lg:text-2xl">{showcase.viewAll}</p>
                <p className="mt-1 text-xs text-white/65 sm:text-sm">{showcase.allSubtitle}</p>
                <span className="mt-5 grid size-11 place-items-center rounded-full bg-[#46c8c8] text-[#0b2230] transition-transform duration-300 group-hover:translate-x-1.5 sm:size-12">
                  <ArrowRightIcon aria-hidden className="size-5" />
                </span>
              </div>
            </Link>
          </li>
        )}
      </ul>

      {total > limit && (
        <div className="reveal mt-10 flex justify-center">
          <Link
            href={catalogHref}
            className="group inline-flex h-12 items-center gap-3 rounded-full border border-border bg-card px-6 text-sm font-bold shadow-card transition-[border-color,box-shadow,gap] duration-300 outline-none hover:gap-4 hover:border-primary hover:shadow-md focus-visible:ring-[3px] focus-visible:ring-ring/40"
          >
            {showcase.viewAll}
            <span className="grid min-w-6 place-items-center rounded-full bg-primary/10 px-1.5 py-0.5 text-xs text-primary tabular-nums">{total}</span>
            <ArrowRightIcon aria-hidden className="size-4 text-primary" />
          </Link>
        </div>
      )}
    </>
  );
}
