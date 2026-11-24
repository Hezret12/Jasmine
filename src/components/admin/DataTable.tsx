"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SortState } from "@/lib/types";
import { useAdminI18n } from "@/components/admin/AdminI18nProvider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Spinner } from "@/components/ui/spinner";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export interface DataTableColumn<T> {
  id: string;
  header: React.ReactNode;
  cell: (row: T) => React.ReactNode;
  sortable?: boolean;
  /** Applied to both header and cells (width, alignment, responsive visibility). */
  className?: string;
  /**
   * Role on small screens, where rows render as cards:
   *  - "primary": card title area
   *  - "actions": top-right of the card
   *  - "hidden": not shown on mobile
   *  - default: label/value row
   */
  mobile?: "primary" | "actions" | "hidden";
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[] | undefined;
  getRowId: (row: T) => string;
  isLoading?: boolean;
  loadingRows?: number;
  /** Rendered instead of rows when there is no data. */
  emptyState?: React.ReactNode;
  sort?: SortState | null;
  onSortChange?: (sort: SortState | null) => void;
  onRowClick?: (row: T) => void;
  className?: string;
  /** Infinite scrolling: more rows exist after the loaded ones. */
  hasMore?: boolean;
  isLoadingMore?: boolean;
  onLoadMore?: () => void;
  /** Rows matching the query in total, for the end-of-list note. */
  total?: number;
}

/**
 * Bottom of an infinite list: loads the next slice when it comes near the viewport
 * (with a button as a fallback), and says when everything is shown.
 */
