"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import type { ListParams } from "@/lib/types";
import { usersApi } from "@/features/users/api";
import type { UserFilters } from "@/features/users/types";

export function useUsers(params: ListParams<UserFilters>) {
  return useAsyncData(`users:${JSON.stringify(params)}`, () => usersApi.list(params));
}

export function useUser(id: string) {
  return useAsyncData(`user:${id}`, () => usersApi.get(id));
}
