"use server";

/** The dashboard overview, read straight from the database for the signed-in staff member. */
import { count, desc, eq, sql } from "drizzle-orm";

import type { ActionResult } from "@/lib/action-result";
import { getAdminI18n } from "@/i18n/admin/server";
import { staffAction } from "@/server/action";
import { db } from "@/server/db";
import { application, certificate, news, product, vacancy } from "@/server/db/schema";
import { loadApplications } from "@/features/careers/data";
import { getCertificateAlerts } from "@/features/certificates/actions";
import type { DashboardOverview, DraftItem } from "@/features/dashboard/types";

const NEW_APPLICATIONS_SHOWN = 5;

export async function getDashboardOverview(): Promise<ActionResult<DashboardOverview>> {
  return staffAction("dashboard", async () => {
    const { locale } = await getAdminI18n();
    const isNew = eq(application.status, "new");
    const [applications, [{ total }], products, articles, vacancies, certificates, alerts] = await Promise.all([
      loadApplications({ where: isNew, limit: NEW_APPLICATIONS_SHOWN }),
      db.select({ total: count() }).from(application).where(isNew),
      db.select({ slug: product.slug, name: product.name }).from(product).where(eq(product.status, "draft")).orderBy(desc(product.updatedAt)),
      db.select({ slug: news.slug, title: sql<string>`${news.title}->>${locale}` }).from(news).where(eq(news.status, "draft")).orderBy(desc(news.updatedAt)),
      db.select({ slug: vacancy.slug, title: sql<string>`${vacancy.title}->>${locale}` }).from(vacancy).where(eq(vacancy.status, "draft")).orderBy(desc(vacancy.updatedAt)),
      db.select({ id: certificate.id, code: certificate.code }).from(certificate).where(eq(certificate.status, "draft")).orderBy(desc(certificate.updatedAt)),
      getCertificateAlerts(),
    ]);

    const drafts: DraftItem[] = [
      ...products.map((item) => ({ section: "product" as const, title: item.name, href: `/admin/products/${encodeURIComponent(item.slug)}/edit` })),
      ...articles.map((item) => ({ section: "news" as const, title: item.title, href: `/admin/news/${encodeURIComponent(item.slug)}/edit` })),
      ...vacancies.map((item) => ({ section: "vacancy" as const, title: item.title, href: `/admin/vacancies/${encodeURIComponent(item.slug)}/edit` })),
      ...certificates.map((item) => ({ section: "certificate" as const, title: item.code, href: `/admin/certificates/${item.id}/edit` })),
    ];

    return {
      newApplications: { items: applications, total },
      drafts,
      certificates: alerts.ok ? alerts.data : { expiring: [], expired: [] },
    };
  });
}
