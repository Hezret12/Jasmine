"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { useInfiniteList } from "@/hooks/use-infinite-list";
import type { ListQuery } from "@/lib/types";
import { usersApi } from "@/features/users/api";
import type { UserFilters } from "@/features/users/types";

export function useUsers(query: ListQuery<UserFilters>) {
  return useInfiniteList("users", query, usersApi.list);
}

export function useUser(id: string) {
  return useAsyncData(`user:${id}`, () => usersApi.get(id));
}
