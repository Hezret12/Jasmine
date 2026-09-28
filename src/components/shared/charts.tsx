"use client";

/**
 * Shared chart primitives (Recharts). All colours come from CSS variables, so
 * charts follow the design tokens and the light/dark theme automatically.
 */
import type { TooltipContentProps } from "recharts";

import { cn } from "@/lib/utils";

export const chartAxisProps = {
  tickLine: false,
  axisLine: false,
  tick: { fill: "var(--muted-foreground)", fontSize: 12 },
  tickMargin: 8,
} as const;

export const chartGridProps = {
  vertical: false,
  stroke: "var(--border)",
  strokeDasharray: "3 3",
} as const;

interface ChartTooltipProps extends Partial<TooltipContentProps> {
  valueFormatter?: (value: number) => string;
  labels?: Record<string, string>;
}

export function ChartTooltip({ active, payload, label, valueFormatter = String, labels = {} }: ChartTooltipProps) {
  if (!active || !payload?.length) return null;

  return (
    <div className="min-w-36 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md">
      <p className="mb-1.5 font-medium">{label}</p>
      <div className="grid gap-1">
        {payload.map((entry) => (
          <div key={String(entry.dataKey)} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2 rounded-[2px]" style={{ background: entry.color }} />
              {labels[String(entry.dataKey)] ?? entry.name}
            </span>
            <span className="font-medium tabular-nums">{valueFormatter(Number(entry.value))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartLegend({ items, className }: { items: { label: string; color: string }[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-4 text-xs text-muted-foreground", className)}>
      {items.map((item) => (
        <span key={item.label} className="flex items-center gap-1.5">
          <span className="size-2 rounded-[2px]" style={{ background: item.color }} />
          {item.label}
        </span>
      ))}
    </div>
  );
}
