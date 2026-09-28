"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { dashboardApi } from "@/features/dashboard/api";

export function useDashboardOverview(range: string) {
  return useAsyncData(`dashboard:${range}`, () => dashboardApi.getOverview());
}
