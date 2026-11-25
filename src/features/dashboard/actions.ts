"use server";

/** The dashboard overview, read straight from the database for the signed-in staff member. */
import { and, count, desc, eq, gte, lt, sql } from "drizzle-orm";

import type { ActionResult } from "@/lib/action-result";
import { APP_TIMEZONE } from "@/lib/constants";
import { getAdminI18n } from "@/i18n/admin/server";
import { staffAction } from "@/server/action";
import { db } from "@/server/db";
import { application, certificate, news, product, vacancy } from "@/server/db/schema";
import { loadApplications } from "@/features/careers/data";
import { APPLICATION_STATUSES } from "@/features/careers/types";
import { getCertificateAlerts } from "@/features/certificates/actions";
import type { DashboardAnalytics, DashboardOverview, DraftItem } from "@/features/dashboard/types";

const NEW_APPLICATIONS_SHOWN = 5;
const TREND_DAYS = 30;
const TOP_VACANCIES = 5;

/** `YYYY-MM-DD` of a moment, in the app time zone. */
const dayKey = (date: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: APP_TIMEZONE }).format(date);

/** Counts published and draft rows of a content table in one query. */
function publishCounts(table: typeof product | typeof news | typeof vacancy | typeof certificate) {
  return db
    .select({
      published: sql<number>`count(*) filter (where ${table.status} = 'published')::int`,
      draft: sql<number>`count(*) filter (where ${table.status} = 'draft')::int`,
    })
    .from(table)
    .then(([row]) => row);
}

async function loadAnalytics(locale: string): Promise<DashboardAnalytics> {
  // Day boundaries follow the app time zone, so "today" matches what staff see on the clock.
  const today = sql`date_trunc('day', now() at time zone ${APP_TIMEZONE})`;
  const since = sql`((${today} - make_interval(days => ${TREND_DAYS - 1})) at time zone ${APP_TIMEZONE})`;
  const before = sql`((${today} - make_interval(days => ${TREND_DAYS * 2 - 1})) at time zone ${APP_TIMEZONE})`;
  const day = sql<string>`to_char(${application.createdAt} at time zone ${APP_TIMEZONE}, 'YYYY-MM-DD')`;

  const [daily, [{ previous }], statuses, vacancies, products, articles, jobs, certificates] = await Promise.all([
    db.select({ day, count: count() }).from(application).where(gte(application.createdAt, since)).groupBy(sql`1`), // by position: the expression carries bound parameters
    db.select({ previous: count() }).from(application).where(and(gte(application.createdAt, before), lt(application.createdAt, since))),
    db.select({ status: application.status, count: count() }).from(application).groupBy(application.status),
    db
      .select({
        // The vacancy's current title in the admin language; the saved title if the vacancy is gone.
        title: sql<string | null>`coalesce(nullif(${vacancy.title}->>${locale}, ''), ${vacancy.title}->>'tk', ${application.vacancyTitle})`,
        count: count(),
      })
      .from(application)
      .leftJoin(vacancy, eq(vacancy.id, application.vacancyId))
      .groupBy(sql`1`)
      .orderBy(desc(count()))
      .limit(TOP_VACANCIES),
    publishCounts(product),
    publishCounts(news),
    publishCounts(vacancy),
    publishCounts(certificate),
  ]);

  const perDay = new Map(daily.map((row) => [row.day, row.count]));
  const now = Date.now();
  const days = Array.from({ length: TREND_DAYS }, (_, index) => {
    const date = dayKey(new Date(now - (TREND_DAYS - 1 - index) * 86_400_000));
    return { date, count: perDay.get(date) ?? 0 };
  });
  const byStatus = Object.fromEntries(APPLICATION_STATUSES.map((status) => [status, 0])) as DashboardAnalytics["byStatus"];
  for (const row of statuses) byStatus[row.status] = row.count;

  return {
    daily: days,
    last30: days.reduce((sum, item) => sum + item.count, 0),
    previous30: previous,
    byStatus,
    byVacancy: vacancies,
    content: [
      { section: "product", ...products },
      { section: "news", ...articles },
      { section: "vacancy", ...jobs },
      { section: "certificate", ...certificates },
    ],
  };
}

export async function getDashboardOverview(): Promise<ActionResult<DashboardOverview>> {
  return staffAction("dashboard", async () => {
    const { locale } = await getAdminI18n();
    const isNew = eq(application.status, "new");
    const [applications, [{ total }], products, articles, vacancies, certificates, alerts, analytics] = await Promise.all([
      loadApplications({ where: isNew, limit: NEW_APPLICATIONS_SHOWN }),
      db.select({ total: count() }).from(application).where(isNew),
      db.select({ slug: product.slug, name: product.name }).from(product).where(eq(product.status, "draft")).orderBy(desc(product.updatedAt)),
      db.select({ slug: news.slug, title: sql<string>`coalesce(nullif(${news.title}->>${locale}, ''), ${news.title}->>'tk')` }).from(news).where(eq(news.status, "draft")).orderBy(desc(news.updatedAt)),
      db.select({ slug: vacancy.slug, title: sql<string>`coalesce(nullif(${vacancy.title}->>${locale}, ''), ${vacancy.title}->>'tk')` }).from(vacancy).where(eq(vacancy.status, "draft")).orderBy(desc(vacancy.updatedAt)),
      db.select({ id: certificate.id, code: certificate.code }).from(certificate).where(eq(certificate.status, "draft")).orderBy(desc(certificate.updatedAt)),
      getCertificateAlerts(),
      loadAnalytics(locale),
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
      analytics,
    };
  });
}
