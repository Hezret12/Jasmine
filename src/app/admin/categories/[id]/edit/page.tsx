import { adminPageMetadata } from "@/i18n/admin/server";

import { CategoryEditView } from "@/features/categories/components/CategoryFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.categories.titles.edit);

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  await requireStaffPage("/admin/categories");
  const { id } = await params;
  return <CategoryEditView id={id} />;
}
