"use server";

/**
 * Products in the admin, straight from the database. Every action checks the
 * session itself (`staffAction`), validates its input again on the server and
 * refreshes the public catalog's cache after a change.
 */
import { and, asc, desc, eq, max, or, sql, type SQL } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import type { ListPage, ListParams } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, countRows, isForeignKeyViolation, isUniqueViolation, likePattern, pageOf, sliceOf, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { product, productCategory, productSize } from "@/server/db/schema";
import { deleteUnusedMedia, resolveMediaUrl, UnknownMediaError } from "@/server/media";
import { createFlavorFormSchema, toFlavorSize, toNumber, type FlavorFormValues } from "@/features/catalog/schemas";
import { CATALOG_TAG, loadFlavors } from "@/features/catalog/data";
import type { Flavor, FlavorFilters } from "@/features/catalog/types";

const SORT_COLUMNS = {
  name: product.name,
  category: sql`(SELECT ${productCategory.sortOrder} FROM ${productCategory} WHERE ${productCategory.id} = ${product.categoryId})`,
  status: product.status,
} as const;

const texts = async () => (await getAdminI18n()).t;

function filtersOf(params: ListParams<FlavorFilters>): SQL | undefined {
  const conditions: SQL[] = [];
  const { status = "all", category = "all" } = params.filters ?? {};
  if (status !== "all") conditions.push(eq(product.status, status));
  if (category !== "all" && /^[0-9a-f-]{36}$/i.test(category)) conditions.push(eq(product.categoryId, category));
  const search = params.search?.trim();
  if (search) {
    const pattern = likePattern(search);
    conditions.push(
      or(
        sql`${product.name} ILIKE ${pattern}`,
        sql`${product.slug} ILIKE ${pattern}`,
        sql`${product.subtitle}->>'ru' ILIKE ${pattern}`,
        sql`${product.subtitle}->>'tk' ILIKE ${pattern}`,
        sql`${product.subtitle}->>'en' ILIKE ${pattern}`,
      )!,
    );
  }
  return conditions.length ? and(...conditions) : undefined;
}

export async function listProducts(params: ListParams<FlavorFilters>): Promise<ActionResult<ListPage<Flavor>>> {
  return staffAction("products.list", async () => {
    const { offset, limit } = sliceOf(params);
    const where = filtersOf(params);
    const column = params.sort ? SORT_COLUMNS[params.sort.id as keyof typeof SORT_COLUMNS] : undefined;
    // Without an explicit sort the list keeps the order of the public catalog page.
    const order = column ? [params.sort?.direction === "desc" ? desc(column) : asc(column), asc(product.sortOrder)] : [asc(product.sortOrder)];
    const [total, items] = await Promise.all([countRows(product, where), loadFlavors({ where, orderBy: [...order, asc(product.id)], offset, limit })]);
    return pageOf(items, total, offset);
  });
}

export async function getProduct(slug: string): Promise<ActionResult<Flavor>> {
  return staffAction("products.get", async () => {
    const [flavor] = await loadFlavors({ where: eq(product.slug, slug), limit: 1 });
    if (!flavor) throw new ActionError((await texts()).catalog.views.notFoundText, "not_found");
    return flavor;
  });
}

async function parse(input: FlavorFormValues) {
  const t = await texts();
  const parsed = createFlavorFormSchema(t.catalog.validation, t.shell.units).safeParse(input);
  if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? t.shell.errors.invalid, "invalid");
  return { values: parsed.data, t };
}

function columnsOf(values: FlavorFormValues) {
  return {
    slug: values.slug,
    status: values.status,
    name: values.name.trim(),
    categoryId: values.category,
    accent: values.accent.toUpperCase(),
    subtitle: { ru: values.subtitleRu, tk: values.subtitleTk, en: values.subtitleEn },
    description: { ru: values.descriptionRu, tk: values.descriptionTk, en: values.descriptionEn },
    ingredients: { ru: values.ingredientsRu, tk: values.ingredientsTk, en: values.ingredientsEn },
    energyKcal: toNumber(values.energyKcal),
    carbsG: toNumber(values.carbsG),
    caffeineMgL: values.caffeineMgL.trim() === "" ? null : toNumber(values.caffeineMgL),
  };
}

