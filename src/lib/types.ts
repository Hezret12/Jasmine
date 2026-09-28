export type SortDirection = "asc" | "desc";

export interface SortState {
  id: string;
  direction: SortDirection;
}

export interface ListParams<TFilters = Record<string, string>> {
  page: number;
  pageSize: number;
  search?: string;
  sort?: SortState | null;
  filters?: TFilters;
}

export interface Paginated<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
}

export type Option<TValue extends string = string> = {
  value: TValue;
  label: string;
};
