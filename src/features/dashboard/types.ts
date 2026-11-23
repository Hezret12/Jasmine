import type { VacancyApplication } from "@/features/careers/types";
import type { Certificate } from "@/features/certificates/types";

export interface DraftItem {
  /** Section the draft belongs to, e.g. "News". */
  section: string;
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
