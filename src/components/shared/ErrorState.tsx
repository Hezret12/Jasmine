import { AlertCircleIcon, RotateCwIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title = "Something went wrong",
  description = "We couldn't load this content. Please try again.",
  onRetry,
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn("flex min-h-60 flex-col items-center justify-center gap-4 px-6 py-10 text-center", className)}
    >
      <span className="grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircleIcon className="size-6" />
      </span>
      <div className="grid max-w-sm gap-1">
        <h3 className="text-h4">{title}</h3>
        <p className="text-sm text-muted-foreground">{description}</p>
      </div>
      {(onRetry || action) && (
        <div className="flex gap-2">
          {onRetry && (
            <Button variant="outline" onClick={onRetry}>
              <RotateCwIcon />
              Try again
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
