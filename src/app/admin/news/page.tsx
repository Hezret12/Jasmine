import { adminPageMetadata } from "@/i18n/admin/server";

import { NewsListView } from "@/features/news/components/NewsListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.news.titles.list);

export default async function NewsAdminPage() {
  await requireStaffPage("/admin/news");
  return <NewsListView />;
}
