import Link from "next/link";
import { ArrowRightIcon, PlayCircleIcon, SparklesIcon } from "lucide-react";

import { heroContent, trustedBy } from "@/features/landing/content";
import { Button } from "@/components/ui/button";
import { DashboardMockup } from "@/components/landing/DashboardMockup";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Subtle backdrop: grid + soft accent glow */}
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] mask-[radial-gradient(ellipse_70%_55%_at_50%_0%,#000_60%,transparent_100%)] bg-size-[56px_56px] opacity-50"
      />
      <div aria-hidden className="absolute inset-x-0 top-0 -z-10 h-[480px] bg-[radial-gradient(ellipse_at_top,var(--accent),transparent_65%)]" />

      <div className="container-page grid gap-14 pt-16 pb-20 md:pt-24 lg:pb-28">
        <div className="mx-auto grid max-w-3xl justify-items-center gap-6 text-center">
          <Link
            href="/#features"
            className="inline-flex items-center gap-2 rounded-full border bg-background/80 px-3 py-1 text-sm font-medium shadow-xs transition-colors hover:bg-accent"
          >
            <SparklesIcon className="size-3.5 text-primary" />
            {heroContent.badge}
            <ArrowRightIcon className="size-3.5 text-muted-foreground" />
          </Link>

          <h1 className="text-[2.5rem] leading-[1.08] font-semibold tracking-[-0.03em] text-balance sm:text-5xl md:text-display">
            {heroContent.title}
          </h1>
          <p className="max-w-2xl text-lg text-pretty text-muted-foreground">{heroContent.description}</p>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button asChild size="lg">
              <Link href={heroContent.primaryCta.href}>
                {heroContent.primaryCta.label}
                <ArrowRightIcon />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link href={heroContent.secondaryCta.href}>
                <PlayCircleIcon />
                {heroContent.secondaryCta.label}
              </Link>
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">{heroContent.footnote}</p>
        </div>

        <div className="relative mx-auto w-full max-w-5xl">
          <div aria-hidden className="absolute -inset-x-6 -bottom-6 top-12 -z-10 rounded-3xl bg-primary/8 blur-3xl" />
          <DashboardMockup className="mx-auto max-w-5xl" />
        </div>

        <div className="grid gap-6">
          <p className="text-center text-sm font-medium text-muted-foreground">Trusted by operations teams at fast-growing brands</p>
          <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {trustedBy.map((name) => (
              <li key={name} className="text-lg font-semibold tracking-tight text-muted-foreground/70">
                {name}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
