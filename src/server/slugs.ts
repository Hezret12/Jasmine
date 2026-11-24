/**
 * Automatic addresses for content with its own page (news articles, vacancies).
 * Editors never type them: the address is made from the title when the item is
 * created, and kept afterwards so shared links and search results stay valid.
 */
import "server-only";

import { and, eq, like, or } from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { PgTable } from "drizzle-orm/pg-core";

import { slugify } from "@/lib/slug";
import type { db } from "@/server/db";
import { slugRedirect } from "@/server/db/schema";

type Entity = (typeof slugRedirect.$inferInsert)["entity"];

/** The first title that gives a usable address, in the order the editors write them (Turkmen first). */
export function slugBase(titles: (string | undefined)[], fallback: string) {
  for (const title of titles) {
    const slug = slugify(title ?? "").slice(0, 70).replace(/-+$/, "");
    if (slug) return slug;
  }
  return fallback;
}

/**
 * `base`, or `base-2`, `base-3`… when it is taken by another item or by an old
 * address that still redirects (a new page must never hide a redirect).
 */
export async function freeSlug(executor: Pick<typeof db, "select">, table: PgTable, column: PgColumn, entity: Entity, base: string) {
  const matches = (target: PgColumn) => or(eq(target, base), like(target, `${base}-%`));
  const [items, redirects] = await Promise.all([
    executor.select({ slug: column }).from(table).where(matches(column)),
    executor
      .select({ slug: slugRedirect.fromSlug })
      .from(slugRedirect)
      .where(and(eq(slugRedirect.entity, entity), matches(slugRedirect.fromSlug))),
  ]);
  const taken = new Set([...items, ...redirects].map((row) => String(row.slug)));
  if (!taken.has(base)) return base;
  let suffix = 2;
  while (taken.has(`${base}-${suffix}`)) suffix += 1;
  return `${base}-${suffix}`;
}

/**
 * Runs `insert` with a free address, trying again when another save took the same
 * address at the same moment (a unique violation).
 */
export async function withFreeSlug<T>(insert: () => Promise<T>, isConflict: (error: unknown) => boolean, attempts = 3): Promise<T> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      return await insert();
    } catch (error) {
      if (!isConflict(error) || attempt >= attempts) throw error;
    }
  }
}