function InfiniteFooter({
  hasMore,
  isLoadingMore,
  onLoadMore,
  total,
  root,
  className,
}: {
  hasMore: boolean;
  isLoadingMore: boolean;
  onLoadMore: () => void;
  total: number;
  /** The element that scrolls the list (`null` until it mounts); omit it when the page scrolls. */
  root?: Element | null;
  className?: string;
}) {
  const { t, plural } = useAdminI18n();
  const sentinel = useRef<HTMLDivElement>(null);
  const load = useEffectEvent(() => onLoadMore());

  useEffect(() => {
    const element = sentinel.current;
    // Watching the page while the scrolling box is still mounting would load everything at once.
    if (!element || !hasMore || root === null) return;
    const observer = new IntersectionObserver((entries) => entries.some((entry) => entry.isIntersecting) && load(), { root, rootMargin: "600px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [hasMore, root]);

  return (
    <div ref={sentinel} className={cn("flex min-h-14 items-center justify-center border-t px-4 py-3 text-sm text-muted-foreground", className)}>
      {isLoadingMore ? (
        <span className="inline-flex items-center gap-2" role="status">
          <Spinner />
          {t.shell.infinite.loadingMore}
        </span>
      ) : hasMore ? (
        <Button variant="ghost" size="sm" onClick={onLoadMore}>
          {t.shell.infinite.loadMore}
        </Button>
      ) : (
        <span>{plural(total, t.shell.infinite.allShown)}</span>
      )}
    </div>
  );
}

function SortIcon({ direction }: { direction?: "asc" | "desc" }) {
  if (direction === "asc") return <ArrowUpIcon className="size-3.5 text-foreground" />;
  if (direction === "desc") return <ArrowDownIcon className="size-3.5 text-foreground" />;
  return <ArrowUpDownIcon className="size-3.5 opacity-50" />;
}

/**
 * Generic, presentation-only data table.
 * ≥768px renders a real <table> (horizontally scrollable inside its container);
 * below that, each row becomes a stacked card so the page never overflows.
 */
export function DataTable<T>({
  columns,
  data,
  getRowId,
  isLoading = false,
  loadingRows = 5,
  emptyState,
  sort,
  onSortChange,
  onRowClick,
  className,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
  total,
}: DataTableProps<T>) {
  // The desktop table scrolls inside its card; the footer watches that box, not the page.
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const showSkeleton = isLoading && !data;
  const isRefetching = isLoading && !!data;
  const rows = data ?? [];

  const toggleSort = (columnId: string) => {
    if (!onSortChange) return;
    if (sort?.id !== columnId) onSortChange({ id: columnId, direction: "asc" });
    else if (sort.direction === "asc") onSortChange({ id: columnId, direction: "desc" });
    else onSortChange(null);
  };

  if (!showSkeleton && rows.length === 0) return <>{emptyState}</>;

  const primary = columns.find((c) => c.mobile === "primary");
  const actions = columns.find((c) => c.mobile === "actions");
  const fields = columns.filter((c) => !c.mobile);

  return (
    <div
      aria-busy={isLoading}
      className={cn("transition-opacity md:flex md:min-h-0 md:flex-1 md:flex-col", isRefetching && "pointer-events-none opacity-60", className)}
    >
      {/* Desktop / tablet: fills the card and scrolls on its own, header row pinned. */}
      <div ref={setScroller} className="hidden min-h-0 flex-1 overflow-auto overscroll-contain md:block">
        <Table bare>
          <TableHeader className="sticky top-0 z-10 bg-card shadow-[inset_0_-1px_0_var(--border)] [&_tr]:border-b-0">
            <TableRow className="hover:bg-transparent">
              {columns.map((column) => {
                const direction = sort?.id === column.id ? sort.direction : undefined;
                return (
                  <TableHead
                    key={column.id}
                    className={column.className}
                    aria-sort={direction ? (direction === "asc" ? "ascending" : "descending") : undefined}
                  >
                    {column.sortable && onSortChange ? (
                      <button
                        type="button"
                        onClick={() => toggleSort(column.id)}
                        className="-mx-1 inline-flex items-center gap-1.5 rounded px-1 py-0.5 uppercase hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring/40 focus-visible:outline-none"
                      >
                        {column.header}
                        <SortIcon direction={direction} />
                      </button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {showSkeleton
              ? Array.from({ length: loadingRows }, (_, index) => (
                  <TableRow key={index} className="hover:bg-transparent">
                    {columns.map((column) => (
                      <TableCell key={column.id} className={column.className}>
                        <Skeleton className={cn("h-4", column.mobile === "primary" ? "w-40" : "w-20")} />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              : rows.map((row) => (
                  <TableRow
                    key={getRowId(row)}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                    className={cn(onRowClick && "cursor-pointer")}
                  >
                    {columns.map((column) => (
                      <TableCell key={column.id} className={column.className}>
                        {column.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                ))}
          </TableBody>
        </Table>
        {onLoadMore && !showSkeleton && (
          <InfiniteFooter hasMore={hasMore} isLoadingMore={isLoadingMore} onLoadMore={onLoadMore} total={total ?? rows.length} root={scroller} />
        )}
      </div>

      {/* Mobile cards */}
      <ul className="divide-y md:hidden">
        {showSkeleton
          ? Array.from({ length: loadingRows }, (_, index) => (
              <li key={index} className="grid gap-3 p-4">
                <Skeleton className="h-5 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </li>
            ))
          : rows.map((row) => (
              <li key={getRowId(row)} className="grid gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                  <div
                    className={cn("min-w-0 flex-1", onRowClick && "cursor-pointer")}
                    onClick={onRowClick ? () => onRowClick(row) : undefined}
                  >
                    {primary?.cell(row)}
                  </div>
                  {actions && <div className="-mt-1 -mr-2 shrink-0">{actions.cell(row)}</div>}
                </div>
                {fields.length > 0 && (
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-sm">
                    {fields.map((column) => (
                      <div key={column.id} className="grid min-w-0 gap-0.5">
                        <dt className="text-xs text-muted-foreground">{column.header}</dt>
                        <dd className="min-w-0 truncate">{column.cell(row)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
      </ul>

      {/* Phones scroll the page; display:none keeps this one from loading on desktop. */}
      {onLoadMore && !showSkeleton && (
        <InfiniteFooter hasMore={hasMore} isLoadingMore={isLoadingMore} onLoadMore={onLoadMore} total={total ?? rows.length} className="md:hidden" />
      )}
    </div>
  );
}
