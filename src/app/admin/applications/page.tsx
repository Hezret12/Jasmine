import { adminPageMetadata } from "@/i18n/admin/server";

import { ApplicationListView } from "@/features/careers/components/ApplicationListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.careers.titles.applications);

/** `?vacancy=<slug>` (from the vacancies list) opens the inbox filtered to that vacancy. */
export default async function ApplicationsAdminPage({ searchParams }: { searchParams: Promise<{ vacancy?: string }> }) {
  await requireStaffPage("/admin/applications");
  const { vacancy } = await searchParams;
  return <ApplicationListView key={vacancy ?? "all"} initialVacancy={vacancy ?? "all"} />;
}
