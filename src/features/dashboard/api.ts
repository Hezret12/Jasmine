/**
 * Dashboard API — MOCK implementation. Later: GET /dashboard/overview?range=30d
 */
import { mockResponse } from "@/lib/mock";
import { mockDashboard } from "@/features/dashboard/mockData";
import type { DashboardOverview } from "@/features/dashboard/types";

export const dashboardApi = {
  getOverview(): Promise<DashboardOverview> {
    return mockResponse(mockDashboard, 800);
  },
};
