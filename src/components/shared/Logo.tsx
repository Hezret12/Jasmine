import { useId } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";
import { siteConfig } from "@/config/site";
import { LOGO_LEAF, LOGO_WAVES, LOGO_WORDMARK } from "@/components/shared/logo-paths";

/**
 * The original Mizemez Lezzet artwork (vector paths from the brand PDF), inlined
 * so the logo costs no extra request and stays sharp at any size. Gradient ids
 * come from `useId`, so several logos on one page (header + footer) never clash.
 */
function MarkShapes() {
  const id = useId();

  return (
    <>
      <defs>
        {LOGO_WAVES.map((wave, i) => (
          <linearGradient key={i} id={`${id}w${i}`} gradientUnits="userSpaceOnUse" x1={wave.x1} y1={wave.y} x2={wave.x2} y2={wave.y}>
            {wave.stops.map(([offset, color]) => (
              <stop key={offset} offset={offset} stopColor={color} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {LOGO_WAVES.map((wave, i) => (
        <path key={i} d={wave.d} fill={`url(#${id}w${i})`} />
      ))}
      <path d={LOGO_LEAF} fill="#43b7b1" />
    </>
  );
}

/** Brand mark only (waves + leaf). Size it with a height class; the width follows. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 65.5 35" className={cn("h-8 w-auto shrink-0", className)}>
      <MarkShapes />
    </svg>
  );
}

/** Full lockup: mark + "MIZEMEZ LEZZET". The lettering uses `currentColor` (navy ink / white in dark mode). */
export function LogoLockup({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 204.3 35" className={cn("h-8 w-auto shrink-0 text-foreground", className)}>
      <MarkShapes />
      <path d={LOGO_WORDMARK} fill="currentColor" />
    </svg>
  );
}

interface LogoProps {
  href?: string;
  className?: string;
  /** Show only the mark (e.g. collapsed sidebar). */
  iconOnly?: boolean;
}

export function Logo({ href = "/", className, iconOnly = false }: LogoProps) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-flex min-w-0 shrink-0 items-center rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40",
        className,
      )}
    >
      <span className="sr-only">{siteConfig.name}</span>
      {iconOnly ? <LogoMark className="h-7" /> : <LogoLockup className="h-7 sm:h-9" />}
    </Link>
  );
}
