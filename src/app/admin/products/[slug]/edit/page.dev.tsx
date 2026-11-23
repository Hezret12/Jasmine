import type { Metadata } from "next";

import { ProductEditView } from "@/features/catalog/components/ProductFormViews";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ProductEditView slug={slug} />;
}
