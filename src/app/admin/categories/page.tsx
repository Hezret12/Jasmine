import { adminPageMetadata } from "@/i18n/admin/server";

import { CategoriesListView } from "@/features/categories/components/CategoriesListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.categories.titles.list);

export default async function CategoriesPage() {
  await requireStaffPage("/admin/categories");
  return <CategoriesListView />;
}
