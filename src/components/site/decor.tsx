import { cn } from "@/lib/utils";

const WAVE = "M0 10 C 40 2, 80 2, 120 10 S 200 18, 240 10 S 320 2, 360 10 S 440 18, 480 10";
/** Two periods of the same wave, so an endless horizontal drift loops seamlessly. */
const WAVE_LONG = `${WAVE} S 520 2, 600 10 S 680 18, 720 10 S 800 2, 840 10 S 920 18, 960 10`;

/**
 * Thin water lines along the bottom of a card — the signature detail of the
 * JASMÍN cards. Purely decorative; place inside a `relative overflow-hidden` parent.
 * `animated` lets the water drift slowly (transform-only, paused for reduced motion).
 */
export function WaveLines({ className, animated = false }: { className?: string; animated?: boolean }) {
  if (animated) {
    return (
      <svg
        aria-hidden
        viewBox="0 0 480 44"
        preserveAspectRatio="none"
        fill="none"
        className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-12 w-full overflow-hidden text-primary", className)}
      >
        <g className="animate-wave-drift">
          <path d={WAVE_LONG} stroke="currentColor" strokeOpacity="0.6" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="animate-wave-drift [animation-duration:22s] [animation-direction:reverse]">
          <path d={WAVE_LONG} transform="translate(0 12)" stroke="currentColor" strokeOpacity="0.35" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
        <g className="animate-wave-drift [animation-duration:30s]">
          <path d={WAVE_LONG} transform="translate(0 24)" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
        </g>
      </svg>
    );
  }

  return (
    <svg
      aria-hidden
      viewBox="0 0 480 44"
      preserveAspectRatio="none"
      fill="none"
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-11 w-full text-primary", className)}
    >
      <path d={WAVE} stroke="currentColor" strokeOpacity="0.55" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      <path
        d={WAVE}
        transform="translate(-60 12)"
        stroke="currentColor"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
      <path
        d={WAVE}
        transform="translate(-20 24)"
        stroke="currentColor"
        strokeOpacity="0.2"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

/**
 * One water ribbon, two periods wide (0–2880 in a 1440-wide viewBox): a smooth
 * crest + trough per period, `thickness` units deep. Each period ends exactly where
 * it began, so sliding the ribbon by one period (see `animate-hero-swell`) loops
 * without a seam. Segments alternate crest (`mid - amp`) and trough (`mid + amp`).
 */
function ribbon(mid: number, amp: number, thickness: number) {
  const control = (k: number) => (k % 2 === 0 ? mid - amp : mid + amp);
  let d = `M0 ${mid}`;
  for (let k = 0; k < 4; k++) {
    d += ` C ${720 * k + 240} ${control(k)}, ${720 * k + 480} ${control(k)}, ${720 * (k + 1)} ${mid}`;
  }
  d += ` L 2880 ${mid + thickness}`;
  for (let k = 3; k >= 0; k--) {
    d += ` C ${720 * k + 480} ${control(k) + thickness}, ${720 * k + 240} ${control(k) + thickness}, ${720 * k} ${mid + thickness}`;
  }
  return `${d} Z`;
}

/**
 * Teal water ribbons along the bottom edge of a full-width banner. They float over
 * the seam where the banner fades into the page, so they read the same on any page
 * background. The ribbons drift at different speeds (one against the others) —
 * transform-only, so it runs on the compositor without repaints.
 */
export function HeroWave({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-x-0 -bottom-px h-16 w-full animate-hero-wave overflow-hidden sm:h-24", className)}
    >
      <g className="animate-hero-swell [animation-duration:22s]">
        <path d={ribbon(34, 18, 16)} fill="#41c7c7" fillOpacity="0.3" />
      </g>
      <g className="animate-hero-swell [animation-direction:reverse] [animation-duration:30s]">
        <path d={ribbon(52, 13, 12)} fill="#008d97" fillOpacity="0.8" />
      </g>
      <g className="animate-hero-swell [animation-duration:40s]">
        <path d={ribbon(68, 8, 6)} fill="#41c7c7" fillOpacity="0.45" />
      </g>
    </svg>
  );
}

/** One long, asymmetric swell across the full width (top edge of the curve). */
const EDGE_CURVE = "M0 64 C 300 108, 640 112, 960 76 S 1320 22, 1440 38";
/** The same swell lifted 22 units — the translucent teal band behind the cut. */
const EDGE_SWELL = "M0 42 C 300 86, 640 90, 960 54 S 1320 0, 1440 16";
/** Lifted 11 units — the teal wave between the aqua swell and the cut. */
const EDGE_TEAL = "M0 53 C 300 97, 640 101, 960 65 S 1320 11, 1440 27";

/**
 * Bottom edge of the home banner: a single calm wave cut in the page colour, with
 * a translucent teal swell just above it and a hairline aqua highlight on the crest.
 *
 * Gentle motion: the swell and the cut are two separate SVG layers, drawn wider
 * than the banner and swaying slowly against each other (`animate-edge-swell`,
 * `animate-edge-sway`). Only `transform` animates, on whole layers, so the browser
 * moves them on the compositor without repainting the curves; reduced-motion users
 * get the still edge.
 */
export function BannerEdge({ className }: { className?: string }) {
  const layer = "absolute -left-[6%] bottom-0 h-full w-[112%]";

  return (
    <div aria-hidden className={cn("pointer-events-none absolute inset-x-0 -bottom-px h-14 sm:h-20 lg:h-28", className)}>
      {/* Aqua swell — the back wave of the brand graphic. */}
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={cn(layer, "animate-edge-swell")}>
        <path d={`${EDGE_SWELL} V120 H0 Z`} fill="#41c7c7" />
      </svg>
      {/* Teal wave in front of it, then the page-coloured cut + hairline highlight on the crest. */}
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className={cn(layer, "animate-edge-sway")}>
        <path d={`${EDGE_TEAL} V120 H0 Z`} fill="#008d97" />
        <path d={`${EDGE_CURVE} V120 H0 Z`} fill="var(--background)" />
        <path d={EDGE_CURVE} fill="none" stroke="#41c7c7" strokeOpacity="0.95" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
    </div>
  );
}

/**
 * A figure such as "100%", "500 ml" or "24/7" whose leading number counts up
 * when its `.reveal` parent scrolls in (pure CSS, see `.lux-count`). Screen
 * readers get the plain value; non-numeric values render as written.
 */
export function CountUpValue({ value }: { value: string }) {
  const match = /^(\d+)(.*)$/.exec(value);
  if (!match) return <>{value}</>;

  return (
    <>
      <span className="sr-only">{value}</span>
      <span aria-hidden className="lux-count" style={{ "--to": Number(match[1]) } as React.CSSProperties} />
      <span aria-hidden>{match[2]}</span>
    </>
  );
}
