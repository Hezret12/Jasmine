import { adminPageMetadata } from "@/i18n/admin/server";

import { NewsEditView } from "@/features/news/components/NewsFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.news.titles.edit);

export default async function NewsEditPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireStaffPage("/admin/news");
  const { slug } = await params;
  return <NewsEditView slug={slug} />;
}
