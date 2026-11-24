"use server";

/**
 * Vacancies and applications in the admin, straight from the database. Every action
 * checks the session itself, validates its input again on the server and refreshes
 * the public careers pages after a change. Renaming a vacancy URL leaves a 301 behind.
 */
import { and, asc, desc, eq, isNull, or, sql, type SQL } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import type { ListPage, ListParams } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, countRows, isUniqueViolation, likePattern, pageOf, sliceOf, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { application, vacancy } from "@/server/db/schema";
import { deleteUnusedMedia } from "@/server/media";
import { freeSlug, slugBase, withFreeSlug } from "@/server/slugs";
import { CAREERS_TAG, loadApplications, loadVacancies, toVacancy, type VacancyWithCount } from "@/features/careers/data";
import { createVacancyFormSchema, type VacancyFormValues } from "@/features/careers/schemas";
import {
  APPLICATION_STATUSES,
  type ApplicationFilters,
  type ApplicationStatus,
  type Vacancy,
  type VacancyApplication,
  type VacancyFilters,
} from "@/features/careers/types";
import { toLines } from "@/features/careers/utils";

const texts = async () => (await getAdminI18n()).t;

/* ----------------------------------------------------------------------------
   Vacancies
   ---------------------------------------------------------------------------- */

const VACANCY_SORT = {
  title: sql`${vacancy.title}->>'ru'`,
  status: vacancy.status,
  publishedAt: vacancy.publishedAt,
  applicationCount: sql`"applications"."total"`,
} as const;

function vacancyFilters(params: ListParams<VacancyFilters>): SQL | undefined {
  const conditions: SQL[] = [];
  const status = params.filters?.status ?? "all";
  if (status !== "all") conditions.push(eq(vacancy.status, status));
  const search = params.search?.trim();
  if (search) {
    const pattern = likePattern(search);
    const localized = [vacancy.title, vacancy.department, vacancy.location].flatMap((column) =>
      ["ru", "tk", "en"].map((locale) => sql`${column}->>${locale} ILIKE ${pattern}`),
    );
    conditions.push(or(sql`${vacancy.slug} ILIKE ${pattern}`, ...localized)!);
  }
  return conditions.length ? and(...conditions) : undefined;
}

export async function listVacancies(params: ListParams<VacancyFilters>): Promise<ActionResult<ListPage<VacancyWithCount>>> {
  return staffAction("vacancies.list", async () => {
    const { offset, limit } = sliceOf(params);
    const where = vacancyFilters(params);
    const column = VACANCY_SORT[(params.sort?.id ?? "publishedAt") as keyof typeof VACANCY_SORT] ?? vacancy.publishedAt;
    const direction = params.sort ? params.sort.direction : "desc";
    const order = direction === "asc" ? sql`${column} ASC NULLS FIRST` : sql`${column} DESC NULLS LAST`;
    const [total, items] = await Promise.all([countRows(vacancy, where), loadVacancies({ where, orderBy: [order, desc(vacancy.createdAt)], offset, limit })]);
    return pageOf(items, total, offset);
  });
}

/** Every vacancy (title + slug), for the applications filter. */
export async function listVacancyOptions(): Promise<ActionResult<Pick<Vacancy, "slug" | "title" | "status">[]>> {
  return staffAction("vacancies.options", async () =>
    db
      .select({ slug: vacancy.slug, title: vacancy.title, status: vacancy.status })
      .from(vacancy)
      .orderBy(desc(vacancy.publishedAt), asc(vacancy.id)),
  );
}

export async function getVacancyForEdit(slug: string): Promise<ActionResult<Vacancy>> {
  return staffAction("vacancies.get", async () => {
    const [row] = await db.select().from(vacancy).where(eq(vacancy.slug, slug));
    if (!row) throw new ActionError((await texts()).careers.vacancyViews.notFoundText, "not_found");
    return toVacancy(row);
  });
}

async function parseVacancy(input: VacancyFormValues) {
  const t = await texts();
  const parsed = createVacancyFormSchema(t.careers.validation).safeParse(input);
  if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? t.shell.errors.invalid, "invalid");
  return { values: parsed.data, t };
}

function vacancyColumns(values: VacancyFormValues) {
  return {
    status: values.status,
    publishedAt: values.publishedAt,
    employmentType: values.employmentType,
    title: { ru: values.titleRu, tk: values.titleTk, en: values.titleEn },
    department: { ru: values.departmentRu, tk: values.departmentTk, en: values.departmentEn },
    location: { ru: values.locationRu, tk: values.locationTk, en: values.locationEn },
    summary: { ru: values.summaryRu, tk: values.summaryTk, en: values.summaryEn },
    responsibilities: { ru: toLines(values.responsibilitiesRu), tk: toLines(values.responsibilitiesTk), en: toLines(values.responsibilitiesEn) },
    requirements: { ru: toLines(values.requirementsRu), tk: toLines(values.requirementsTk), en: toLines(values.requirementsEn) },
    benefits: { ru: toLines(values.benefitsRu), tk: toLines(values.benefitsTk), en: toLines(values.benefitsEn) },
  };
}

