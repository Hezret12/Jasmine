import Image from "next/image";

import { cn } from "@/lib/utils";
import { HeroWave } from "@/components/site/decor";

interface PhotoHeroProps {
  image: string;
  imageAlt: string;
  children: React.ReactNode;
  /** CSS `object-position` for the photo (e.g. `object-[70%_center]`). */
  imageClassName?: string;
  /** Extra classes for the banner, e.g. a minimum height on large screens. */
  className?: string;
  /** Content floated over the photo card (e.g. frosted info badges). */
  overlay?: React.ReactNode;
}

/**
 * Full-width top-of-page banner used by the home and about pages: copy on the
 * left, the photo as a sharp full-colour card on the right (stacked below `lg`).
 *
 * The banner runs edge to edge and up behind the transparent header, in the same
 * `hero-soft` tone as the inner-page heroes (PageHero): an aqua-tinted mist in the
 * light theme, a deep teal-navy in the dark theme. It fades in on load and melts
 * into the page at the bottom, with the teal water ribbons (HeroWave) rising in and
 * drifting across the seam. Colours come from `.hero-panel` in globals.css.
 */
export function PhotoHero({ image, imageAlt, children, imageClassName, className, overlay }: PhotoHeroProps) {
  return (
    <section
      className={cn(
        "hero-panel hero-soft relative isolate flex items-center overflow-hidden pt-[4.25rem] text-[var(--hero-ink)]",
        className,
      )}
    >
      {/* Theme gradient + brand glows, faded out towards the bottom edge. */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 animate-in duration-700 fade-in [mask-image:linear-gradient(to_bottom,black_72%,transparent)]"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--hero-top)] to-[hsl(var(--hero-veil))]" />
        <div className="absolute -top-40 -left-40 size-[30rem] rounded-full bg-[var(--hero-glow)] blur-3xl" />
        <div className="absolute bottom-0 left-1/3 size-[26rem] rounded-full bg-[var(--hero-glow-2)] blur-3xl" />
      </div>

      <div className="container-page grid w-full items-center gap-8 py-10 pb-24 sm:gap-10 sm:py-12 sm:pb-28 lg:grid-cols-[1.05fr_1fr] lg:gap-14 lg:py-16 lg:pb-32">
        <div className="max-w-2xl">{children}</div>

        <div className="relative aspect-[4/3] animate-settle overflow-hidden rounded-[1.25rem] bg-muted shadow-2xl ring-1 ring-[var(--hero-line)] sm:aspect-[16/9] sm:rounded-[1.5rem] lg:aspect-[5/4]">
          <Image
            src={image}
            alt={imageAlt}
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1280px) 580px, (min-width: 1024px) 46vw, 100vw"
            className={cn("animate-hero-image object-cover", imageClassName)}
          />
          {/* A whisper of shade at the bottom edge gives the card depth without dulling the photo. */}
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/4 bg-gradient-to-t from-black/20 to-transparent" />
          {overlay}
        </div>
      </div>

      <HeroWave />
    </section>
  );
}
