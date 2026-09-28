"use client";

import { ChevronLeftIcon, ChevronRightIcon, ChevronsLeftIcon, ChevronsRightIcon } from "lucide-react";

import { PAGE_SIZE_OPTIONS } from "@/lib/constants";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface DataPaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
}

function getPageNumbers(page: number, pageCount: number): (number | "ellipsis")[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, i) => i + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, "ellipsis", pageCount];
  if (page >= pageCount - 3) return [1, "ellipsis", ...Array.from({ length: 5 }, (_, i) => pageCount - 4 + i)];
  return [1, "ellipsis", page - 1, page, page + 1, "ellipsis", pageCount];
}

export function DataPagination({ page, pageSize, total, onPageChange, onPageSizeChange, className }: DataPaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const from = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);

  return (
    <div className={cn("flex flex-col-reverse items-center justify-between gap-3 sm:flex-row", className)}>
      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <p>
          Showing <span className="font-medium text-foreground">{formatNumber(from)}</span>–
          <span className="font-medium text-foreground">{formatNumber(to)}</span> of{" "}
          <span className="font-medium text-foreground">{formatNumber(total)}</span>
        </p>
        {onPageSizeChange && (
          <div className="hidden items-center gap-2 md:flex">
            <span>Rows</span>
            <Select value={String(pageSize)} onValueChange={(value) => onPageSizeChange(Number(value))}>
              <SelectTrigger size="sm" className="w-[72px]" aria-label="Rows per page">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PAGE_SIZE_OPTIONS.map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <nav aria-label="Pagination" className="flex items-center gap-1">
        <Button
          variant="outline"
          size="icon-sm"
          className="hidden sm:inline-flex"
          onClick={() => onPageChange(1)}
          disabled={page <= 1}
          aria-label="First page"
        >
          <ChevronsLeftIcon />
        </Button>
        <Button variant="outline" size="sm" onClick={() => onPageChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeftIcon />
          <span className="sm:hidden">Prev</span>
        </Button>

        <div className="hidden items-center gap-1 sm:flex">
          {getPageNumbers(page, pageCount).map((item, index) =>
            item === "ellipsis" ? (
              <span key={`ellipsis-${index}`} className="px-1.5 text-sm text-muted-foreground">
                …
              </span>
            ) : (
              <Button
                key={item}
                variant={item === page ? "secondary" : "ghost"}
                size="icon-sm"
                onClick={() => onPageChange(item)}
                aria-current={item === page ? "page" : undefined}
                className={cn("tabular-nums", item === page && "border border-border font-semibold")}
              >
                {item}
              </Button>
            ),
          )}
        </div>
        <span className="px-2 text-sm text-muted-foreground tabular-nums sm:hidden">
          {page} / {pageCount}
        </span>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onPageChange(page + 1)}
          disabled={page >= pageCount}
          aria-label="Next page"
        >
          <span className="sm:hidden">Next</span>
          <ChevronRightIcon />
        </Button>
        <Button
          variant="outline"
          size="icon-sm"
          className="hidden sm:inline-flex"
          onClick={() => onPageChange(pageCount)}
          disabled={page >= pageCount}
          aria-label="Last page"
        >
          <ChevronsRightIcon />
        </Button>
      </nav>
    </div>
  );
}
