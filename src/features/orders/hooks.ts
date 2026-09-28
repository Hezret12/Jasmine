"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import type { ListParams } from "@/lib/types";
import { ordersApi } from "@/features/orders/api";
import type { OrderFilters } from "@/features/orders/types";

export function useOrders(params: ListParams<OrderFilters>) {
  return useAsyncData(`orders:${JSON.stringify(params)}`, () => ordersApi.list(params));
}

export function useRecentOrders(limit = 6) {
  return useAsyncData(`orders:recent:${limit}`, () => ordersApi.recent(limit));
}
