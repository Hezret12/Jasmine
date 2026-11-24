"use server";

/**
 * Product categories in the admin. A change refreshes the public catalog, whose
 * filter and cards show the category names. A category with products can't be deleted.
 */
import { and, asc, count, eq, max, ne, or, sql, type SQL } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import type { ListPage, ListParams } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, countRows, isUniqueViolation, likePattern, pageOf, sliceOf, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { product, productCategory } from "@/server/db/schema";
import { CATALOG_TAG } from "@/features/catalog/data";
import { createCategoryFormSchema, type CategoryFormValues } from "@/features/categories/schemas";
import type { CategoryWithCount, ProductCategory } from "@/features/categories/types";

const texts = async () => (await getAdminI18n()).t;
const isUuid = (value: string) => /^[0-9a-f-]{36}$/i.test(value);

type Row = typeof productCategory.$inferSelect;
const toCategory = (row: Row): ProductCategory => ({ id: row.id, slug: row.slug, name: row.name, sortOrder: row.sortOrder });

/** Every category in filter order, for selects (products form and list filter). */
export async function listCategoryOptions(): Promise<ActionResult<ProductCategory[]>> {
  return staffAction("categories.options", async () =>
    (await db.select().from(productCategory).orderBy(asc(productCategory.sortOrder), asc(productCategory.createdAt))).map(toCategory),
  );
}

export async function listCategories(params: ListParams<Record<string, never>>): Promise<ActionResult<ListPage<CategoryWithCount>>> {
  return staffAction("categories.list", async () => {
    const { offset, limit } = sliceOf(params);
    const search = params.search?.trim();
    let where: SQL | undefined;
    if (search) {
      const pattern = likePattern(search);
      where = or(
        sql`${productCategory.slug} ILIKE ${pattern}`,
        sql`${productCategory.name}->>'tk' ILIKE ${pattern}`,
        sql`${productCategory.name}->>'ru' ILIKE ${pattern}`,
        sql`${productCategory.name}->>'en' ILIKE ${pattern}`,
      );
    }
    const counts = db.select({ categoryId: product.categoryId, total: count().as("total") }).from(product).groupBy(product.categoryId).as("counts");
    const [total, rows] = await Promise.all([
      countRows(productCategory, where),
      db
        .select({ row: productCategory, total: counts.total })
        .from(productCategory)
        .leftJoin(counts, eq(counts.categoryId, productCategory.id))
        .where(where)
        .orderBy(asc(productCategory.sortOrder), asc(productCategory.createdAt), asc(productCategory.id))
        .offset(offset)
        .limit(limit),
    ]);
    return pageOf(
      rows.map(({ row, total }) => ({ ...toCategory(row), productCount: Number(total ?? 0) })),
      total,
      offset,
    );
  });
}

export async function getCategory(id: string): Promise<ActionResult<ProductCategory>> {
  return staffAction("categories.get", async () => {
    const t = await texts();
    const [row] = isUuid(id) ? await db.select().from(productCategory).where(eq(productCategory.id, id)) : [];
    if (!row) throw new ActionError(t.categories.views.notFoundText, "not_found");
    return toCategory(row);
  });
}

async function parse(input: CategoryFormValues) {
  const t = await texts();
  const parsed = createCategoryFormSchema(t.categories.validation).safeParse(input);
  if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? t.shell.errors.invalid, "invalid");
  return { values: parsed.data, t };
}

const columnsOf = (values: CategoryFormValues) => ({
  slug: values.slug,
  name: { tk: values.nameTk, ru: values.nameRu, en: values.nameEn },
  sortOrder: Number(values.sortOrder),
});

async function slugError(error: unknown): Promise<never> {
  if (isUniqueViolation(error)) throw new ActionError((await texts()).categories.views.slugTaken, "slug_taken");
  throw error;
}

/** `true` when no other category uses `slug` (checked before saving, to show it on the field). */
export async function isCategorySlugFree(slug: string, exceptId?: string): Promise<ActionResult<boolean>> {
  return staffAction("categories.slug", async () => {
    const conditions = [eq(productCategory.slug, slug.trim())];
    if (exceptId && isUuid(exceptId)) conditions.push(ne(productCategory.id, exceptId));
    return (await countRows(productCategory, and(...conditions))) === 0;
  });
}

/** The next free position at the end of the filter, for a new category. */
export async function nextCategoryOrder(): Promise<ActionResult<number>> {
  return staffAction("categories.order", async () => {
    const [{ last }] = await db.select({ last: max(productCategory.sortOrder) }).from(productCategory);
    return Math.min((last ?? -1) + 1, 999);
  });
}

export async function createCategory(input: CategoryFormValues): Promise<ActionResult<ProductCategory>> {
  return staffAction("categories.create", async (user) => {
    const { values } = await parse(input);
    const [row] = await db.insert(productCategory).values(columnsOf(values)).returning().catch(slugError);
    await audit(user, "category.create", "product_category", row.id, { slug: row.slug });
    updateTag(CATALOG_TAG);
    return toCategory(row);
  });
}

export async function updateCategory(id: string, input: CategoryFormValues): Promise<ActionResult<ProductCategory>> {
  return staffAction("categories.update", async (user) => {
    const { values, t } = await parse(input);
    if (!isUuid(id)) throw new ActionError(t.categories.views.notFoundText, "not_found");
    const [row] = await db.update(productCategory).set(columnsOf(values)).where(eq(productCategory.id, id)).returning().catch(slugError);
    if (!row) throw new ActionError(t.categories.views.notFoundText, "not_found");
    await audit(user, "category.update", "product_category", id, { slug: row.slug });
    updateTag(CATALOG_TAG);
    return toCategory(row);
  });
}

export async function removeCategory(id: string): Promise<ActionResult<null>> {
  return staffAction("categories.remove", async (user) => {
    const t = await texts();
    if (!isUuid(id)) throw new ActionError(t.categories.views.notFoundText, "not_found");
    if ((await countRows(product, eq(product.categoryId, id))) > 0) throw new ActionError(t.categories.remove.inUse, "in_use");
    const [row] = await db.delete(productCategory).where(eq(productCategory.id, id)).returning({ slug: productCategory.slug });
    if (!row) throw new ActionError(t.categories.views.notFoundText, "not_found");
    await audit(user, "category.delete", "product_category", id, { slug: row.slug });
    updateTag(CATALOG_TAG);
    return null;
  });
}
