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
 * One wave band, two periods wide (0–2880 in a 1440-wide viewBox): each period is
 * a smooth crest + trough that ends exactly where it began, so sliding the band by
 * one period (see `animate-hero-swell`) loops without a seam.
 */
function swell(mid: number, amp: number) {
  const up = mid - amp;
  const down = mid + amp;
  return `M0 ${mid} C 240 ${up}, 480 ${up}, 720 ${mid} S 1200 ${down}, 1440 ${mid} S 1920 ${up}, 2160 ${mid} S 2640 ${down}, 2880 ${mid} V90 H0Z`;
}

/**
 * Teal swell that closes the bottom edge of a `.hero-panel`; its last band takes the
 * panel's veil colour. The three bands drift at different speeds (one against the
 * others) — transform-only, so it runs on the compositor without repaints.
 */
export function HeroWave({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full animate-hero-wave overflow-hidden sm:h-20", className)}
    >
      <g className="animate-hero-swell [animation-duration:22s]">
        <path d={swell(36, 20)} fill="#46c8c8" fillOpacity="0.35" />
      </g>
      <g className="animate-hero-swell [animation-direction:reverse] [animation-duration:30s]">
        <path d={swell(56, 14)} fill="#1aa3a6" fillOpacity="0.85" />
      </g>
      <g className="animate-hero-swell [animation-duration:40s]">
        <path d={swell(76, 7)} className="fill-[hsl(var(--hero-veil))]" />
      </g>
    </svg>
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
