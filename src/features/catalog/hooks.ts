"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import type { ListParams } from "@/lib/types";
import { catalogApi } from "@/features/catalog/api";
import type { FlavorFilters } from "@/features/catalog/types";

export function useFlavors(params: ListParams<FlavorFilters>) {
  return useAsyncData(`flavors:${JSON.stringify(params)}`, () => catalogApi.list(params));
}

export function useFlavor(slug: string) {
  return useAsyncData(`flavor:${slug}`, () => catalogApi.get(slug));
}
