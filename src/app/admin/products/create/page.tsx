import type { Metadata } from "next";

import { ProductCreateView } from "@/features/catalog/components/ProductFormViews";

export const metadata: Metadata = { title: "Add product" };

export default function CreateProductPage() {
  return <ProductCreateView />;
}
