import type { Metadata } from "next";

import { ApplicationListView } from "@/features/careers/components/ApplicationListView";

export const metadata: Metadata = { title: "Applications" };

/** `?vacancy=<slug>` (from the vacancies list) opens the inbox filtered to that vacancy. */
export default async function ApplicationsAdminPage({ searchParams }: { searchParams: Promise<{ vacancy?: string }> }) {
  const { vacancy } = await searchParams;
  return <ApplicationListView key={vacancy ?? "all"} initialVacancy={vacancy ?? "all"} />;
}
