"use client";

import { useAsyncData } from "@/hooks/use-async-data";
import { dashboardApi } from "@/features/dashboard/api";

export function useDashboardOverview() {
  return useAsyncData("dashboard", () => dashboardApi.getOverview());
}
