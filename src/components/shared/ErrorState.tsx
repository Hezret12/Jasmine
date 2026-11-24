"use client";

import { AlertCircleIcon, RotateCwIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useUiStrings } from "@/components/shared/UiStringsProvider";

interface ErrorStateProps {
  title?: string;
  description?: string;
  onRetry?: () => void;
  action?: React.ReactNode;
  className?: string;
}

export function ErrorState({
  title,
  description,
  onRetry,
  action,
  className,
}: ErrorStateProps) {
  const ui = useUiStrings();
  return (
    <div
      role="alert"
      className={cn("flex min-h-60 flex-col items-center justify-center gap-4 px-6 py-10 text-center", className)}
    >
      <span className="grid size-12 place-items-center rounded-full bg-destructive/10 text-destructive">
        <AlertCircleIcon className="size-6" />
      </span>
      <div className="grid max-w-sm gap-1">
        <h3 className="text-h4">{title ?? ui.errorTitle}</h3>
        <p className="text-sm text-muted-foreground">{description ?? ui.errorDescription}</p>
      </div>
      {(onRetry || action) && (
        <div className="flex gap-2">
          {onRetry && (
            <Button variant="outline" onClick={onRetry}>
              <RotateCwIcon />
              {ui.tryAgain}
            </Button>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
