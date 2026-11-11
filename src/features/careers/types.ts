import type { Locale, Localized } from "@/i18n/config";
import type { PublishStatus } from "@/lib/publish-status";

export const EMPLOYMENT_TYPES = ["full_time", "part_time", "shift", "internship"] as const;
export type EmploymentType = (typeof EMPLOYMENT_TYPES)[number];

/** One open position, published on `/careers/<slug>` in every language. */
export interface Vacancy {
  /** URL segment and unique id. */
  slug: string;
  /** Drafts (closed or not yet open positions) are only visible in the admin. */
  status: PublishStatus;
  /** ISO date (YYYY-MM-DD) the position was opened. */
  publishedAt: string;
  employmentType: EmploymentType;
  title: Localized;
  department: Localized;
  location: Localized;
  /** One or two sentences about the role, shown on the list and at the top of the page. */
  summary: Localized;
  /** Bullet lists, one entry per point. */
  responsibilities: Localized<string[]>;
  requirements: Localized<string[]>;
  benefits: Localized<string[]>;
}

export type VacancyFilters = {
  status: PublishStatus | "all";
};

export const APPLICATION_STATUSES = ["new", "reviewing", "interview", "hired", "rejected"] as const;
export type ApplicationStatus = (typeof APPLICATION_STATUSES)[number];

/** A candidate's application — to a vacancy, or a general one when `vacancySlug` is `null`. */
export interface VacancyApplication {
  id: string;
  vacancySlug: string | null;
  /** Vacancy title at the moment of applying (Russian), kept even if the vacancy is later edited or removed. */
  vacancyTitle: string | null;
  name: string;
  phone: string;
  email: string;
  message: string;
  /** Attached CV. Only the name and size are kept until file storage is connected. */
  cv: { name: string; size: number } | null;
  /** Language the candidate applied in. */
  locale: Locale;
  /** ISO date-time. */
  createdAt: string;
  status: ApplicationStatus;
}

export type ApplicationFilters = {
  status: ApplicationStatus | "all";
  /** A vacancy slug, `general` for applications without a vacancy, or `all`. */
  vacancy: string;
};
