import { adminPageMetadata } from "@/i18n/admin/server";

import { CategoryCreateView } from "@/features/categories/components/CategoryFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.categories.titles.create);

export default async function CreateCategoryPage() {
  await requireStaffPage("/admin/categories/create");
  return <CategoryCreateView />;
}
