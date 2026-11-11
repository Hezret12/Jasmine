/**
 * Careers API — MOCK implementation with the contract of the future REST client.
 *
 *  - Public site (server components): `getVacancies`, `getVacancy`
 *      → GET /vacancies?status=published, GET /vacancies/:slug
 *  - Public site (client): `submitApplication`
 *      → POST /applications (multipart, with the CV file)
 *  - Admin (client components):
 *      `vacanciesApi.list/get/create/update/remove` → /vacancies…
 *      `applicationsApi.list/setStatus/remove`       → /applications…
 *
 * Mock data lives in memory: changes last until the page reloads, and an
 * application sent on the site does not reach the admin until the backend exists.
 */
import type { Locale } from "@/i18n/config";
import { mockResponse, paginate, simulateLatency } from "@/lib/mock";
import type { ListParams, Paginated } from "@/lib/types";
import { mockApplications, mockVacancies } from "@/features/careers/mockData";
import type { ApplicationValues, VacancyFormValues } from "@/features/careers/schemas";
import type {
  ApplicationFilters,
  ApplicationStatus,
  Vacancy,
  VacancyApplication,
  VacancyFilters,
} from "@/features/careers/types";
import { toLines } from "@/features/careers/utils";

const byNewest = (a: Vacancy, b: Vacancy) => b.publishedAt.localeCompare(a.publishedAt);

/* ----------------------------------------------------------------------------
   Public site
   ---------------------------------------------------------------------------- */

export async function getVacancies(): Promise<Vacancy[]> {
  return mockVacancies.filter((vacancy) => vacancy.status === "published").sort(byNewest);
}

export async function getVacancy(slug: string): Promise<Vacancy | undefined> {
  return mockVacancies.find((vacancy) => vacancy.slug === slug && vacancy.status === "published");
}

export interface ApplicationInput extends ApplicationValues {
  /** `null` for a general application (no specific vacancy). */
  vacancySlug: string | null;
  locale: Locale;
}

/** Sends an application. The backend will store the CV file; the mock keeps only its name and size. */
export async function submitApplication(input: ApplicationInput): Promise<{ id: string }> {
  const vacancy = input.vacancySlug ? vacancies.find((item) => item.slug === input.vacancySlug) : undefined;
  const application: VacancyApplication = {
    id: `app_${Date.now().toString(36)}`,
    vacancySlug: input.vacancySlug,
    vacancyTitle: vacancy?.title.ru ?? null,
    name: input.name.trim(),
    phone: input.phone.trim(),
    email: input.email.trim(),
    message: input.message.trim(),
    cv: input.cv ? { name: input.cv.name, size: input.cv.size } : null,
    locale: input.locale,
    createdAt: new Date().toISOString(),
    status: "new",
  };
  applications = [application, ...applications];
  await simulateLatency(1100);
  return { id: application.id };
}

/* ----------------------------------------------------------------------------
   Admin — vacancies
   ---------------------------------------------------------------------------- */

// In-memory copies so changes are visible while navigating the admin. Reset on reload.
let vacancies: Vacancy[] = [...mockVacancies];
let applications: VacancyApplication[] = [...mockApplications];

export class VacancyNotFoundError extends Error {}
export class VacancySlugTakenError extends Error {}

function toVacancy(values: VacancyFormValues): Vacancy {
  return {
    slug: values.slug,
    status: values.status,
    publishedAt: values.publishedAt,
    employmentType: values.employmentType,
    title: { ru: values.titleRu, tk: values.titleTk, en: values.titleEn },
    department: { ru: values.departmentRu, tk: values.departmentTk, en: values.departmentEn },
    location: { ru: values.locationRu, tk: values.locationTk, en: values.locationEn },
    summary: { ru: values.summaryRu, tk: values.summaryTk, en: values.summaryEn },
    responsibilities: {
      ru: toLines(values.responsibilitiesRu),
      tk: toLines(values.responsibilitiesTk),
      en: toLines(values.responsibilitiesEn),
    },
    requirements: { ru: toLines(values.requirementsRu), tk: toLines(values.requirementsTk), en: toLines(values.requirementsEn) },
    benefits: { ru: toLines(values.benefitsRu), tk: toLines(values.benefitsTk), en: toLines(values.benefitsEn) },
  };
}

function assertSlugAvailable(slug: string, currentSlug?: string) {
  if (slug !== currentSlug && vacancies.some((vacancy) => vacancy.slug === slug)) {
    throw new VacancySlugTakenError(`A vacancy with the URL "${slug}" already exists`);
  }
}

/** A vacancy with the number of applications it has received (for the admin list). */
export type VacancyWithCount = Vacancy & { applicationCount: number };

const VACANCY_SORTERS: Record<string, (vacancy: VacancyWithCount) => string | number> = {
  title: (vacancy) => vacancy.title.ru.toLowerCase(),
  status: (vacancy) => vacancy.status,
  publishedAt: (vacancy) => vacancy.publishedAt,
  applicationCount: (vacancy) => vacancy.applicationCount,
};

function compare(a: string | number, b: string | number) {
  return typeof a === "number" && typeof b === "number" ? a - b : String(a).localeCompare(String(b));
}