function sizeRows(productId: string, values: FlavorFormValues) {
  return values.sizes.map(toFlavorSize).map((size) => ({
    productId,
    volumeMl: size.volumeMl,
    unitsPerPack: size.unitsPerPack,
    packLengthMm: size.pack.size.length,
    packWidthMm: size.pack.size.width,
    packHeightMm: size.pack.size.height,
    packWeightKg: size.pack.weightKg,
    packsPerPallet: size.packsPerPallet,
    palletLengthMm: size.pallet.size.length,
    palletWidthMm: size.pallet.size.width,
    palletHeightMm: size.pallet.size.height,
    palletWeightKg: size.pallet.weightKg,
  }));
}

/** Known failures of a save, as messages in the admin's language. */
async function saveError(error: unknown): Promise<never> {
  const t = await texts();
  if (isUniqueViolation(error)) {
    const detail = String((error as { cause?: { constraint?: string } }).cause?.constraint ?? "");
    if (detail.includes("volume")) throw new ActionError(t.catalog.validation.volumeDuplicate, "invalid");
    throw new ActionError(t.catalog.views.idTakenText, "slug_taken");
  }
  if (error instanceof UnknownMediaError) throw new ActionError(t.catalog.validation.image, "invalid");
  // The chosen category was deleted meanwhile.
  if (isForeignKeyViolation(error)) throw new ActionError(t.catalog.validation.category, "invalid");
  throw error;
}

/** `true` when no other product uses `slug` (checked on save, to show it on the field). */
export async function isProductSlugFree(slug: string, currentSlug?: string): Promise<ActionResult<boolean>> {
  return staffAction("products.slug", async () => {
    const value = slug.trim();
    if (currentSlug && value === currentSlug) return true;
    return (await countRows(product, eq(product.slug, value))) === 0;
  });
}

export async function createProduct(input: FlavorFormValues): Promise<ActionResult<Flavor>> {
  return staffAction("products.create", async (user) => {
    const { values } = await parse(input);
    const id = await db
      .transaction(async (tx) => {
        const imageId = await resolveMediaUrl(tx, values.image, user.id);
        const [{ last }] = await tx.select({ last: max(product.sortOrder) }).from(product);
        const [row] = await tx
          .insert(product)
          .values({ ...columnsOf(values), imageId, sortOrder: (last ?? -1) + 1 })
          .returning({ id: product.id });
        await tx.insert(productSize).values(sizeRows(row.id, values));
        return row.id;
      })
      .catch(saveError);

    await audit(user, "product.create", "product", id, { slug: values.slug });
    updateTag(CATALOG_TAG);
    const [flavor] = await loadFlavors({ where: eq(product.id, id), limit: 1 });
    return flavor;
  });
}

export async function updateProduct(slug: string, input: FlavorFormValues): Promise<ActionResult<Flavor>> {
  return staffAction("products.update", async (user) => {
    const { values, t } = await parse(input);
    const [current] = await db.select({ id: product.id, imageId: product.imageId }).from(product).where(eq(product.slug, slug));
    if (!current) throw new ActionError(t.catalog.views.notFoundText, "not_found");

    const imageId = await db
      .transaction(async (tx) => {
        const imageId = await resolveMediaUrl(tx, values.image, user.id);
        await tx.update(product).set({ ...columnsOf(values), imageId }).where(eq(product.id, current.id));
        await tx.delete(productSize).where(eq(productSize.productId, current.id));
        await tx.insert(productSize).values(sizeRows(current.id, values));
        return imageId;
      })
      .catch(saveError);

    if (imageId !== current.imageId) await deleteUnusedMedia([current.imageId]);
    await audit(user, "product.update", "product", current.id, { slug: values.slug, previousSlug: slug !== values.slug ? slug : undefined });
    updateTag(CATALOG_TAG);
    const [flavor] = await loadFlavors({ where: eq(product.id, current.id), limit: 1 });
    return flavor;
  });
}

export async function removeProduct(slug: string): Promise<ActionResult<null>> {
  return staffAction("products.remove", async (user) => {
    const [row] = await db.delete(product).where(eq(product.slug, slug)).returning({ id: product.id, imageId: product.imageId });
    if (!row) throw new ActionError((await texts()).catalog.views.notFoundText, "not_found");
    await deleteUnusedMedia([row.imageId]);
    await audit(user, "product.delete", "product", row.id, { slug });
    updateTag(CATALOG_TAG);
    return null;
  });
}

