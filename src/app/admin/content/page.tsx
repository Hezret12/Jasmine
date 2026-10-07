import type { Metadata } from "next";

import { ContentEditorView } from "@/features/content/components/ContentEditorView";

export const metadata: Metadata = { title: "Site content" };

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  const { section } = await searchParams;
  return <ContentEditorView sectionId={section} />;
}
