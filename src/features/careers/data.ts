/**
 * Reading vacancies and applications from the database: the shapes the admin and
 * the site share, and the cached queries of the public careers pages.
 */
import "server-only";

import { and, asc, count, desc, eq, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { withTurkmenFallback } from "@/lib/localized";

import { db } from "@/server/db";
import { application, media, vacancy } from "@/server/db/schema";
import { mediaUrl } from "@/server/media";
import type { Vacancy, VacancyApplication } from "@/features/careers/types";

/** Cache tag of everything the site shows from the careers section. */
export const CAREERS_TAG = "careers";

type VacancyRow = typeof vacancy.$inferSelect;

export function toVacancy(row: VacancyRow): Vacancy {
  return {
    slug: row.slug,
    status: row.status,
    publishedAt: row.publishedAt,
    employmentType: row.employmentType,
    title: row.title,
    department: row.department,
    location: row.location,
    summary: row.summary,
    responsibilities: row.responsibilities,
    requirements: row.requirements,
    benefits: row.benefits,
  };
}

/** A vacancy with the number of applications it has received (for the admin list). */
export type VacancyWithCount = Vacancy & { applicationCount: number };

export async function loadVacancies({
  where,
  orderBy = [desc(vacancy.publishedAt)],
  offset = 0,
  limit,
}: { where?: SQL; orderBy?: SQL[]; offset?: number; limit?: number } = {}): Promise<VacancyWithCount[]> {
  const applications = db
    .select({ vacancyId: application.vacancyId, total: count().as("total") })
    .from(application)
    .groupBy(application.vacancyId)
    .as("applications");
  let query = db
    .select({ row: vacancy, total: applications.total })
    .from(vacancy)
    .leftJoin(applications, eq(applications.vacancyId, vacancy.id))
    .where(where)
    .orderBy(...orderBy, asc(vacancy.id))
    .offset(offset)
    .$dynamic();
  if (limit !== undefined) query = query.limit(limit);
  const rows = await query;
  return rows.map(({ row, total }) => ({ ...toVacancy(row), applicationCount: Number(total ?? 0) }));
}

export async function loadApplications({
  where,
  orderBy = [desc(application.createdAt)],
  offset = 0,
  limit,
}: { where?: SQL; orderBy?: SQL[]; offset?: number; limit?: number } = {}): Promise<VacancyApplication[]> {
  let query = db
    .select({ row: application, vacancySlug: vacancy.slug, cv: media })
    .from(application)
    .leftJoin(vacancy, eq(vacancy.id, application.vacancyId))
    .leftJoin(media, eq(media.id, application.cvMediaId))
    .where(where)
    .orderBy(...orderBy, asc(application.id))
    .offset(offset)
    .$dynamic();
  if (limit !== undefined) query = query.limit(limit);
  const rows = await query;
  return rows.map(({ row, vacancySlug, cv }) => ({
    id: row.id,
    vacancySlug: vacancySlug ?? null,
    vacancyTitle: row.vacancyTitle,
    name: row.name,
    phone: row.phone,
    email: row.email ?? "",
    message: row.message,
    cv: cv ? { name: cv.originalName, size: cv.sizeBytes, url: mediaUrl(cv) } : null,
    locale: row.locale,
    createdAt: row.createdAt.toISOString(),
    status: row.status,
  }));
}

const published = eq(vacancy.status, "published");

/** Open vacancies, newest first. Cached until vacancies change in the admin. */
export const getVacancies = unstable_cache(
  async (): Promise<Vacancy[]> =>
    withTurkmenFallback((await db.select().from(vacancy).where(published).orderBy(desc(vacancy.publishedAt), asc(vacancy.id))).map(toVacancy)),
  ["careers:published:v2"],
  { tags: [CAREERS_TAG] },
);

export const getVacancy = unstable_cache(
  async (slug: string): Promise<Vacancy | undefined> => {
    const [row] = await db.select().from(vacancy).where(and(eq(vacancy.slug, slug), published));
    return row ? withTurkmenFallback(toVacancy(row)) : undefined;
  },
  ["careers:vacancy:v2"],
  { tags: [CAREERS_TAG] },
);

/** Vacancy id and Russian title for an application sent from the site; only open vacancies accept them. */
export async function findOpenVacancy(slug: string) {
  const [row] = await db.select({ id: vacancy.id, title: vacancy.title }).from(vacancy).where(and(eq(vacancy.slug, slug), published));
  return row;
}
