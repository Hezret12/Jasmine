import { adminPageMetadata } from "@/i18n/admin/server";

import { VacancyEditView } from "@/features/careers/components/VacancyFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.careers.titles.editVacancy);

export default async function VacancyEditPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireStaffPage("/admin/vacancies");
  const { slug } = await params;
  return <VacancyEditView slug={slug} />;
}
