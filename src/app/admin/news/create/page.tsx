import { adminPageMetadata } from "@/i18n/admin/server";

import { NewsCreateView } from "@/features/news/components/NewsFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.news.titles.create);

export default async function NewsCreatePage() {
  await requireStaffPage("/admin/news/create");
  return <NewsCreateView />;
}
