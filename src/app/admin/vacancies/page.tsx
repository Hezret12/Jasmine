import type { Metadata } from "next";

import { VacancyListView } from "@/features/careers/components/VacancyListView";

export const metadata: Metadata = { title: "Vacancies" };

export default function VacanciesAdminPage() {
  return <VacancyListView />;
}
