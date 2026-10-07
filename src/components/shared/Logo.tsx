import Link from "next/link";
import { LeafIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("grid size-9 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground", className)}
    >
      <LeafIcon className="size-5" fill="currentColor" />
    </span>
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
        "inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
        className,
      )}
    >
      <LogoMark />
      {iconOnly ? (
        <span className="sr-only">{siteConfig.name}</span>
      ) : (
        <span className="flex flex-col leading-none">
          <span className="font-heading text-lg font-semibold tracking-tight">{siteConfig.name}</span>
          {withBrand && (
            <span className="mt-0.5 text-[10px] tracking-[0.2em] text-muted-foreground uppercase">{siteConfig.brand}</span>
          )}
        </span>
      )}
    </Link>
  );
}
