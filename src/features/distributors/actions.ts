"use server";

/**
 * Distributors in the admin. A change refreshes the Contacts page, which lists the
 * published ones.
 */
import { asc, eq, max, or, sql, type SQL } from "drizzle-orm";
import { updateTag } from "next/cache";

import type { ActionResult } from "@/lib/action-result";
import type { ListPage, ListParams } from "@/lib/types";
import { getAdminI18n } from "@/i18n/admin/server";
import { ActionError, audit, countRows, likePattern, pageOf, sliceOf, staffAction } from "@/server/action";
import { db } from "@/server/db";
import { distributor } from "@/server/db/schema";
import { DISTRIBUTORS_TAG } from "@/features/distributors/data";
import { createDistributorFormSchema, type DistributorFormValues } from "@/features/distributors/schemas";
import type { AdminDistributor } from "@/features/distributors/types";

const texts = async () => (await getAdminI18n()).t;
const isUuid = (value: string) => /^[0-9a-f-]{36}$/i.test(value);

type Row = typeof distributor.$inferSelect;
const toDistributor = (row: Row): AdminDistributor => ({
  id: row.id,
  name: row.name,
  region: row.region,
  city: row.city,
  address: row.address,
  phone: row.phone,
  status: row.status,
  sortOrder: row.sortOrder,
});

export async function listDistributors(params: ListParams<Record<string, never>>): Promise<ActionResult<ListPage<AdminDistributor>>> {
  return staffAction("distributors.list", async () => {
    const { offset, limit } = sliceOf(params);
    const search = params.search?.trim();
    let where: SQL | undefined;
    if (search) {
      const pattern = likePattern(search);
      where = or(
        sql`${distributor.name} ILIKE ${pattern}`,
        sql`${distributor.phone} ILIKE ${pattern}`,
        sql`${distributor.city}::text ILIKE ${pattern}`,
        sql`${distributor.region}::text ILIKE ${pattern}`,
        sql`${distributor.address}::text ILIKE ${pattern}`,
      );
    }
    const [total, rows] = await Promise.all([
      countRows(distributor, where),
      db
        .select()
        .from(distributor)
        .where(where)
        .orderBy(asc(distributor.sortOrder), asc(distributor.name), asc(distributor.id))
        .offset(offset)
        .limit(limit),
    ]);
    return pageOf(rows.map(toDistributor), total, offset);
  });
}

export async function getDistributor(id: string): Promise<ActionResult<AdminDistributor>> {
  return staffAction("distributors.get", async () => {
    const t = await texts();
    const [row] = isUuid(id) ? await db.select().from(distributor).where(eq(distributor.id, id)) : [];
    if (!row) throw new ActionError(t.distributors.views.notFoundText, "not_found");
    return toDistributor(row);
  });
}

async function parse(input: DistributorFormValues) {
  const t = await texts();
  const parsed = createDistributorFormSchema(t.distributors.validation).safeParse(input);
  if (!parsed.success) throw new ActionError(parsed.error.issues[0]?.message ?? t.shell.errors.invalid, "invalid");
  return { values: parsed.data, t };
}

const columnsOf = (values: DistributorFormValues) => ({
  name: values.name,
  phone: values.phone,
  region: { tk: values.regionTk, ru: values.regionRu, en: values.regionEn },
  city: { tk: values.cityTk, ru: values.cityRu, en: values.cityEn },
  address: { tk: values.addressTk, ru: values.addressRu, en: values.addressEn },
  sortOrder: Number(values.sortOrder),
  status: values.status,
});

/** The next free position at the end of the list, for a new distributor. */
export async function nextDistributorOrder(): Promise<ActionResult<number>> {
  return staffAction("distributors.order", async () => {
    const [{ last }] = await db.select({ last: max(distributor.sortOrder) }).from(distributor);
    return Math.min((last ?? -1) + 1, 999);
  });
}

export async function createDistributor(input: DistributorFormValues): Promise<ActionResult<AdminDistributor>> {
  return staffAction("distributors.create", async (user) => {
    const { values } = await parse(input);
    const [row] = await db.insert(distributor).values(columnsOf(values)).returning();
    await audit(user, "distributor.create", "distributor", row.id, { name: row.name });
    updateTag(DISTRIBUTORS_TAG);
    return toDistributor(row);
  });
}

export async function updateDistributor(id: string, input: DistributorFormValues): Promise<ActionResult<AdminDistributor>> {
  return staffAction("distributors.update", async (user) => {
    const { values, t } = await parse(input);
    if (!isUuid(id)) throw new ActionError(t.distributors.views.notFoundText, "not_found");
    const [row] = await db
      .update(distributor)
      .set({ ...columnsOf(values), updatedAt: new Date() })
      .where(eq(distributor.id, id))
      .returning();
    if (!row) throw new ActionError(t.distributors.views.notFoundText, "not_found");
    await audit(user, "distributor.update", "distributor", id, { name: row.name });
    updateTag(DISTRIBUTORS_TAG);
    return toDistributor(row);
  });
}

export async function removeDistributor(id: string): Promise<ActionResult<null>> {
  return staffAction("distributors.remove", async (user) => {
    const t = await texts();
    if (!isUuid(id)) throw new ActionError(t.distributors.views.notFoundText, "not_found");
    const [row] = await db.delete(distributor).where(eq(distributor.id, id)).returning({ name: distributor.name });
    if (!row) throw new ActionError(t.distributors.views.notFoundText, "not_found");
    await audit(user, "distributor.delete", "distributor", id, { name: row.name });
    updateTag(DISTRIBUTORS_TAG);
    return null;
  });
}
