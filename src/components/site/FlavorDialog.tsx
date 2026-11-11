"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRightIcon, ChevronLeftIcon, ChevronRightIcon, MapPinIcon, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { flavorCategoryLabels } from "@/features/catalog/mockData";
import type { Flavor } from "@/features/catalog/types";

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

const iconButton =
  "grid size-10 place-items-center rounded-full border border-border bg-card text-foreground transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/40 disabled:pointer-events-none disabled:opacity-40";

/**
 * Product details for one flavour: the studio photo on the left (on top on phones),
 * the full description, key facts and ingredients on the right, with previous / next
 * paging (buttons or ← →) and a link to the distributors. Built on the accessible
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
          className="max-h-[calc(100dvh-1.5rem)] gap-0 overflow-y-auto overscroll-contain rounded-[1.5rem] border-border bg-card p-0 shadow-2xl sm:max-w-4xl sm:rounded-[1.75rem] md:grid-cols-2 md:overflow-hidden"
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
          <div className="relative h-[40dvh] max-h-[26rem] overflow-hidden bg-[#070d12] md:h-auto md:max-h-none md:min-h-[32rem]">
            <Image
              key={flavor.slug}
              src={flavor.image}
              alt={`${siteConfig.brand} ${flavor.name} — ${flavor.subtitle[locale]}`}
              fill
              sizes="(min-width: 768px) 448px, 100vw"
              className="animate-in object-contain duration-500 fade-in zoom-in-[1.03] md:object-cover"
            />
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-1/2"
              style={{ background: `linear-gradient(to top, ${flavor.accent}66, transparent)` }}
            />
          </div>

          {/* Details */}
          <div key={flavor.slug} className="flex min-w-0 animate-in flex-col p-6 duration-500 fade-in slide-in-from-bottom-2 sm:p-8 md:max-h-[min(40rem,calc(100dvh-1.5rem))] md:overflow-y-auto">
            <div className="flex flex-wrap items-center gap-2 pr-12">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-semibold">
                <span aria-hidden className="size-2 rounded-full" style={{ backgroundColor: flavor.accent }} />
                {flavorCategoryLabels[flavor.category][locale]}
              </span>
              <span className="rounded-full border border-border bg-muted/60 px-2.5 py-1 text-xs font-semibold tabular-nums">
                {labels.volumeValue}
              </span>
            </div>

            <DialogTitle className="mt-4 font-heading text-2xl leading-tight font-bold tracking-tight text-balance sm:text-3xl">
              {flavor.name}
            </DialogTitle>
            <DialogDescription className="mt-1.5 text-sm font-semibold text-primary sm:text-base">{flavor.subtitle[locale]}</DialogDescription>

            <p className="mt-4 text-sm leading-relaxed text-muted-foreground sm:text-[15px]">{flavor.description[locale]}</p>

            <dl className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3">
                <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">{labels.category}</dt>
                <dd className="mt-1 text-sm font-bold">{flavorCategoryLabels[flavor.category][locale]}</dd>
              </div>
              <div className="rounded-2xl border border-border bg-muted/40 px-4 py-3">
                <dt className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">{labels.volume}</dt>
                <dd className="mt-1 text-sm font-bold tabular-nums">{labels.volumeValue}</dd>
              </div>
            </dl>

            <div className="mt-6 mb-7">
              <h3 className="text-[11px] font-semibold tracking-[0.12em] text-muted-foreground uppercase">{labels.ingredients}</h3>
              <ul className="mt-2.5 flex flex-wrap gap-1.5">
                {flavor.ingredients[locale]
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean)
                  .map((item) => (
                    <li key={item} className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium first-letter:uppercase">
                      {item}
                    </li>
                  ))}
              </ul>
            </div>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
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
