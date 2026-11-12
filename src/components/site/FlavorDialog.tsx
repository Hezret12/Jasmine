"use client";

import { useId, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, LayersIcon, MapPinIcon, MinusIcon, PackageIcon, PlusIcon, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { formatVolume } from "@/features/catalog/constants";
import { flavorCategoryLabels } from "@/features/catalog/mockData";
import type { Dimensions, Flavor, FlavorSize } from "@/features/catalog/types";

interface FlavorDialogProps {
  /** Flavours the visitor can page through (the list the card was opened from). */
  flavors: Flavor[];
  /** Index of the open flavour in `flavors`, or `null` when the dialog is closed. */
  index: number | null;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  locale: Locale;
  labels: Dictionary["catalog"];
  /** Contacts page (distributors) in the visitor's language. */
  contactsHref: string;
}

/**
 * Deterministic number format (no Intl locale data needed, identical on every runtime):
 * ru/tk group thousands with a thin space and use a decimal comma, en uses "1,344" / "6.4".
 */
function formatQuantity(value: number, locale: Locale) {
  const [whole, fraction] = String(Math.round(value * 100) / 100).split(".");
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, locale === "en" ? "," : " ");
  return fraction ? `${grouped}${locale === "en" ? "." : ","}${fraction}` : grouped;
}

/**
 * Collapsible section in the details column: a full-width row with a + / − icon (native
 * `<details>`: keyboard and screen-reader friendly, no script). Open by default so every figure
 * is in view; paging to another flavour opens them again.
 */
function Disclosure({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <details open className="group border-b border-border">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-md py-3 text-sm font-bold outline-none select-none hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 sm:text-[15px] [&::-webkit-details-marker]:hidden">
        {title}
        <span
          aria-hidden
          className="grid size-7 shrink-0 place-items-center rounded-full border border-border text-muted-foreground transition-colors group-hover:border-primary/50 group-hover:text-primary group-open:border-primary/40 group-open:bg-primary/10 group-open:text-primary"
        >
          <PlusIcon className="size-3.5 group-open:hidden" strokeWidth={2.5} />
          <MinusIcon className="hidden size-3.5 group-open:block" strokeWidth={2.5} />
        </span>
      </summary>
      <div className="pb-4">{children}</div>
    </details>
  );
}

/** "gara çaý, limon şiresi, şeker, suw" → "gara çaý, limon şiresi, şeker, suw." — one sentence, as on the label. */
function formatIngredients(text: string) {
  const items = text
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
  const sentence = items.join(", ");
  return /[.!]$/.test(sentence) ? sentence : `${sentence}.`;
}

interface WholesaleProps {
  sizes: FlavorSize[];
  selected: FlavorSize;
  onSelect: (size: FlavorSize) => void;
  locale: Locale;
  labels: Dictionary["catalog"]["logistics"];
}

/**
 * Wholesale / export figures: one row per bottle size ("0,5 l — 12 × 112"), then a compact spec
 * table for the selected size — block and pallet side by side: quantity, outer size, gross weight.
 */
