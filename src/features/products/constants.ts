import {
  DumbbellIcon,
  HeadphonesIcon,
  LampIcon,
  ShirtIcon,
  SparklesIcon,
  WatchIcon,
  type LucideIcon,
} from "lucide-react";

import type { Option } from "@/lib/types";
import type { StatusConfig } from "@/components/shared/StatusBadge";
import type { InventoryStatus, Product, ProductCategory, ProductStatus } from "@/features/products/types";

export const PRODUCT_CATEGORY_OPTIONS: Option<ProductCategory>[] = [
  { value: "electronics", label: "Electronics" },
  { value: "apparel", label: "Apparel" },
  { value: "home", label: "Home & Living" },
  { value: "beauty", label: "Beauty" },
  { value: "sports", label: "Sports" },
  { value: "accessories", label: "Accessories" },
];

/** Icon + token-based tint used for product thumbnails until real images exist. */
export const PRODUCT_CATEGORY_META: Record<ProductCategory, { icon: LucideIcon; className: string }> = {
  electronics: { icon: HeadphonesIcon, className: "bg-chart-1/12 text-chart-1" },
  apparel: { icon: ShirtIcon, className: "bg-chart-5/12 text-chart-5" },
  home: { icon: LampIcon, className: "bg-chart-3/20 text-warning-foreground" },
  beauty: { icon: SparklesIcon, className: "bg-chart-5/10 text-chart-5" },
  sports: { icon: DumbbellIcon, className: "bg-chart-4/15 text-success" },
  accessories: { icon: WatchIcon, className: "bg-chart-2/15 text-info" },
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
