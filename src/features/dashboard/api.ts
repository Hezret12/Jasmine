/**
 * Dashboard API — MOCK implementation. Later: GET /dashboard/overview
 *
 * Counts are derived from the catalog, news and users APIs, so creating or
 * deleting something in the admin is reflected here straight away.
 */
import { mockResponse } from "@/lib/mock";
import { catalogApi } from "@/features/catalog/api";
import { mockActivity, mockVisits } from "@/features/dashboard/mockData";
import type { DashboardOverview } from "@/features/dashboard/types";
import { newsApi } from "@/features/news/api";
import { mockUsers } from "@/features/users/mockData";

const EVERYTHING = { page: 1, pageSize: 1000 };

export const dashboardApi = {
  async getOverview(): Promise<DashboardOverview> {
    const [products, news] = await Promise.all([catalogApi.list(EVERYTHING), newsApi.list(EVERYTHING)]);
    const published = <T extends { status: string }>(items: T[]) => items.filter((item) => item.status === "published").length;
    const publishedProducts = published(products.items);
    const publishedNews = published(news.items);

    return mockResponse(
      {
        stats: {
          publishedProducts,
          publishedNews,
          drafts: products.total - publishedProducts + (news.total - publishedNews),
          teamMembers: mockUsers.length,
        },
        visits: mockVisits,
        activity: mockActivity,
      },
      200,
    );
  },
};
