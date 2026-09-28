"use client";

import { useMemo, useState } from "react";

import { DEFAULT_PAGE_SIZE, SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import type { ListParams, SortState } from "@/lib/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

interface Options<TFilters extends Record<string, string | undefined>> {
  initialFilters: TFilters;
  initialSort?: SortState | null;
  pageSize?: number;
}

/** Local state for list pages: search, filters, sorting and pagination. */
export function useTableState<TFilters extends Record<string, string | undefined>>({
  initialFilters,
  initialSort = null,
  pageSize: initialPageSize = DEFAULT_PAGE_SIZE,
}: Options<TFilters>) {
  const [search, setSearchValue] = useState("");
  const [filters, setFilters] = useState<TFilters>(initialFilters);
  const [sort, setSortValue] = useState<SortState | null>(initialSort);
  const [page, setPage] = useState(1);
  const [pageSize, setPageSizeValue] = useState(initialPageSize);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const setSearch = (value: string) => {
    setSearchValue(value);
    setPage(1);
  };

  const setFilter = <K extends keyof TFilters>(key: K, value: TFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
    setPage(1);
  };

  const setSort = (value: SortState | null) => {
    setSortValue(value);
    setPage(1);
  };

  const setPageSize = (value: number) => {
    setPageSizeValue(value);
    setPage(1);
  };

  const resetFilters = () => {
    setSearchValue("");
    setFilters(initialFilters);
    setPage(1);
  };

  const hasActiveFilters =
    search.trim() !== "" || Object.entries(filters).some(([key, value]) => initialFilters[key] !== value);

  const params = useMemo<ListParams<TFilters>>(
    () => ({ page, pageSize, search: debouncedSearch, sort, filters }),
    [page, pageSize, debouncedSearch, sort, filters],
  );

  return {
    search,
    setSearch,
    filters,
    setFilter,
    sort,
    setSort,
    page,
    setPage,
    pageSize,
    setPageSize,
    resetFilters,
    hasActiveFilters,
    params,
  };
}
