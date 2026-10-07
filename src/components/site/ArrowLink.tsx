import Link from "next/link";
import { ArrowRightIcon } from "lucide-react";

import { cn } from "@/lib/utils";

const VARIANTS = {
  /** Solid brand pill — the primary call to action. */
  primary: "rounded-full bg-primary px-6 py-3 text-primary-foreground hover:gap-3 hover:shadow-lg",
  /** Bordered pill for secondary actions. */
  outline: "rounded-full border border-border bg-card px-5 py-2.5 hover:border-primary/60",
  /** Light pill for use on the brand-coloured band. */
  inverted: "rounded-full bg-primary-foreground px-7 py-3.5 text-primary hover:gap-3",
  /** Inline text link. */
  text: "rounded-sm text-primary",
} as const;

interface ArrowLinkProps {
  href: string;
  children: React.ReactNode;
  variant?: keyof typeof VARIANTS;
  className?: string;
}

/** Link with a trailing arrow that nudges forward on hover. */
export function ArrowLink({ href, children, variant = "text", className }: ArrowLinkProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex items-center gap-2 text-sm font-semibold transition-all outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
        VARIANTS[variant],
        className,
      )}
    >
      {children}
      <ArrowRightIcon aria-hidden className="size-4 transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}
