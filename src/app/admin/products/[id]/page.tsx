import type { Metadata } from "next";

import { ProductDetailsView } from "@/features/products/components/ProductDetailsView";

export const metadata: Metadata = { title: "Product details" };

export default async function ProductDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ProductDetailsView id={id} />;
}
