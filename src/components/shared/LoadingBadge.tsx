import { cn } from "@/lib/utils";

/**
 * Spinner with a short label ("Loading document…") in a pill, centred over whatever is
 * loading. Announced to screen readers as a status.
 */
export function LoadingBadge({ label, className }: { label: string; className?: string }) {
  return (
    <span
      role="status"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-full bg-background/90 py-2 pr-4 pl-2.5 text-sm font-semibold text-foreground shadow-lg ring-1 ring-border backdrop-blur",
        className,
      )}
    >
      <span aria-hidden className="relative block size-6">
        <span className="absolute inset-0 rounded-full border-[3px] border-primary/15" />
        <span className="absolute inset-0 rounded-full border-[3px] border-transparent border-t-primary motion-safe:animate-spin" />
      </span>
      {label}
    </span>
  );
}
