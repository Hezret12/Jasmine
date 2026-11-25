"use client";

import { useState } from "react";
import Image from "next/image";
import {
  BadgeCheckIcon,
  ChevronDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  DownloadIcon,
  ExpandIcon,
  ExternalLinkIcon,
  XIcon,
} from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { LoadingBadge } from "@/components/shared/LoadingBadge";
import { PdfPages } from "@/components/shared/PdfPages";
import { CertificateThumb } from "@/features/certificates/components/CertificateThumb";
import type { Certificate } from "@/features/certificates/types";
import { formatNewsDate } from "@/features/news/utils";

interface CertificateShowcaseProps {
  certificates: Certificate[];
  locale: Locale;
  labels: Dictionary["certificates"];
}

/** From tablet up, more than this many cards collapse behind an "All certificates" button. */
const COLLAPSED_COUNT = 6;

const actionClass =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 [&_svg]:size-4";

/**
 * Certificate cards (the document as a sheet of paper) that open the document itself.
 * Phones get one swipeable row (the next card peeks in), so any number of certificates
 * takes the height of a single card. From tablet up the cards wrap two / three per row,
 * a short last row is centred, and past six the rest wait behind "All certificates".
 */
export function CertificateShowcase({ certificates, locale, labels }: CertificateShowcaseProps) {
  const [open, setOpen] = useState<number | null>(null);
  const [expanded, setExpanded] = useState(false);
  // Scan shown in the viewer — until it has loaded (or failed), a loading badge covers the stage.
  const [loadedImage, setLoadedImage] = useState<string | null>(null);
  const count = certificates.length;
  const collapsible = count > COLLAPSED_COUNT;
  const current = open === null ? null : certificates[open];
  const go = (step: number) => setOpen((index) => (index === null ? index : (index + step + count) % count));
  const validUntil = (certificate: Certificate) =>
    certificate.expiresAt ? `${labels.validUntil} ${formatNewsDate(certificate.expiresAt, locale)}` : labels.noExpiry;

  return (
    <>
      <ul
        aria-label={labels.title}
        // One reveal for the whole row: per-card reveals would keep the peeking (off-screen) card on a phone hidden.
        className="reveal -mx-5 mt-10 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 py-2 [scrollbar-width:none] sm:mx-0 sm:mt-12 sm:flex-wrap sm:justify-center sm:overflow-visible sm:px-0 sm:py-0 lg:gap-5 [&::-webkit-scrollbar]:hidden"
      >
        {certificates.map((certificate, index) => (
          <li
            key={certificate.id}
            className={cn(
              "w-[82%] max-w-sm shrink-0 snap-start sm:w-[calc((100%-1rem)/2)] sm:max-w-none lg:w-[calc((100%-2.5rem)/3)]",
              collapsible && !expanded && index >= COLLAPSED_COUNT && "sm:hidden",
            )}
          >
            <button
              type="button"
              onClick={() => setOpen(index)}
              aria-label={`${labels.open}: ${certificate.code} — ${certificate.name[locale]}`}
              className="group relative flex h-full w-full flex-col overflow-hidden rounded-[1.75rem] border border-border bg-card text-left shadow-card transition-[translate,box-shadow,border-color] duration-500 outline-none hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {/* The document on a tinted "desk". */}
              <span className="relative grid aspect-[4/3] place-items-center overflow-hidden bg-gradient-to-br from-primary/15 via-muted to-primary/5">
                <span aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgb(255_255_255/0.35),transparent_60%)]" />
                <CertificateThumb
                  file={certificate.file}
                  sizes="(min-width: 1024px) 220px, (min-width: 640px) 34vw, 60vw"
                  alt={`${certificate.code} — ${certificate.name[locale]}`}
                  className="h-[84%] w-auto rotate-[-1.5deg] shadow-xl transition-transform duration-500 group-hover:scale-[1.04] group-hover:rotate-0"
                />
                <span className="absolute top-4 left-4 inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground shadow-md">
                  <BadgeCheckIcon aria-hidden className="size-3.5" />
                  {certificate.code}
                </span>
                <span
                  aria-hidden
                  className="absolute right-4 bottom-4 grid size-9 place-items-center rounded-full bg-card/90 text-primary opacity-0 shadow-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <ExpandIcon className="size-4" />
                </span>
              </span>
              <span className="flex flex-1 flex-col p-6">
                <span className="font-heading text-lg leading-snug font-bold text-balance">{certificate.name[locale]}</span>
                <span className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{certificate.description[locale]}</span>
                <span className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-1 pt-5 text-xs font-semibold text-muted-foreground">
                  <span className="font-mono">
                    {labels.number} {certificate.number}
                  </span>
                  <span aria-hidden className="size-1 rounded-full bg-border" />
                  <span className="text-primary">{validUntil(certificate)}</span>
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>

      {collapsible && (
        <div className="mt-8 hidden justify-center sm:flex">
          <button
            type="button"
            onClick={() => setExpanded((value) => !value)}
            aria-expanded={expanded}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-bold shadow-xs transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
          >
            {expanded ? labels.showLess : `${labels.showAll} (${count})`}
            <ChevronDownIcon aria-hidden className={cn("size-4 transition-transform", expanded && "rotate-180")} />
          </button>
        </div>
      )}

      <Dialog open={current !== null} onOpenChange={(value) => !value && setOpen(null)}>
        {current && (
          <DialogContent
            showCloseButton={false}
            onKeyDown={(event) => {
              if (count < 2) return;
              if (event.key === "ArrowLeft") go(-1);
              if (event.key === "ArrowRight") go(1);
            }}
            className="grid max-h-[94dvh] w-[calc(100%-1.5rem)] max-w-5xl gap-0 overflow-y-auto rounded-[1.75rem] p-0 sm:max-w-5xl md:h-[min(92dvh,52rem)] md:grid-cols-[minmax(0,1fr)_21rem] md:overflow-hidden"
          >
            {/* Document */}
            <div className="relative h-[52dvh] min-h-0 bg-muted md:h-full">
              {current.file.kind === "pdf" ? (
                // Rendered as page images (not the browser's PDF viewer), so it looks like a scan and works on phones.
                <div className="absolute inset-4 sm:inset-6">
                  <PdfPages
                    url={current.file.url}
                    title={`${current.code} — ${current.name[locale]}`}
                    previewUrl={current.file.previewUrl}
                    loadingLabel={labels.loading}
                    fallback={
                      <a href={current.file.url} target="_blank" rel="noreferrer" className="font-semibold text-primary underline-offset-2 hover:underline">
                        {labels.openFile}
                      </a>
                    }
                  />
                </div>
              ) : (
                <>
                  {loadedImage !== current.file.url && (
                    <div className="absolute inset-0 grid place-items-center">
                      <LoadingBadge label={labels.loading} />
                    </div>
                  )}
                  <Image
                    key={current.file.url}
                    src={current.file.url}
                    alt={`${current.code} — ${current.name[locale]}`}
                    fill
                    sizes="(min-width: 768px) 680px, 100vw"
                    onLoad={() => setLoadedImage(current.file.url)}
                    onError={() => setLoadedImage(current.file.url)}
                    className={cn(
                      "object-contain p-4 transition-opacity duration-300 sm:p-6",
                      loadedImage === current.file.url ? "opacity-100" : "opacity-0",
                    )}
                  />
                </>
              )}
            </div>

            {/* Details */}
            <div className="flex min-h-0 flex-col border-t border-border p-6 md:overflow-y-auto md:border-t-0 md:border-l md:p-7">
              <div className="flex items-start justify-between gap-3">
                <p className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                  <BadgeCheckIcon aria-hidden className="size-3.5" />
                  {current.code}
                </p>
                <DialogPrimitive.Close className="-mt-1 -mr-1 grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition-colors outline-none hover:bg-muted hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50">
                  <XIcon aria-hidden className="size-5" />
                  <span className="sr-only">{labels.close}</span>
                </DialogPrimitive.Close>
              </div>
              <DialogTitle className="mt-4 font-heading text-xl leading-snug font-bold text-balance">{current.name[locale]}</DialogTitle>
              <DialogDescription className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {current.description[locale]}
              </DialogDescription>

              <dl className="mt-6 grid gap-3 border-t border-border pt-5 text-sm">
                <div>
                  <dt className="text-xs text-muted-foreground">{labels.issuer}</dt>
                  <dd className="font-semibold">{current.issuer}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{labels.number}</dt>
                  <dd className="font-mono font-semibold">{current.number}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">{labels.validUntil}</dt>
                  <dd className="font-semibold">{current.expiresAt ? formatNewsDate(current.expiresAt, locale) : labels.noExpiry}</dd>
                </div>
              </dl>

              <div className="mt-6 grid gap-2 md:mt-auto md:pt-6">
                {current.file.kind === "pdf" && <p className="text-xs text-muted-foreground">{labels.pdfHint}</p>}
                <a href={current.file.url} target="_blank" rel="noreferrer" className={cn(actionClass, "bg-primary text-primary-foreground hover:bg-primary/90")}>
                  <ExternalLinkIcon aria-hidden />
                  {labels.openFile}
                </a>
                <a href={current.file.url} download={current.file.name} className={cn(actionClass, "border border-border hover:border-primary/50 hover:text-primary")}>
                  <DownloadIcon aria-hidden />
                  {labels.download}
                </a>
                {count > 1 && (
                  <div className="mt-2 flex items-center justify-between gap-2 border-t border-border pt-4">
                    <button
                      type="button"
                      onClick={() => go(-1)}
                      className="grid size-10 place-items-center rounded-full border border-border transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      <ChevronLeftIcon aria-hidden className="size-5" />
                      <span className="sr-only">{labels.previous}</span>
                    </button>
                    <span className="text-sm font-semibold text-muted-foreground tabular-nums" aria-live="polite">
                      {(open ?? 0) + 1} / {count}
                    </span>
                    <button
                      type="button"
                      onClick={() => go(1)}
                      className="grid size-10 place-items-center rounded-full border border-border transition-colors outline-none hover:border-primary/50 hover:text-primary focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      <ChevronRightIcon aria-hidden className="size-5" />
                      <span className="sr-only">{labels.next}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
