/**
 * Helpers used by feature `api.ts` files while the app runs on mock data.
 * Once the real backend is connected these helpers are no longer needed.
 */
import { MOCK_LATENCY_MS } from "@/lib/constants";
import type { ListParams, Paginated } from "@/lib/types";

export function simulateLatency(ms = MOCK_LATENCY_MS) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

export async function mockResponse<T>(data: T, ms?: number): Promise<T> {
  await simulateLatency(ms);
  return structuredClone(data);
}

export function paginate<T>(items: T[], page: number, pageSize: number): Paginated<T> {
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const safePage = Math.min(Math.max(1, page), pageCount);
  const start = (safePage - 1) * pageSize;
  return {
    items: items.slice(start, start + pageSize),
    total: items.length,
    page: safePage,
    pageSize,
    pageCount,
  };
}

/** Generic search + filter + sort + paginate pipeline mirroring a typical REST list endpoint. */
export function queryCollection<T extends object>(
  collection: T[],
  params: ListParams<object>,
  options: { searchFields: (keyof T)[] },
): Paginated<T> {
  const search = params.search?.trim().toLowerCase();
  let result = collection;

  if (search) {
    result = result.filter((item) =>
      options.searchFields.some((field) => String(item[field] ?? "").toLowerCase().includes(search)),
    );
  }

  for (const [key, value] of Object.entries(params.filters ?? {})) {
    if (value === undefined || value === "" || value === "all") continue;
    result = result.filter((item) => String(item[key as keyof T]) === value);
  }

  if (params.sort) {
    const { id, direction } = params.sort;
    const factor = direction === "asc" ? 1 : -1;
    result = [...result].sort((a, b) => {
      const av = a[id as keyof T];
      const bv = b[id as keyof T];
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * factor;
      return String(av).localeCompare(String(bv)) * factor;
    });
  }

  return paginate(result, params.page, params.pageSize);
}
