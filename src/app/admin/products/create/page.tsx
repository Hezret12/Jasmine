import { adminPageMetadata } from "@/i18n/admin/server";

import { ProductCreateView } from "@/features/catalog/components/ProductFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.catalog.titles.create);

export default async function ProductCreatePage() {
  await requireStaffPage("/admin/products/create");
  return <ProductCreateView />;
}
