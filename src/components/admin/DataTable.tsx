"use client";

import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";

import { cn } from "@/lib/utils";
import type { SortState } from "@/lib/types";
import { Skeleton } from "@/components/ui/skeleton";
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
}: DataTableProps<T>) {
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
      className={cn("transition-opacity", isRefetching && "pointer-events-none opacity-60", className)}
    >
      {/* Desktop / tablet */}
      <div className="hidden md:block">
        <Table>
          <TableHeader>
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
    </div>
  );
}
