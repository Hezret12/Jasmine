import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface CTAProps {
  title?: string;
  description?: string;
  className?: string;
}

export function CTA({
  title = "Ready to bring calm to your operations?",
  description = "Start your 14-day free trial today. Set up takes minutes, and our team will help you migrate your data.",
  className,
}: CTAProps) {
  return (
    <section className={cn("py-20 md:py-28", className)}>
      <div className="container-page">
        <div className="relative isolate overflow-hidden rounded-3xl bg-primary px-6 py-14 text-center text-primary-foreground shadow-lg sm:px-12 md:py-20">
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_20%_0%,rgb(255_255_255/0.18),transparent_45%),radial-gradient(circle_at_90%_100%,rgb(0_0_0/0.18),transparent_45%)]"
          />
          <div className="mx-auto grid max-w-2xl gap-5">
            <h2 className="text-h2 text-balance md:text-h1">{title}</h2>
            <p className="text-lg text-pretty text-primary-foreground/80">{description}</p>
            <div className="mt-3 flex flex-col justify-center gap-3 sm:flex-row">
              <Button asChild size="lg" variant="secondary" className="bg-background text-foreground hover:bg-background/90">
                <Link href="/login">
                  Start free trial
                  <ArrowRightIcon />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link href="/contact">Talk to sales</Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
