export type SortDirection = "asc" | "desc";

export interface SortState {
  id: string;
  direction: SortDirection;
}

/** What a list shows: search, sorting and filters, without the position in it. */
export interface ListQuery<TFilters = Record<string, string>> {
  search?: string;
  sort?: SortState | null;
  filters?: TFilters;
}

/** One slice of a list, for infinite scrolling: skip `offset` rows, return up to `limit`. */
export interface ListParams<TFilters = Record<string, string>> extends ListQuery<TFilters> {
  offset: number;
  limit: number;
}

export interface ListPage<T> {
  items: T[];
  /** Rows matching the query, across every page. */
  total: number;
  /** Where the next slice starts, or `null` when this was the last one. */
  nextOffset: number | null;
}

export type Option<TValue extends string = string> = {
  value: TValue;
  label: string;
};
