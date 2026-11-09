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
 * The banner runs edge to edge and up behind the transparent header. Its
 * background fades out at the bottom, so it melts into whatever the page shows
 * there — the flat theme colour or the animated glass — with the teal water
 * ribbons drifting across the seam. Same layout in both themes; colours come
 * from `.hero-panel` in globals.css.
 */
export function PhotoHero({ image, imageAlt, children, imageClassName, className, overlay }: PhotoHeroProps) {
  return (
    <section className={cn("hero-panel relative isolate flex items-center overflow-hidden pt-[4.25rem] text-[var(--hero-ink)]", className)}>
      {/* Background layer: theme gradient + soft brand glows, faded out towards the bottom edge. */}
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
    </section>
  );
}
