"use client";

import { Loader2Icon } from "lucide-react";

import { cn } from "@/lib/utils";
import { useUiStrings } from "@/components/shared/UiStringsProvider";

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  const ui = useUiStrings();
  return <Loader2Icon role="status" aria-label={ui.loading} className={cn("size-4 animate-spin", className)} {...props} />;
}

export { Spinner };
