import Link from "next/link";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

/** Brand mark: a tea leaf riding two waves of cold water. Inherits size from `className`. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 44 36" fill="none" className={cn("h-8 w-10 shrink-0 sm:h-9 sm:w-11", className)}>
      {/* Leaf */}
      <path d="M29.5 3c-7.4.4-12.6 4.6-13.3 11.6 6.9.1 12-4.1 13.3-11.6Z" className="fill-leaf" />
      <path d="M17.6 13.4c3.2-2.6 6.4-5 10-7.8" className="stroke-leaf-foreground/70" strokeWidth="1.1" strokeLinecap="round" />
      {/* Waves */}
      <path
        d="M3 21.5c3.2-2.6 6.5-2.6 9.7 0s6.5 2.6 9.7 0 6.5-2.6 9.7 0 6.5 2.6 9.7 0"
        className="stroke-primary"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      <path
        d="M3 28.5c3.2-2.6 6.5-2.6 9.7 0s6.5 2.6 9.7 0 6.5-2.6 9.7 0 6.5 2.6 9.7 0"
        className="stroke-primary/55"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface LogoProps {
  href?: string;
  className?: string;
  /** Hide the wordmark (e.g. collapsed sidebar). */
  iconOnly?: boolean;
  /** Show the product brand under the company name. */
  withBrand?: boolean;
}

export function Logo({ href = "/", className, iconOnly = false, withBrand = true }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-w-0 items-center gap-2 rounded-md outline-none sm:gap-2.5 focus-visible:ring-[3px] focus-visible:ring-ring/40",
        className,
      )}
    >
      <LogoMark />
      {iconOnly ? (
        <span className="sr-only">{siteConfig.name}</span>
      ) : (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-[13px] font-bold tracking-[0.06em] uppercase sm:text-[15px] sm:tracking-[0.08em]">{siteConfig.name}</span>
          {withBrand && (
            <span className="mt-1 text-[10px] font-semibold tracking-[0.28em] text-primary uppercase">{siteConfig.brand}</span>
          )}
        </span>
      )}
    </Link>
  );
}
