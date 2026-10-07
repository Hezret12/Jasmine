import type { Metadata } from "next";

import { ProductsListView } from "@/features/catalog/components/ProductsListView";

export const metadata: Metadata = { title: "Products" };

export default function ProductsPage() {
  return <ProductsListView />;
}
