import Link from "next/link";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "grid size-8 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground shadow-xs",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-[18px]">
        <path d="M12 3c2.2 2.6 2.2 6.4 0 9-2.2-2.6-2.2-6.4 0-9Z" fill="currentColor" />
        <path d="M21 12c-2.6 2.2-6.4 2.2-9 0 2.6-2.2 6.4-2.2 9 0Z" fill="currentColor" opacity=".75" />
        <path d="M12 21c-2.2-2.6-2.2-6.4 0-9 2.2 2.6 2.2 6.4 0 9Z" fill="currentColor" opacity=".55" />
        <path d="M3 12c2.6-2.2 6.4-2.2 9 0-2.6 2.2-6.4 2.2-9 0Z" fill="currentColor" opacity=".85" />
      </svg>
    </span>
  );
}

interface LogoProps {
  href?: string;
  className?: string;
  /** Hide the wordmark (e.g. collapsed sidebar). */
  iconOnly?: boolean;
}

export function Logo({ href = "/", className, iconOnly = false }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
        className,
      )}
    >
      <LogoMark />
      {!iconOnly && <span className="text-[17px] font-semibold tracking-tight">{siteConfig.name}</span>}
      {iconOnly && <span className="sr-only">{siteConfig.name}</span>}
    </Link>
  );
}
