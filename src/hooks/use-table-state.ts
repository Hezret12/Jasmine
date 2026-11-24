"use client";

import { useMemo, useState } from "react";

import { SEARCH_DEBOUNCE_MS } from "@/lib/constants";
import type { ListQuery, SortState } from "@/lib/types";
import { useDebouncedValue } from "@/hooks/use-debounced-value";

interface Options<TFilters extends Record<string, string | undefined>> {
  initialFilters: TFilters;
  initialSort?: SortState | null;
}

/** Local state for list pages: search, filters and sorting. Rows load as the list scrolls. */
export function useTableState<TFilters extends Record<string, string | undefined>>({
  initialFilters,
  initialSort = null,
}: Options<TFilters>) {
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<TFilters>(initialFilters);
  const [sort, setSort] = useState<SortState | null>(initialSort);
  const debouncedSearch = useDebouncedValue(search, SEARCH_DEBOUNCE_MS);

  const setFilter = <K extends keyof TFilters>(key: K, value: TFilters[K]) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  const resetFilters = () => {
    setSearch("");
    setFilters(initialFilters);
  };

  const hasActiveFilters =
    search.trim() !== "" || Object.entries(filters).some(([key, value]) => initialFilters[key] !== value);

  const query = useMemo<ListQuery<TFilters>>(() => ({ search: debouncedSearch, sort, filters }), [debouncedSearch, sort, filters]);

  return { search, setSearch, filters, setFilter, sort, setSort, resetFilters, hasActiveFilters, query };
}
