"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { catalogApi } from "@/features/catalog/api";
import type { FlavorFilters } from "@/features/catalog/types";

export function useFlavors(query: ListQuery<FlavorFilters>) {
  return useInfiniteList("flavors", query, catalogApi.list);
}

export function useFlavor(slug: string) {
  return useAsyncData(`flavor:${slug}`, () => catalogApi.get(slug));
}
