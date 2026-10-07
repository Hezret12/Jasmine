import { CherryIcon, CitrusIcon, CupSodaIcon, LeafIcon, type LucideIcon } from "lucide-react";

import type { Option } from "@/lib/types";
import type { StatusConfig } from "@/components/shared/StatusBadge";
import type { InventoryStatus, Product, ProductCategory, ProductStatus } from "@/features/products/types";

export const PRODUCT_CATEGORY_OPTIONS: Option<ProductCategory>[] = [
  { value: "black_tea", label: "Black tea" },
  { value: "green_tea", label: "Green tea" },
  { value: "berry", label: "Berry" },
  { value: "fruit", label: "Fruit" },
];

/** Icon + token-based tint used as the thumbnail for products without a photo. */
export const PRODUCT_CATEGORY_META: Record<ProductCategory, { icon: LucideIcon; className: string }> = {
  black_tea: { icon: CupSodaIcon, className: "bg-chart-1/12 text-chart-1" },
  green_tea: { icon: LeafIcon, className: "bg-chart-2/15 text-success" },
  berry: { icon: CherryIcon, className: "bg-chart-5/12 text-chart-5" },
  fruit: { icon: CitrusIcon, className: "bg-chart-3/20 text-warning-foreground" },
};

export const PRODUCT_STATUS_OPTIONS: Option<ProductStatus>[] = [
  { value: "active", label: "Active" },
  { value: "draft", label: "Draft" },
  { value: "archived", label: "Archived" },
];

export const PRODUCT_STATUS_CONFIG: Record<ProductStatus, StatusConfig> = {
  active: { label: "Active", variant: "success" },
  draft: { label: "Draft", variant: "neutral" },
  archived: { label: "Archived", variant: "warning" },
};

export const INVENTORY_STATUS_OPTIONS: Option<InventoryStatus>[] = [
  { value: "in_stock", label: "In stock" },
  { value: "low_stock", label: "Low stock" },
  { value: "out_of_stock", label: "Out of stock" },
];

export function getCategoryLabel(category: ProductCategory) {
  return PRODUCT_CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? category;
}

export function getInventoryStatus(product: Pick<Product, "stock" | "lowStockThreshold">): InventoryStatus {
  if (product.stock <= 0) return "out_of_stock";
  if (product.stock <= product.lowStockThreshold) return "low_stock";
  return "in_stock";
}
