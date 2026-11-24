import { adminPageMetadata } from "@/i18n/admin/server";

import { ContentEditorView } from "@/features/content/components/ContentEditorView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.content.title);

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ section?: string }> }) {
  await requireStaffPage("/admin/content");
  const { section } = await searchParams;
  return <ContentEditorView sectionId={section} />;
}
