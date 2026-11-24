import type { Localized } from "@/i18n/config";

/** A product category: the catalog filter and the chip on each product card. */
export interface ProductCategory {
  id: string;
  /** Stable id used in links and the catalog filter, e.g. `black-tea`. */
  slug: string;
  name: Localized;
  /** Position in the catalog filter (smaller first). */
  sortOrder: number;
}

/** A category with how many products use it (admin list). */
export type CategoryWithCount = ProductCategory & { productCount: number };
