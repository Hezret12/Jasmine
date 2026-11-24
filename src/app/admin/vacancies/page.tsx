import { adminPageMetadata } from "@/i18n/admin/server";

import { VacancyListView } from "@/features/careers/components/VacancyListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.careers.titles.vacancies);

export default async function VacanciesAdminPage() {
  await requireStaffPage("/admin/vacancies");
  return <VacancyListView />;
}