function Wholesale({ sizes, selected, onSelect, locale, labels }: WholesaleProps) {
  const n = (value: number) => formatQuantity(value, locale);
  // Spec-sheet style: sizes are written without thousands separators (1200 × 800 × 1650).
  const dimensions = ({ length, width, height }: Dimensions) => `${length} × ${width} × ${height}`;
  const volume = formatVolume(selected.volumeMl, locale);

  const rows = [
    {
      label: labels.contents,
      pack: `${n(selected.unitsPerPack)} ${labels.bottles}`,
      pallet: (
        <>
          {n(selected.packsPerPallet)} {labels.packs}
          <span className="font-medium text-muted-foreground">
            {" · "}
            {n(selected.packsPerPallet * selected.unitsPerPack)} {labels.bottles}
          </span>
        </>
      ),
    },
    { label: `${labels.size}, ${labels.mm}`, pack: dimensions(selected.pack.size), pallet: dimensions(selected.pallet.size) },
    { label: `${labels.weight}, ${labels.kg}`, pack: n(selected.pack.weightKg), pallet: n(selected.pallet.weightKg) },
  ];
  const cell = "px-2.5 py-2 align-top sm:px-4";

  return (
    <>
      {sizes.length > 1 && (
        <>
          <p className="text-xs text-muted-foreground">{labels.caption}</p>
          <ul className="mt-2 mb-3 grid gap-1.5">
            {sizes.map((size) => {
              const active = size.volumeMl === selected.volumeMl;
              return (
                <li key={size.volumeMl}>
                  <button
                    type="button"
                    aria-pressed={active}
                    onClick={() => onSelect(size)}
                    className={cn(
                      "flex w-full items-center justify-between gap-4 rounded-xl border px-4 py-2 text-sm transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                      active ? "border-primary/50 bg-primary/10" : "border-border hover:border-primary/40",
                    )}
                  >
                    <span className="font-bold tabular-nums">{formatVolume(size.volumeMl, locale)}</span>
                    <span className={cn("font-semibold tabular-nums", active ? "text-primary" : "text-muted-foreground")}>
                      {n(size.unitsPerPack)} × {n(size.packsPerPallet)}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      <div className="overflow-hidden rounded-2xl border border-border" aria-live="polite">
        <table className="w-full text-left text-xs tabular-nums sm:text-[13px]">
          <caption className="sr-only">
            {labels.title} — {volume}
          </caption>
          <thead className="bg-muted/60 text-xs">
            <tr>
              <th scope="col" className={cn(cell, "font-bold text-muted-foreground")}>
                {volume}
              </th>
              <th scope="col" className={cn(cell, "font-bold")}>
                <span className="inline-flex items-center gap-1.5">
                  <PackageIcon aria-hidden className="size-3.5 text-primary" />
                  {labels.pack}
                </span>
              </th>
              <th scope="col" className={cn(cell, "font-bold")}>
                <span className="inline-flex items-center gap-1.5">
                  <LayersIcon aria-hidden className="size-3.5 text-primary" />
                  {labels.pallet}
                </span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((row) => (
              <tr key={row.label}>
                <th scope="row" className={cn(cell, "font-medium text-muted-foreground")}>
                  {row.label}
                </th>
                <td className={cn(cell, "font-semibold")}>{row.pack}</td>
                <td className={cn(cell, "font-semibold")}>{row.pallet}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">{labels.note}</p>
    </>
  );
}

const iconButton =
  "grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40";

/**
 * Product details for one flavour: the studio photo on the left (on top on phones); on the right
 * the category, name and description, the bottle sizes, nutrition figures, and collapsible
 * ingredients and wholesale packaging for the chosen size — with previous / next paging
 * (buttons or ← →) and a link to the distributors. Built on the accessible
 * Radix dialog: focus is trapped, Esc and the backdrop close it, page scroll is locked.
 */
export function FlavorDialog({ flavors, index, onIndexChange, onClose, locale, labels, contactsHref }: FlavorDialogProps) {
  const open = index !== null && flavors[index] !== undefined;
  // Keep showing the last flavour while the dialog animates out after closing.
  const [shown, setShown] = useState<{ flavor: Flavor; index: number } | null>(null);
  if (open && shown?.flavor !== flavors[index]) setShown({ flavor: flavors[index], index });
  const flavor = open ? flavors[index] : shown?.flavor;
  const position = open ? index : (shown?.index ?? 0);
  const total = flavors.length;
  const ids = useId();

  // Photo of the flavour shown — until it has loaded (or failed), the stage shows a loading indicator.
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const imageReady = flavor !== undefined && loadedImage === flavor.image;

  // Chosen bottle size; another flavour (paging) starts again from its smallest size.
  const [picked, setPicked] = useState<{ slug: string; volumeMl: number } | null>(null);
  const size = flavor
    ? (flavor.sizes.find((option) => picked?.slug === flavor.slug && option.volumeMl === picked.volumeMl) ?? flavor.sizes[0])
    : undefined;
  const pick = (option: FlavorSize) => flavor && setPicked({ slug: flavor.slug, volumeMl: option.volumeMl });

  const n = (value: number) => formatQuantity(value, locale);
  const nutrition = flavor?.nutrition;
  const stats = nutrition
    ? [
        { label: labels.nutrition.energy, value: n(nutrition.energyKcal), unit: "" },
        { label: labels.nutrition.carbs, value: n(nutrition.carbsG), unit: labels.nutrition.g },
        nutrition.caffeineMgL === null
          ? { label: labels.nutrition.caffeineFree, value: "0", unit: labels.nutrition.mgL }
          : { label: labels.nutrition.caffeine, value: `≤${n(nutrition.caffeineMgL)}`, unit: labels.nutrition.mgL },
      ]
    : [];

  const go = (step: number) => {
    if (!open || total < 2) return;
    onIndexChange((index + step + total) % total);
  };

  return (
    <Dialog open={open} onOpenChange={(next) => !next && onClose()}>
      {flavor && (
        <DialogContent
          showCloseButton={false}
          // Focus the dialog itself (not the first button), so ← / → page right away and screen readers start at the title.
          onOpenAutoFocus={(event) => {
            event.preventDefault();
            (event.currentTarget as HTMLElement | null)?.focus();
          }}
          // On close, return focus to the card of the flavour last shown (it may differ from the one clicked).
          onCloseAutoFocus={(event) => {
            const card = document.getElementById(flavor.slug)?.querySelector<HTMLButtonElement>("button[aria-haspopup]");
            if (!card) return;
            event.preventDefault();
            card.focus();
          }}
          onKeyDown={(event) => {
            if (event.key === "ArrowRight") go(1);
            if (event.key === "ArrowLeft") go(-1);
          }}
          style={{ "--accent": flavor.accent } as React.CSSProperties}
          className="max-h-[calc(100dvh-1.5rem)] gap-0 overflow-y-auto overscroll-contain rounded-[1.5rem] border-border bg-card p-0 shadow-2xl sm:max-w-6xl sm:rounded-[1.75rem] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:overflow-hidden"
        >
          {/* Close button on a zero-height sticky row, so it stays in reach while the dialog scrolls on phones. */}
          <div className="sticky top-0 z-10 col-span-full flex h-0 justify-end">
            <DialogPrimitive.Close
              aria-label={labels.close}
              className={cn(iconButton, "mt-3 mr-3 shrink-0 bg-card/90 shadow-md backdrop-blur-md sm:mt-4 sm:mr-4")}
            >
              <XIcon aria-hidden className="size-5" />
            </DialogPrimitive.Close>
          </div>

          {/* Photo stage — the studio shots are on black, so it stays dark in both themes. */}
          <div className="relative h-[38dvh] max-h-[24rem] overflow-hidden bg-[#070d12] md:h-auto md:max-h-none md:min-h-[34rem]">
            {!imageReady && (
              <div role="status" className="absolute inset-0 grid place-items-center">
                {/* Soft glow in the flavour colour, so the stage is not a flat empty box. */}
                <div
                  aria-hidden
                  className="absolute inset-0 motion-safe:animate-pulse"
                  style={{ background: `radial-gradient(circle at 50% 45%, ${flavor.accent}33, transparent 60%)` }}
                />
                <div className="relative flex flex-col items-center gap-3">
                  <span aria-hidden className="relative block size-11">
                    <span className="absolute inset-0 rounded-full border-[3px] border-white/10" />
                    <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-[#41C7C7] motion-safe:animate-spin" />
                  </span>
                  <span className="text-xs font-semibold tracking-wide text-white/70">{labels.loadingPhoto}</span>
                </div>
              </div>
            )}
            <Image
              key={flavor.slug}
              src={flavor.image}
              alt={`${siteConfig.brand} ${flavor.name} — ${flavor.subtitle[locale]}`}
              fill
              sizes="(min-width: 1152px) 480px, (min-width: 768px) 42vw, 100vw"
              onLoad={() => setLoadedImage(flavor.image)}
              onError={() => setLoadedImage(flavor.image)}
              className={cn(
                "object-contain transition-[opacity,scale] duration-500 ease-out md:object-cover",
                imageReady ? "scale-100 opacity-100" : "scale-[1.03] opacity-0",
              )}
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2"
              style={{ background: `linear-gradient(to top, ${flavor.accent}66, transparent)` }}
            />
          </div>

          {/* Details: the content scrolls, the footer (paging, where to buy) stays in place. */}
          <div key={flavor.slug} className="flex min-w-0 animate-in flex-col duration-500 fade-in slide-in-from-bottom-2 md:max-h-[calc(100dvh-1.5rem)]">
            <div className="min-h-0 flex-1 px-6 pt-6 pb-1 sm:px-9 md:overflow-y-auto">
              <p className="flex items-center gap-2 pr-12 text-xs font-bold tracking-[0.14em] text-muted-foreground uppercase">
                <span aria-hidden className="size-2 shrink-0 rounded-full" style={{ backgroundColor: flavor.accent }} />
                {flavorCategoryLabels[flavor.category][locale]}
              </p>

              <DialogTitle className="mt-2 font-heading text-3xl leading-[1.1] font-bold tracking-tight text-balance sm:text-[2.25rem]">
                {flavor.name}
              </DialogTitle>
              <DialogDescription className="mt-3 max-w-prose text-sm leading-relaxed sm:text-[15px]">{flavor.description[locale]}</DialogDescription>

              {/* Volumes — choosing one updates the wholesale figures below. */}
              {size && (
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2.5">
                  <p id={`${ids}-volume`} className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">
                    {labels.volume}
                  </p>
                  <div role="group" aria-labelledby={`${ids}-volume`} className="flex flex-wrap gap-2">
                    {flavor.sizes.map((option) => {
                      const active = option.volumeMl === size.volumeMl;
                      return (
                        <button
                          key={option.volumeMl}
                          type="button"
                          aria-pressed={active}
                          onClick={() => pick(option)}
                          className={cn(
                            "h-9 rounded-full border px-4 text-sm font-bold tabular-nums transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
                            active ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary/50 hover:text-primary",
                          )}
                        >
                          {formatVolume(option.volumeMl, locale)}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Nutrition, as on the label — one panel split into three figures. */}
              <dl aria-label={labels.nutrition.title} className="mt-4 grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-muted/40">
                {stats.map((stat) => (
                  <div key={stat.label} className="flex flex-col px-3 py-3 sm:px-5">
                    <dt className="order-2 mt-1 text-[11px] leading-snug text-muted-foreground sm:text-xs">
                      {/* Keep "100 ml" together when the label wraps. */}
                      {stat.label.replace(/ (?=ml|мл)/, " ")}
                    </dt>
                    <dd className="order-1 font-heading text-lg leading-tight font-bold whitespace-nowrap tabular-nums sm:text-[1.375rem]">
                      {stat.value}
                      {stat.unit && <span className="ml-1 text-xs font-semibold text-muted-foreground sm:text-sm">{stat.unit}</span>}
                    </dd>
                  </div>
                ))}
              </dl>

              <div className="mt-4 mb-2 border-t border-border">
                <Disclosure title={labels.ingredients}>
                  <p className="text-sm leading-relaxed text-muted-foreground first-letter:uppercase sm:text-[15px]">
                    {formatIngredients(flavor.ingredients[locale])}
                  </p>
                </Disclosure>
                {size && (
                  <Disclosure title={labels.logistics.wholesale}>
                    <Wholesale sizes={flavor.sizes} selected={size} onSelect={pick} locale={locale} labels={labels.logistics} />
                  </Disclosure>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-card px-6 py-3 sm:px-9">
              {total > 1 ? (
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => go(-1)} aria-label={labels.previous} className={iconButton}>
                    <ChevronLeftIcon aria-hidden className="size-5" />
                  </button>
                  <span className="min-w-12 text-center text-xs font-semibold text-muted-foreground tabular-nums">
                    {labels.position.replace("{current}", String(position + 1)).replace("{total}", String(total))}
                  </span>
                  <button type="button" onClick={() => go(1)} aria-label={labels.next} className={iconButton}>
                    <ChevronRightIcon aria-hidden className="size-5" />
                  </button>
                </div>
              ) : (
                <span />
              )}
              <Link
                href={contactsHref}
                className="group inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-primary-foreground shadow-md shadow-primary/20 transition-[gap,background-color] outline-none hover:gap-3 hover:bg-primary/90 focus-visible:ring-[3px] focus-visible:ring-ring/40"
              >
                <MapPinIcon aria-hidden className="size-4" />
                {labels.whereToBuy}
                <ArrowRightIcon aria-hidden className="size-4" />
              </Link>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
