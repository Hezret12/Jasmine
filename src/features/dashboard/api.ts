/**
 * Dashboard API: everything is derived from the other features' APIs, so it
 * follows them when they move from mock data to the database.
 */
import { applicationsApi, vacanciesApi } from "@/features/careers/api";
import { catalogApi } from "@/features/catalog/api";
import { certificatesApi } from "@/features/certificates/api";
import type { DashboardOverview, DraftItem } from "@/features/dashboard/types";
import { newsApi } from "@/features/news/api";

const EVERYTHING = { page: 1, pageSize: 1000 };
const NEW_APPLICATIONS_SHOWN = 5;

export const dashboardApi = {
  async getOverview(): Promise<DashboardOverview> {
    const [products, news, vacancies, certificates, alerts, applications] = await Promise.all([
      catalogApi.list({ ...EVERYTHING, filters: { status: "draft", category: "all" } }),
      newsApi.list({ ...EVERYTHING, filters: { status: "draft" } }),
      vacanciesApi.list({ ...EVERYTHING, filters: { status: "draft" } }),
      certificatesApi.list({ ...EVERYTHING, filters: { status: "draft", validity: "all" } }),
      certificatesApi.alerts(),
      applicationsApi.list({ page: 1, pageSize: NEW_APPLICATIONS_SHOWN, filters: { status: "new", vacancy: "all" } }),
    ]);

    const drafts: DraftItem[] = [
      ...products.items.map((item) => ({ section: "Product", title: item.name, href: `/admin/products/${item.slug}/edit` })),
      ...news.items.map((item) => ({ section: "News", title: item.title.ru, href: `/admin/news/${item.slug}/edit` })),
      ...vacancies.items.map((item) => ({ section: "Vacancy", title: item.title.ru, href: `/admin/vacancies/${item.slug}/edit` })),
      ...certificates.items.map((item) => ({ section: "Certificate", title: item.code, href: `/admin/certificates/${item.id}/edit` })),
    ];

    return { newApplications: { items: applications.items, total: applications.total }, drafts, certificates: alerts };
  },
};
