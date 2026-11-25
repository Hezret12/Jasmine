/**
 * Reading products from the database: the shape the admin and the site share
 * (`Flavor`), and the cached queries of the public catalog.
 */
import "server-only";

import { asc, eq, inArray, type SQL } from "drizzle-orm";
import { unstable_cache } from "next/cache";

import { withTurkmenFallback } from "@/lib/localized";

import { db } from "@/server/db";
import { product, productCategory, productSize } from "@/server/db/schema";
import { mediaByIds, mediaUrl } from "@/server/media";
import type { Flavor } from "@/features/catalog/types";
import type { ProductCategory } from "@/features/categories/types";

/** Cache tag of everything the site shows from the catalog. */
export const CATALOG_TAG = "catalog";

type ProductRow = typeof product.$inferSelect;
type SizeRow = typeof productSize.$inferSelect;

function toFlavor(row: ProductRow, sizes: SizeRow[], image: string, category: ProductCategory): Flavor {
  return {
    slug: row.slug,
    status: row.status,
    name: row.name,
    category,
    image,
    accent: row.accent,
    subtitle: row.subtitle,
    description: row.description,
    ingredients: row.ingredients,
    sizes: sizes
      .map((size) => ({
        volumeMl: size.volumeMl,
        unitsPerPack: size.unitsPerPack,
        pack: { size: { length: size.packLengthMm, width: size.packWidthMm, height: size.packHeightMm }, weightKg: size.packWeightKg },
        packsPerPallet: size.packsPerPallet,
        pallet: { size: { length: size.palletLengthMm, width: size.palletWidthMm, height: size.palletHeightMm }, weightKg: size.palletWeightKg },
      }))
      .sort((a, b) => a.volumeMl - b.volumeMl),
    nutrition: { energyKcal: row.energyKcal, carbsG: row.carbsG, caffeineMgL: row.caffeineMgL },
  };
}

interface LoadOptions {
  where?: SQL;
  orderBy?: SQL[];
  offset?: number;
  limit?: number;
}

/** Products with their sizes and photo, in three queries whatever the number of rows. */
export async function loadFlavors({ where, orderBy = [asc(product.sortOrder), asc(product.id)], offset = 0, limit }: LoadOptions = {}) {
  let query = db.select().from(product).where(where).orderBy(...orderBy).offset(offset).$dynamic();
  if (limit !== undefined) query = query.limit(limit);
  const rows = await query;
  if (rows.length === 0) return [];

  const ids = rows.map((row) => row.id);
  const [sizes, images, categories] = await Promise.all([
    db.select().from(productSize).where(inArray(productSize.productId, ids)),
    mediaByIds(rows.map((row) => row.imageId)),
    db
      .select()
      .from(productCategory)
      .where(inArray(productCategory.id, [...new Set(rows.map((row) => row.categoryId))])),
  ]);
  const categoryById = new Map(categories.map((row) => [row.id, { id: row.id, slug: row.slug, name: row.name, sortOrder: row.sortOrder }]));
  return rows.map((row) => {
    const image = images.get(row.imageId);
    return toFlavor(
      row,
      sizes.filter((size) => size.productId === row.id),
      image ? mediaUrl(image) : "",
      categoryById.get(row.categoryId)!,
    );
  });
}

/** Published products in catalog order. Cached until a product changes in the admin; bump the key
 * suffix when the shape of `Flavor` changes, so a cache kept from an older build is not reused. */
export const getFlavors = unstable_cache(async () => withTurkmenFallback(await loadFlavors({ where: eq(product.status, "published") })), ["catalog:published:v3"], {
  tags: [CATALOG_TAG],
});

export async function getFeaturedFlavors(limit = 3): Promise<Flavor[]> {
  return (await getFlavors()).slice(0, limit);
}
