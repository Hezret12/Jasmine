import { cn } from "@/lib/utils";
import { Badge, type BadgeVariant } from "@/components/ui/badge";

export interface StatusConfig {
  label: string;
  variant: BadgeVariant;
}

interface StatusBadgeProps<TStatus extends string> {
  status: TStatus;
  config: Record<TStatus, StatusConfig>;
  /** Show a leading dot (default true). */
  dot?: boolean;
  className?: string;
}

/** Renders any feature status (user, product, article...) from a status → {label, variant} map. */
export function StatusBadge<TStatus extends string>({ status, config, dot = true, className }: StatusBadgeProps<TStatus>) {
  const { label, variant } = config[status] ?? { label: status, variant: "neutral" };
  return (
    <Badge variant={variant} className={cn("gap-1.5", className)}>
      {dot && <span aria-hidden className="size-1.5 rounded-full bg-current" />}
      {label}
    </Badge>
  );
}