export const vacanciesApi = {
  async list(params: ListParams<VacancyFilters>): Promise<Paginated<VacancyWithCount>> {
    const search = params.search?.trim().toLowerCase();
    const status = params.filters?.status ?? "all";

    let result: VacancyWithCount[] = vacancies
      .filter((vacancy) => status === "all" || vacancy.status === status)
      .map((vacancy) => ({
        ...vacancy,
        applicationCount: applications.filter((application) => application.vacancySlug === vacancy.slug).length,
      }));
    if (search) {
      // Every language of the title, department and location, plus the URL.
      result = result.filter((vacancy) =>
        [vacancy.title, vacancy.department, vacancy.location]
          .flatMap((value) => Object.values(value))
          .concat(vacancy.slug)
          .some((value) => value.toLowerCase().includes(search)),
      );
    }

    const sortBy = VACANCY_SORTERS[params.sort?.id ?? "publishedAt"] ?? VACANCY_SORTERS.publishedAt;
    const factor = params.sort?.direction === "asc" ? 1 : -1;
    result = [...result].sort((a, b) => compare(sortBy(a), sortBy(b)) * factor);

    return mockResponse(paginate(result, params.page, params.pageSize));
  },

  /** Every vacancy (title + slug), for the applications filter. */
  async options(): Promise<Pick<Vacancy, "slug" | "title" | "status">[]> {
    return mockResponse(vacancies.map(({ slug, title, status }) => ({ slug, title, status })));
  },

  async get(slug: string): Promise<Vacancy> {
    const vacancy = vacancies.find((item) => item.slug === slug);
    await simulateLatency();
    if (!vacancy) throw new VacancyNotFoundError(`Vacancy ${slug} was not found`);
    return structuredClone(vacancy);
  },

  async create(values: VacancyFormValues): Promise<Vacancy> {
    assertSlugAvailable(values.slug);
    const vacancy = toVacancy(values);
    vacancies = [vacancy, ...vacancies];
    return mockResponse(vacancy, 900);
  },

  async update(slug: string, values: VacancyFormValues): Promise<Vacancy> {
    if (!vacancies.some((item) => item.slug === slug)) throw new VacancyNotFoundError(`Vacancy ${slug} was not found`);
    assertSlugAvailable(values.slug, slug);
    const updated = toVacancy(values);
    vacancies = vacancies.map((item) => (item.slug === slug ? updated : item));
    // Keep the applications pointing at the vacancy when its URL changes.
    if (values.slug !== slug) {
      applications = applications.map((item) => (item.vacancySlug === slug ? { ...item, vacancySlug: values.slug } : item));
    }
    return mockResponse(updated, 900);
  },

  /** Removes the vacancy. Its applications stay in the inbox, labelled with the title they were sent for. */
  async remove(slug: string): Promise<void> {
    await simulateLatency();
    vacancies = vacancies.filter((item) => item.slug !== slug);
    applications = applications.map((item) => (item.vacancySlug === slug ? { ...item, vacancySlug: null } : item));
  },
};

/* ----------------------------------------------------------------------------
   Admin — applications
   ---------------------------------------------------------------------------- */

export class ApplicationNotFoundError extends Error {}

const APPLICATION_SORTERS: Record<string, (application: VacancyApplication) => string> = {
  name: (application) => application.name.toLowerCase(),
  status: (application) => application.status,
  createdAt: (application) => application.createdAt,
};

export const applicationsApi = {
  async list(params: ListParams<ApplicationFilters>): Promise<Paginated<VacancyApplication>> {
    const search = params.search?.trim().toLowerCase();
    const status = params.filters?.status ?? "all";
    const vacancy = params.filters?.vacancy ?? "all";

    let result = applications.filter(
      (application) =>
        (status === "all" || application.status === status) &&
        (vacancy === "all" || (vacancy === "general" ? application.vacancyTitle === null : application.vacancySlug === vacancy)),
    );
    if (search) {
      result = result.filter((application) =>
        [application.name, application.email, application.phone, application.vacancyTitle ?? ""].some((value) =>
          value.toLowerCase().includes(search),
        ),
      );
    }

    const sortBy = APPLICATION_SORTERS[params.sort?.id ?? "createdAt"] ?? APPLICATION_SORTERS.createdAt;
    const factor = params.sort?.direction === "asc" ? 1 : -1;
    result = [...result].sort((a, b) => sortBy(a).localeCompare(sortBy(b)) * factor);

    return mockResponse(paginate(result, params.page, params.pageSize));
  },

  /** Number of applications waiting for a first look (the "New" status). */
  async countNew(): Promise<number> {
    return mockResponse(applications.filter((application) => application.status === "new").length);
  },

  async setStatus(id: string, status: ApplicationStatus): Promise<VacancyApplication> {
    const current = applications.find((item) => item.id === id);
    if (!current) throw new ApplicationNotFoundError(`Application ${id} was not found`);
    const updated = { ...current, status };
    applications = applications.map((item) => (item.id === id ? updated : item));
    return mockResponse(updated, 500);
  },

  async remove(id: string): Promise<void> {
    await simulateLatency();
    applications = applications.filter((item) => item.id !== id);
  },
};
