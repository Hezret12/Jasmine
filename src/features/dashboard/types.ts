import type { ApplicationStatus, VacancyApplication } from "@/features/careers/types";
import type { Certificate } from "@/features/certificates/types";

export interface DraftItem {
  /** What kind of content the draft is. */
  section: "product" | "news" | "vacancy" | "certificate";
  title: string;
  href: string;
}

export interface DashboardAnalytics {
  /** Applications per day for the last 30 days (app time zone), oldest first, days without any included. */
  daily: { date: string; count: number }[];
  /** Applications in the last 30 days, and in the 30 days before that. */
  last30: number;
  previous30: number;
  /** All applications, by where they are in the hiring steps. */
  byStatus: Record<ApplicationStatus, number>;
  /** Vacancies with the most applications (`title: null` = general applications). */
  byVacancy: { title: string | null; count: number }[];
  /** Published and draft items per content section. */
  content: { section: DraftItem["section"]; published: number; draft: number }[];
}

export interface DashboardOverview {
  /** Newest applications still waiting for a first look, and how many there are in total. */
  newApplications: { items: VacancyApplication[]; total: number };
  drafts: DraftItem[];
  /** Published certificates that are expired or expire soon. */
  certificates: { expiring: Certificate[]; expired: Certificate[] };
  analytics: DashboardAnalytics;
}
