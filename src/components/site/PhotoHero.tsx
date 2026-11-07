import Image from "next/image";

import { cn } from "@/lib/utils";
import { HeroWave } from "@/components/site/decor";

interface PhotoHeroProps {
  image: string;
  imageAlt: string;
  children: React.ReactNode;
  /** CSS `object-position` for the photo (e.g. `object-[70%_center]`). */
  imageClassName?: string;
  /** Extra panel classes, e.g. a minimum height on large screens. */
  className?: string;
  /** Content floated over the photo card (e.g. frosted info badges). */
  overlay?: React.ReactNode;
}

/**
 * Top-of-page hero used by the home and about pages: copy on the left, the
 * photo as a sharp full-colour card on the right. The layout is identical in
 * both themes — only the panel colours change (see `.hero-panel` in
 * globals.css) — and it stacks to copy-then-photo below `lg`.
 */
export function PhotoHero({ image, imageAlt, children, imageClassName, className, overlay }: PhotoHeroProps) {
  return (
    <section className="px-2.5 pt-[4.25rem] sm:px-4">
      <div
        className={cn(
          "hero-panel relative isolate flex animate-hero-panel items-center overflow-hidden rounded-[1.75rem] border border-[var(--hero-line)] text-[var(--hero-ink)] shadow-xl sm:rounded-[2.25rem]",
          // The gradient ends on the veil colour, which the wave's last band also uses — no seam at the bottom.
          "bg-gradient-to-b from-[var(--hero-top)] to-[hsl(var(--hero-veil))]",
          className,
        )}
      >
        {/* Soft brand glows behind the copy. */}
        <div aria-hidden className="absolute -top-40 -left-40 -z-10 size-[30rem] rounded-full bg-[var(--hero-glow)] blur-3xl" />
        <div aria-hidden className="absolute -bottom-48 left-1/3 -z-10 size-[26rem] rounded-full bg-[var(--hero-glow-2)] blur-3xl" />

        <div className="container-page grid w-full items-center gap-8 py-10 pb-20 sm:gap-10 sm:py-12 sm:pb-24 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-16 lg:pb-28">
          <div className="max-w-2xl">{children}</div>

          <div className="relative aspect-[4/3] animate-rise overflow-hidden rounded-[1.25rem] bg-muted shadow-2xl ring-1 ring-[var(--hero-line)] [--d:300] sm:aspect-[16/9] sm:rounded-[1.5rem] lg:aspect-[5/4]">
            <Image
              src={image}
              alt={imageAlt}
              fill
              priority
              sizes="(min-width: 1280px) 580px, (min-width: 1024px) 46vw, 100vw"
              className={cn("animate-hero-image object-cover", imageClassName)}
            />
            {/* A whisper of shade at the bottom edge gives the card depth without dulling the photo. */}
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/20 to-transparent" />
            {overlay}
          </div>
        </div>

        <HeroWave />
      </div>
    </section>
  );
}
