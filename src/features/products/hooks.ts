"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import type { ListParams } from "@/lib/types";
import { productsApi } from "@/features/products/api";
import type { ProductFilters } from "@/features/products/types";

export function useProducts(params: ListParams<ProductFilters>) {
  return useAsyncData(`products:${JSON.stringify(params)}`, () => productsApi.list(params));
}

export function useProduct(id: string) {
  return useAsyncData(`product:${id}`, () => productsApi.get(id));
}
