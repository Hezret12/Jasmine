import Link from "next/link";
import { ArrowLeftIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Buttons rendered on the right (stacked below on mobile). */
  actions?: React.ReactNode;
  /** Optional "back" link shown above the title. */
  backHref?: string;
  backLabel?: string;
  /** Extra content next to the title, such as a status badge. */
  meta?: React.ReactNode;
  className?: string;
}

export function PageHeader({ title, description, actions, backHref, backLabel = "Back", meta, className }: PageHeaderProps) {
  return (
    // min-w-0: a long one-line (truncated) title must never widen the page grid on phones.
    <div className={cn("flex min-w-0 flex-col gap-4 sm:flex-row sm:items-end sm:justify-between", className)}>
      <div className="grid min-w-0 gap-1.5">
        {backHref && (
          <Link
            href={backHref}
            className="mb-1 inline-flex w-fit items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeftIcon className="size-4" />
            {backLabel}
          </Link>
        )}
        <div className="flex min-w-0 flex-wrap items-center gap-3">
          <h1 className="max-w-full min-w-0 truncate text-h2">{title}</h1>
          {meta}
        </div>
        {description && <p className="max-w-2xl text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
