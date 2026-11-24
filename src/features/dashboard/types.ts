import type { VacancyApplication } from "@/features/careers/types";
import type { Certificate } from "@/features/certificates/types";

export interface DraftItem {
  /** What kind of content the draft is. */
  section: "product" | "news" | "vacancy" | "certificate";
  title: string;
  href: string;
}

export interface DashboardOverview {
  /** Newest applications still waiting for a first look, and how many there are in total. */
  newApplications: { items: VacancyApplication[]; total: number };
  drafts: DraftItem[];
  /** Published certificates that are expired or expire soon. */
  certificates: { expiring: Certificate[]; expired: Certificate[] };
}
