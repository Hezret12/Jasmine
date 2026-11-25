"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { distributorsApi } from "@/features/distributors/api";

export function useDistributorList(query: ListQuery<Record<string, never>>) {
  return useInfiniteList("distributors", query, distributorsApi.list);
}

export function useDistributor(id: string) {
  return useAsyncData(`distributor:${id}`, () => distributorsApi.get(id));
}
