import type { Metadata } from "next";

import { ProductEditView } from "@/features/products/components/ProductFormViews";

export const metadata: Metadata = { title: "Edit product" };

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductEditView id={id} />;
}
