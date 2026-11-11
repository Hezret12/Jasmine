import type { Metadata } from "next";

import { VacancyCreateView } from "@/features/careers/components/VacancyFormViews";

export const metadata: Metadata = { title: "New vacancy" };

export default function CreateVacancyPage() {
  return <VacancyCreateView />;
}
