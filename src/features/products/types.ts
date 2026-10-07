import { FLAVOR_CATEGORIES, type FlavorCategory } from "@/features/catalog/types";

// Admin products share their categories with the public catalog.
export const PRODUCT_CATEGORIES = FLAVOR_CATEGORIES;
export type ProductCategory = FlavorCategory;

export const PRODUCT_STATUSES = ["active", "draft", "archived"] as const;
export type ProductStatus = (typeof PRODUCT_STATUSES)[number];

export const INVENTORY_STATUSES = ["in_stock", "low_stock", "out_of_stock"] as const;
export type InventoryStatus = (typeof INVENTORY_STATUSES)[number];

export interface Product {
  id: string;
  name: string;
  sku: string;
  description: string;
  category: ProductCategory;
  status: ProductStatus;
  /** Product photo; `null` falls back to the category icon. */
  image: string | null;
  price: number;
  compareAtPrice: number | null;
  cost: number | null;
  stock: number;
  lowStockThreshold: number;
  inventoryStatus: InventoryStatus;
  trackInventory: boolean;
  featured: boolean;
  unitsSold: number;
  createdAt: string;
  updatedAt: string;
}

export type ProductFilters = {
  category: ProductCategory | "all";
  status: ProductStatus | "all";
  inventoryStatus: InventoryStatus | "all";
};
