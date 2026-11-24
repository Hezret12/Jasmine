import { adminPageMetadata } from "@/i18n/admin/server";

import { VacancyCreateView } from "@/features/careers/components/VacancyFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.careers.titles.createVacancy);

export default async function VacancyCreatePage() {
  await requireStaffPage("/admin/vacancies/create");
  return <VacancyCreateView />;
}
