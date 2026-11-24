"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { categoriesApi } from "@/features/categories/api";

export function useCategoryList(query: ListQuery<Record<string, never>>) {
  return useInfiniteList("categories", query, categoriesApi.list);
}

export function useCategoryOptions(reloadKey = 0) {
  return useAsyncData(`category-options:${reloadKey}`, () => categoriesApi.options());
}

export function useCategory(id: string) {
  return useAsyncData(`category:${id}`, () => categoriesApi.get(id));
}
