"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { ChevronLeftIcon, ChevronRightIcon, ExpandIcon, XIcon } from "lucide-react";
import { Dialog as DialogPrimitive } from "radix-ui";

import { cn } from "@/lib/utils";
import type { Dictionary } from "@/i18n";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";

interface NewsGalleryProps {
  images: string[];
  /** Article title, used for the photos' alt text. */
  title: string;
  labels: Dictionary["news"];
  className?: string;
}

const navButton =
  "grid size-11 place-items-center rounded-full bg-white/10 text-white ring-1 ring-white/20 backdrop-blur-md transition-colors outline-none hover:bg-white/20 focus-visible:ring-[3px] focus-visible:ring-white/60 disabled:opacity-30 [&_svg]:size-5";

/**
 * Article photos below the text: a two-column grid (an odd count opens with one wide
 * photo) that opens a full-screen viewer with previous / next, arrow keys and swipe.
 */
export function NewsGallery({ images, title, labels, className }: NewsGalleryProps) {
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  if (images.length === 0) return null;

  const count = images.length;
  const alt = (index: number) => `${title} — ${labels.photo} ${index + 1}`;
  const go = (step: number) => setOpen((current) => (current === null ? current : (current + step + count) % count));

  return (
    <section aria-labelledby="article-gallery" className={className}>
      <div className="flex items-center gap-4">
        <h2 id="article-gallery" className="font-heading text-xl font-bold tracking-tight">
          {labels.gallery}
        </h2>
        <span aria-hidden className="h-px flex-1 bg-border" />
        <span className="text-sm text-muted-foreground tabular-nums">{count}</span>
      </div>

      <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4">
        {images.map((src, index) => {
          const wide = count % 2 === 1 && index === 0;
          return (
            <li key={src} className={cn(wide && "col-span-2")}>
              <button
                type="button"
                onClick={() => setOpen(index)}
                className={cn(
                  "group relative block w-full overflow-hidden rounded-2xl bg-muted shadow-card outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
                  wide ? "aspect-[16/9]" : "aspect-[4/3]",
                )}
              >
                <Image
                  src={src}
                  alt={alt(index)}
                  fill
                  sizes={wide ? "(min-width: 1024px) 680px, 100vw" : "(min-width: 1024px) 340px, 50vw"}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
                <span
                  aria-hidden
                  className="absolute right-3 bottom-3 grid size-9 place-items-center rounded-full bg-black/40 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  <ExpandIcon className="size-4" />
                </span>
                <span className="sr-only">{labels.openPhoto}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <Dialog open={open !== null} onOpenChange={(value) => !value && setOpen(null)}>
        <DialogContent
          showCloseButton={false}
          aria-describedby={undefined}
          onKeyDown={(event) => {
            if (event.key === "ArrowLeft") go(-1);
            if (event.key === "ArrowRight") go(1);
          }}
          onTouchStart={(event) => (touchX.current = event.touches[0]?.clientX ?? null)}
          onTouchEnd={(event) => {
            const start = touchX.current;
            const end = event.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start !== null && end !== undefined && Math.abs(end - start) > 50) go(end < start ? 1 : -1);
          }}
          className="flex h-dvh max-h-none w-screen max-w-none flex-col gap-0 rounded-none border-0 bg-black/95 p-0 text-white sm:max-w-none"
        >
          <DialogTitle className="sr-only">
            {title} — {labels.gallery}
          </DialogTitle>
          <div className="flex items-center justify-between gap-4 p-3 sm:p-5">
            <p className="text-sm font-semibold text-white/80 tabular-nums" aria-live="polite">
              {(open ?? 0) + 1} / {count}
            </p>
            <DialogPrimitive.Close className={navButton}>
              <XIcon aria-hidden />
              <span className="sr-only">{labels.closeGallery}</span>
            </DialogPrimitive.Close>
          </div>

          <div className="relative min-h-0 flex-1">
            {open !== null && (
              <Image
                key={images[open]}
                src={images[open]}
                alt={alt(open)}
                fill
                sizes="100vw"
                className="animate-in object-contain duration-300 fade-in"
              />
            )}
          </div>

          {count > 1 && (
            <div className="flex items-center justify-center gap-4 p-3 sm:absolute sm:inset-x-5 sm:top-1/2 sm:-translate-y-1/2 sm:justify-between sm:p-0">
              <button type="button" onClick={() => go(-1)} className={navButton}>
                <ChevronLeftIcon aria-hidden />
                <span className="sr-only">{labels.prevPhoto}</span>
              </button>
              <button type="button" onClick={() => go(1)} className={navButton}>
                <ChevronRightIcon aria-hidden />
                <span className="sr-only">{labels.nextPhoto}</span>
              </button>
            </div>
          )}

          {count > 1 && (
            <ul className="flex justify-center gap-2 overflow-x-auto p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-5">
              {images.map((src, index) => (
                <li key={src} className="shrink-0">
                  <button
                    type="button"
                    onClick={() => setOpen(index)}
                    aria-current={index === open || undefined}
                    className={cn(
                      "relative block h-12 w-16 overflow-hidden rounded-lg ring-2 transition-[opacity,box-shadow] outline-none focus-visible:ring-white sm:h-14 sm:w-20",
                      index === open ? "opacity-100 ring-aqua" : "opacity-50 ring-transparent hover:opacity-80",
                    )}
                  >
                    <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                    <span className="sr-only">
                      {labels.photo} {index + 1}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
