import { cn } from "@/lib/utils";
import { HeroWave } from "@/components/site/decor";
import { SectionHeading } from "@/components/site/SectionHeading";

interface PageHeroProps {
  eyebrow: string;
  title: string;
  description: string;
  /** Mirrors the ambient colour glows so neighbouring pages are not identical. */
  mirrored?: boolean;
  /** Extra content under the heading (e.g. facts and a call to action on a vacancy page). */
  children?: React.ReactNode;
}

/**
 * Top of every inner page: a full-width banner like the home one (runs behind the
 * transparent header, fades out at the bottom, water ribbons across the seam), in
 * the slightly different `hero-soft` tone so the home banner stays the signature.
 */
export function PageHero({ eyebrow, title, description, mirrored = false, children }: PageHeroProps) {
  return (
    <section className="hero-panel hero-soft relative isolate overflow-hidden pt-[4.25rem] text-[var(--hero-ink)]">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 animate-in duration-700 fade-in [mask-image:linear-gradient(to_bottom,black_72%,transparent)]"
      >
        <div className="absolute inset-0 bg-gradient-to-b from-[var(--hero-top)] to-[hsl(var(--hero-veil))]" />
        <div
          className={cn(
            "absolute -top-40 size-[30rem] animate-drift rounded-full bg-[var(--hero-glow)] blur-3xl",
            mirrored ? "-right-40" : "-left-40",
          )}
        />
        <div
          className={cn(
            "absolute bottom-0 size-[26rem] animate-drift rounded-full bg-[var(--hero-glow-2)] blur-3xl [animation-delay:-9s]",
            mirrored ? "left-1/4" : "right-1/4",
          )}
        />
      </div>

      <div className="container-page py-12 pb-24 sm:py-14 sm:pb-28 lg:py-16 lg:pb-32">
        <SectionHeading
          as="h1"
          inverted
          eyebrow={eyebrow}
          title={title}
          description={description}
          className="animate-in duration-700 fill-mode-both fade-in slide-in-from-bottom-6"
        />
        {children && (
          <div className="mt-7 animate-in delay-150 duration-700 fill-mode-both fade-in slide-in-from-bottom-4">{children}</div>
        )}
      </div>

      <HeroWave />
    </section>
  );
}