export async function createVacancy(input: VacancyFormValues): Promise<ActionResult<Vacancy>> {
  return staffAction("vacancies.create", async (user) => {
    const { values } = await parseVacancy(input);
    // The address comes from the title (Turkmen first) and never changes afterwards.
    const base = slugBase([values.titleTk, values.titleEn, values.titleRu], "vacancy");
    const row = await withFreeSlug(
      () =>
        db.transaction(async (tx) => {
          const slug = await freeSlug(tx, vacancy, vacancy.slug, "vacancy", base);
          const [row] = await tx.insert(vacancy).values({ ...vacancyColumns(values), slug }).returning();
          return row;
        }),
      isUniqueViolation,
    );
    await audit(user, "vacancy.create", "vacancy", row.id, { slug: row.slug });
    updateTag(CAREERS_TAG);
    return toVacancy(row);
  });
}

export async function updateVacancy(slug: string, input: VacancyFormValues): Promise<ActionResult<Vacancy>> {
  return staffAction("vacancies.update", async (user) => {
    const { values, t } = await parseVacancy(input);
    const [row] = await db.update(vacancy).set(vacancyColumns(values)).where(eq(vacancy.slug, slug)).returning();
    if (!row) throw new ActionError(t.careers.vacancyViews.notFoundText, "not_found");
    await audit(user, "vacancy.update", "vacancy", row.id, { slug: row.slug });
    updateTag(CAREERS_TAG);
    return toVacancy(row);
  });
}

/** Removes the vacancy. Its applications stay in the inbox, labelled with the title they were sent for. */
export async function removeVacancy(slug: string): Promise<ActionResult<null>> {
  return staffAction("vacancies.remove", async (user) => {
    const [row] = await db.delete(vacancy).where(eq(vacancy.slug, slug)).returning({ id: vacancy.id });
    if (!row) throw new ActionError((await texts()).careers.vacancyViews.notFoundText, "not_found");
    await audit(user, "vacancy.delete", "vacancy", row.id, { slug });
    updateTag(CAREERS_TAG);
    return null;
  });
}

/* ----------------------------------------------------------------------------
   Applications
   ---------------------------------------------------------------------------- */

const APPLICATION_SORT = { name: application.name, status: application.status, createdAt: application.createdAt } as const;

async function applicationFilters(params: ListParams<ApplicationFilters>): Promise<SQL | undefined> {
  const conditions: SQL[] = [];
  const { status = "all", vacancy: vacancySlug = "all" } = params.filters ?? {};
  if (status !== "all" && (APPLICATION_STATUSES as readonly string[]).includes(status)) conditions.push(eq(application.status, status));
  if (vacancySlug === "general") conditions.push(isNull(application.vacancyTitle));
  else if (vacancySlug !== "all") {
    conditions.push(sql`${application.vacancyId} = (SELECT ${vacancy.id} FROM ${vacancy} WHERE ${vacancy.slug} = ${vacancySlug})`);
  }
  const search = params.search?.trim();
  if (search) {
    const pattern = likePattern(search);
    conditions.push(
      or(
        sql`${application.name} ILIKE ${pattern}`,
        sql`${application.email} ILIKE ${pattern}`,
        sql`${application.phone} ILIKE ${pattern}`,
        sql`${application.vacancyTitle} ILIKE ${pattern}`,
      )!,
    );
  }
  return conditions.length ? and(...conditions) : undefined;
}

export async function listApplications(params: ListParams<ApplicationFilters>): Promise<ActionResult<ListPage<VacancyApplication>>> {
  return staffAction("applications.list", async () => {
    const { offset, limit } = sliceOf(params);
    const where = await applicationFilters(params);
    const column = APPLICATION_SORT[(params.sort?.id ?? "createdAt") as keyof typeof APPLICATION_SORT] ?? application.createdAt;
    const direction = params.sort ? params.sort.direction : "desc";
    const [total, items] = await Promise.all([
      countRows(application, where),
      loadApplications({ where, orderBy: [direction === "asc" ? asc(column) : desc(column)], offset, limit }),
    ]);
    return pageOf(items, total, offset);
  });
}

export async function setApplicationStatus(id: string, status: ApplicationStatus): Promise<ActionResult<VacancyApplication>> {
  return staffAction("applications.status", async (user) => {
    const t = await texts();
    if (!APPLICATION_STATUSES.includes(status)) throw new ActionError(t.shell.errors.invalid, "invalid");
    const [row] = await db.update(application).set({ status }).where(eq(application.id, id)).returning({ id: application.id });
    if (!row) throw new ActionError(t.shell.errors.notFound, "not_found");
    await audit(user, "application.status", "application", id, { status });
    const [updated] = await loadApplications({ where: eq(application.id, id), limit: 1 });
    return updated;
  });
}

export async function removeApplication(id: string): Promise<ActionResult<null>> {
  return staffAction("applications.remove", async (user) => {
    const [row] = await db.delete(application).where(eq(application.id, id)).returning({ cv: application.cvMediaId });
    if (!row) throw new ActionError((await texts()).shell.errors.notFound, "not_found");
    await deleteUnusedMedia([row.cv]);
    await audit(user, "application.delete", "application", id);
    return null;
  });
}
