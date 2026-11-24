import { adminPageMetadata } from "@/i18n/admin/server";

import { ProductsListView } from "@/features/catalog/components/ProductsListView";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.catalog.titles.list);

export default async function ProductsPage() {
  await requireStaffPage("/admin/products");
  return <ProductsListView />;
}
