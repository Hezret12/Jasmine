"use client";

import { useId, useMemo, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";

/** A dashboard card with a title, a one-line description and the chart below. */
export function ChartCard({
  title,
  description,
  action,
  className,
  children,
}: {
  title: string;
  description: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card className={cn("min-w-0 gap-0 overflow-hidden py-0", className)}>
      <CardHeader className="gap-1 border-b py-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="grid gap-1">
            <CardTitle>{title}</CardTitle>
            <CardDescription>{description}</CardDescription>
          </div>
          {action}
        </div>
      </CardHeader>
      <div className="p-5 sm:p-6">{children}</div>
    </Card>
  );
}

export function ChartSkeleton({ className }: { className?: string }) {
  return <Skeleton className={cn("h-56 w-full rounded-xl", className)} />;
}

/** Rounds a maximum up to a readable axis top (1, 2, 5 × 10ⁿ), with 4 steps. */
function niceTop(max: number) {
  if (max <= 4) return 4;
  const step = max / 4;
  const power = 10 ** Math.floor(Math.log10(step));
  const nice = [1, 2, 2.5, 5, 10].find((factor) => factor * power >= step) ?? 10;
  return nice * power * 4;
}

interface TrendChartProps {
  data: { date: string; count: number }[];
  /** Series name, shown in the tooltip and the table view. */
  label: string;
  dateLabel: string;
  emptyText: string;
}

/**
 * Applications per day: one area series with a crosshair tooltip. Hover or use the
 * arrow keys to read a day; a hidden table carries the same numbers for screen readers.
 */
export function TrendChart({ data, label, dateLabel, emptyText }: TrendChartProps) {
  const { formatDate, formatNumber } = useAdminI18n();
  const gradientId = useId();
  const plotRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  const max = Math.max(0, ...data.map((item) => item.count));
  const top = niceTop(max);
  const last = data.length - 1;
  const x = (index: number) => (last === 0 ? 50 : (index / last) * 100);
  const y = (value: number) => 100 - (value / top) * 100;

  const { line, area } = useMemo(() => {
    const points = data.map((item, index) => `${x(index)},${y(item.count)}`);
    return { line: `M${points.join(" L")}`, area: `M0,100 L${points.join(" L")} L100,100 Z` };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data, top]);

  // Dates arrive as YYYY-MM-DD; noon UTC keeps them on the same calendar day in any time zone.
  const asDate = (key: string) => new Date(`${key}T12:00:00Z`);
  const ticks = [0, 1, 2, 3, 4].map((step) => (top / 4) * step);
  const xLabels = [0, Math.round(last / 2), last];

  const pick = (clientX: number) => {
    const box = plotRef.current?.getBoundingClientRect();
    if (!box || box.width === 0) return;
    const ratio = Math.min(1, Math.max(0, (clientX - box.left) / box.width));
    setActive(Math.round(ratio * last));
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight" && event.key !== "Home" && event.key !== "End") return;
    event.preventDefault();
    setActive((current) => {
      if (event.key === "Home") return 0;
      if (event.key === "End") return last;
      const from = current ?? last;
      return Math.min(last, Math.max(0, from + (event.key === "ArrowRight" ? 1 : -1)));
    });
  };

  const point = active === null ? null : data[active];

  return (
    <div className="grid gap-2">
      <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
        {/* Y axis */}
        <div aria-hidden className="relative h-56 w-6 text-right text-[11px] text-muted-foreground tabular-nums">
          {ticks.map((tick) => (
            <span key={tick} className="absolute right-0 -translate-y-1/2" style={{ top: `${y(tick)}%` }}>
              {formatNumber(tick)}
            </span>
          ))}
        </div>

        <div
          ref={plotRef}
          role="img"
          tabIndex={0}
          aria-label={`${label}: ${data.map((item) => `${formatDate(asDate(item.date), "short")} ${item.count}`).join(", ")}`}
          className="relative h-56 cursor-crosshair touch-pan-y rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/40"
          onPointerMove={(event) => pick(event.clientX)}
          onPointerDown={(event) => pick(event.clientX)}
          onPointerLeave={() => setActive(null)}
          onBlur={() => setActive(null)}
          onKeyDown={onKeyDown}
        >
          {/* Grid */}
          {ticks.map((tick) => (
            <span
              key={tick}
              aria-hidden
              className={cn("absolute inset-x-0 border-t", tick === 0 ? "border-border" : "border-dashed border-border/60")}
              style={{ top: `${y(tick)}%` }}
            />
          ))}

          <svg aria-hidden viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible">
            <defs>
              <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
                <stop offset="0%" stopColor="var(--chart-1)" stopOpacity="0.28" />
                <stop offset="100%" stopColor="var(--chart-1)" stopOpacity="0" />
              </linearGradient>
            </defs>
            <path d={area} fill={`url(#${gradientId})`} />
            <path d={line} fill="none" stroke="var(--chart-1)" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" vectorEffect="non-scaling-stroke" />
          </svg>

          {max === 0 && (
            <p className="absolute inset-0 grid place-items-center px-6 text-center text-sm text-muted-foreground">{emptyText}</p>
          )}

          {point && active !== null && (
            <>
              <span aria-hidden className="pointer-events-none absolute inset-y-0 border-l border-foreground/25" style={{ left: `${x(active)}%` }} />
              <span
                aria-hidden
                className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[var(--chart-1)] ring-2 ring-card"
                style={{ left: `${x(active)}%`, top: `${y(point.count)}%` }}
              />
              <div
                role="status"
                className={cn(
                  "pointer-events-none absolute top-1 z-10 grid min-w-32 gap-0.5 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-lg",
                  x(active) > 60 ? "-translate-x-[calc(100%+10px)]" : "translate-x-2.5",
                )}
                style={{ left: `${x(active)}%` }}
              >
                <span className="text-muted-foreground">{formatDate(asDate(point.date), "long")}</span>
                <span className="flex items-center gap-2">
                  <span aria-hidden className="h-0.5 w-3 rounded-full bg-[var(--chart-1)]" />
                  {label}
                  <span className="ml-auto pl-3 font-semibold tabular-nums">{formatNumber(point.count)}</span>
                </span>
              </div>
            </>
          )}
        </div>

        {/* X axis */}
        <span aria-hidden />
        <div aria-hidden className="relative mt-2 h-4 text-[11px] text-muted-foreground">
          {data.length > 0 &&
            xLabels.map((index, position) => (
              <span
                key={index}
                className={cn("absolute whitespace-nowrap", position === 0 ? "left-0" : position === 2 ? "right-0" : "-translate-x-1/2")}
                style={position === 1 ? { left: `${x(index)}%` } : undefined}
              >
                {formatDate(asDate(data[index].date), "short")}
              </span>
            ))}
        </div>
      </div>

      <table className="sr-only">
        <caption>{label}</caption>
        <thead>
          <tr>
            <th scope="col">{dateLabel}</th>
            <th scope="col">{label}</th>
          </tr>
        </thead>
        <tbody>
          {data.map((item) => (
            <tr key={item.date}>
              <td>{formatDate(asDate(item.date), "long")}</td>
              <td>{item.count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export interface BarItem {
  key: string;
  label: string;
  value: number;
}

/**
 * Ranked horizontal bars in one hue: every bar carries its label and value, so the
 * numbers read without hovering.
 */
export function BarList({ items, emptyText, total }: { items: BarItem[]; emptyText: string; total?: number }) {
  const { formatNumber } = useAdminI18n();
  const max = Math.max(0, ...items.map((item) => item.value));
  if (max === 0) return <p className="grid min-h-40 place-items-center text-center text-sm text-muted-foreground">{emptyText}</p>;

  return (
    <ul className="grid gap-3.5">
      {items.map((item) => {
        const share = total ? Math.round((item.value / total) * 100) : null;
        return (
          <li key={item.key} className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium">{item.label}</span>
              <span className="shrink-0 tabular-nums">
                <span className="font-semibold">{formatNumber(item.value)}</span>
                {share !== null && <span className="ml-1.5 text-xs text-muted-foreground">{share}%</span>}
              </span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-[var(--chart-1)] transition-[width] duration-700 ease-out"
                style={{ width: `${(item.value / max) * 100}%`, minWidth: item.value > 0 ? 6 : 0 }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export interface StackedRow {
  key: string;
  label: string;
  published: number;
  draft: number;
}

/**
 * Published vs draft per section: two-part bars on one shared scale, with a legend
 * and both numbers next to each bar.
 */
export function StackedBars({ rows, labels }: { rows: StackedRow[]; labels: { published: string; draft: string } }) {
  const { formatNumber } = useAdminI18n();
  const max = Math.max(1, ...rows.map((row) => row.published + row.draft));

  return (
    <div className="grid gap-4">
      <ul className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-sm bg-[var(--chart-1)]" />
          {labels.published}
        </li>
        <li className="flex items-center gap-1.5">
          <span aria-hidden className="size-2.5 rounded-sm bg-[#c27803] dark:bg-[#f0b43c]" />
          {labels.draft}
        </li>
      </ul>
      <ul className="grid gap-3.5">
        {rows.map((row) => (
          <li key={row.key} className="grid gap-1.5">
            <div className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate font-medium">{row.label}</span>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
                <span className="font-semibold text-foreground">{formatNumber(row.published)}</span> {labels.published.toLowerCase()}
                {row.draft > 0 && (
                  <>
                    {" · "}
                    <span className="font-semibold text-foreground">{formatNumber(row.draft)}</span> {labels.draft.toLowerCase()}
                  </>
                )}
              </span>
            </div>
            <div
              className="flex h-2.5 gap-0.5 overflow-hidden rounded-full bg-muted"
              role="img"
              aria-label={`${row.label}: ${labels.published} ${row.published}, ${labels.draft} ${row.draft}`}
            >
              {row.published > 0 && (
                <div className="h-full rounded-full bg-[var(--chart-1)] transition-[width] duration-700 ease-out" style={{ width: `${(row.published / max) * 100}%` }} />
              )}
              {row.draft > 0 && (
                <div className="h-full rounded-full bg-[#c27803] dark:bg-[#f0b43c] transition-[width] duration-700 ease-out" style={{ width: `${(row.draft / max) * 100}%` }} />
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
