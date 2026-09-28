import { cn } from "@/lib/utils";
import { Spinner } from "@/components/ui/spinner";

interface LoadingStateProps {
  label?: string;
  className?: string;
}

/** Centered spinner for sections or full pages that are loading. */
export function LoadingState({ label = "Loading…", className }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn("flex min-h-60 flex-col items-center justify-center gap-3 text-sm text-muted-foreground", className)}
    >
      <Spinner className="size-6 text-primary" />
      <span>{label}</span>
    </div>
  );
}
