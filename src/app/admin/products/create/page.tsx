import type { Metadata } from "next";

import { ProductCreateView } from "@/features/products/components/ProductFormViews";

export const metadata: Metadata = { title: "Add product" };

export default function CreateProductPage() {
  return <ProductCreateView />;
}
