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
 *
 * `edge` adds a solid wave in the page colour under the last ribbon, so a dark
 * banner ends in a crisp wave line instead of a fade.
 */
export function HeroWave({ className, edge = false }: { className?: string; edge?: boolean }) {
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
      {edge && (
        <g className="animate-hero-swell [animation-duration:36s]">
          <path d={ribbon(64, 9, 40)} fill="var(--background)" />
        </g>
      )}
      <g className="animate-hero-swell [animation-duration:40s]">
        <path d={ribbon(68, 8, 6)} fill="#41c7c7" fillOpacity="0.45" />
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
