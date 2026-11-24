import { adminPageMetadata } from "@/i18n/admin/server";

import { ProductEditView } from "@/features/catalog/components/ProductFormViews";
import { requireStaffPage } from "@/server/auth";

export const generateMetadata = adminPageMetadata((t) => t.catalog.titles.edit);

export default async function ProductEditPage({ params }: { params: Promise<{ slug: string }> }) {
  await requireStaffPage("/admin/products");
  const { slug } = await params;
  return <ProductEditView slug={slug} />;
}
