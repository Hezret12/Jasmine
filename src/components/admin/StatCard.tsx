import { ArrowDownRightIcon, ArrowUpRightIcon, type LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import { formatPercent } from "@/lib/format";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

interface StatCardProps {
  label: string;
  value: string;
  icon?: LucideIcon;
  /** Percentage change vs the previous period. */
  change?: number;
  changeLabel?: string;
  /** Set when a decrease is good news (e.g. refunds). */
  invertTrend?: boolean;
  className?: string;
}

export function StatCard({ label, value, icon: Icon, change, changeLabel = "vs last month", invertTrend, className }: StatCardProps) {
  const positive = change !== undefined && (invertTrend ? change < 0 : change >= 0);
  const TrendIcon = change !== undefined && change >= 0 ? ArrowUpRightIcon : ArrowDownRightIcon;

  return (
    <Card className={cn("gap-4 p-5 transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-md", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className="grid size-9 place-items-center rounded-xl bg-primary/10 text-primary">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      <div className="grid gap-1.5">
        <p className="font-heading text-h1 tabular-nums">{value}</p>
        {change !== undefined && (
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <span
              className={cn(
                "inline-flex items-center gap-0.5 rounded px-1 py-0.5 font-medium tabular-nums",
                positive ? "bg-success/10 text-success" : "bg-destructive/10 text-destructive",
              )}
            >
              <TrendIcon className="size-3" />
              {formatPercent(change)}
            </span>
            {changeLabel}
          </p>
        )}
      </div>
    </Card>
  );
}

export function StatCardSkeleton() {
  return (
    <Card className="gap-4 p-5">
      <div className="flex items-center justify-between">
        <Skeleton className="h-4 w-24" />
        <Skeleton className="size-8" />
      </div>
      <div className="grid gap-2">
        <Skeleton className="h-8 w-32" />
        <Skeleton className="h-4 w-40" />
      </div>
    </Card>
  );
}
