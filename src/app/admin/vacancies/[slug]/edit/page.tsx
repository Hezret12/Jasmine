import type { Metadata } from "next";

import { VacancyEditView } from "@/features/careers/components/VacancyFormViews";

export const metadata: Metadata = { title: "Edit vacancy" };

export default async function EditVacancyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <VacancyEditView slug={slug} />;
}
