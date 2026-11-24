"use client";

import { unwrap } from "@/lib/action-result";
import { useAsyncData } from "@/hooks/use-async-data";
import { getDashboardOverview } from "@/features/dashboard/actions";

export function useDashboardOverview() {
  return useAsyncData("dashboard", () => unwrap(getDashboardOverview()));
}
