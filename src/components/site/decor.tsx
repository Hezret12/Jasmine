import { cn } from "@/lib/utils";

const WAVE = "M0 10 C 40 2, 80 2, 120 10 S 200 18, 240 10 S 320 2, 360 10 S 440 18, 480 10";

/**
 * Thin water lines along the bottom of a card — the signature detail of the
 * JASMÍN cards. Purely decorative; place inside a `relative overflow-hidden` parent.
 */
export function WaveLines({ className }: { className?: string }) {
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

/** Solid teal swell that closes the bottom edge of a hero panel. */
export function HeroWave({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className={cn("pointer-events-none absolute inset-x-0 bottom-0 h-14 w-full sm:h-20", className)}
    >
      <path d="M0 44 C 320 0 560 0 820 34 S 1240 78 1440 30 V90 H0Z" fill="#46c8c8" fillOpacity="0.35" />
      <path d="M0 62 C 300 22 600 24 860 52 S 1260 86 1440 50 V90 H0Z" fill="#1aa3a6" fillOpacity="0.85" />
      <path d="M0 78 C 340 50 640 52 900 70 S 1250 92 1440 72 V90 H0Z" fill="#0b2230" />
    </svg>
  );
}
